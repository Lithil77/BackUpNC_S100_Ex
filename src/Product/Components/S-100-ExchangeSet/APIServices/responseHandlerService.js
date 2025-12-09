/**
 * Handles API response status codes and processes the response data.
 * @param {Object} response - Axios response object.
 * @returns {Object|string|Array} The response data if the status is successful.
 * @throws {Error} Throws an error if the status code indicates a failure (4xx, 5xx).
 */
export const handleResponse = (response) => {
    const { status, data } = response;

    if (status >= 200 && status < 300) {
        return processResponseData(data);
    }

    if (status >= 400 && status < 500) {
        throw createErrorResponse(status, data);
    }

    if (status >= 500 && status < 600) {
        throw createErrorResponse(status, data);
    }

    throw new Error(`Unexpected Response (status: ${status}): ${extractErrorMessage(data)}`);
};

/**
 * Processes the response data into an appropriate format (Array, Object, or String).
 * @param {Object|string|Array} data - The response data.
 * @returns {Object|string|Array} The formatted response data.
 */
const processResponseData = (data) => {
    if (Array.isArray(data)) return data;
    if (typeof data === "object" && data !== null) return data;
    if (typeof data === "string") return data;
    if (typeof data === "number") return data;
    if (typeof data === "boolean") return data;
    if (data === null || data === undefined) return {};
    return data;
};

/**
 * Creates a standardized error response with a descriptive message.
 * @param {number} status - The HTTP status code.
 * @param {Object|string} data - The response data containing the error message.
 * @returns {Error} A standardized error object.
 */
const createErrorResponse = (status, data) => {
    const errorMessage = extractErrorMessage(data);
    const message = `Error ${status}: ${errorMessage || 'An error occurred.'}`;
    return new Error(message);
};

/**
 * Extracts the most relevant error message from the response data.
 * @param {Object|string} data - The response data.
 * @returns {string} The most relevant error message.
 */
const extractErrorMessage = (data) => {
    if (data) {
        return (
            data.message ||
            data.error ||
            data.detail ||
            data.msg ||
            (typeof data === 'string' ? data : 'Unknown error')
        );
    }
    return 'Unknown error';
};

/**
 * Handles errors thrown by Axios requests and provides standardized error messages.
 * @param {Object} error - The Axios error object.
 * @throws {Error} A descriptive error with the status code and message.
 */
export const handleError = (error) => {
    if (error.response) {
        const { status, data } = error.response;
        const message = extractErrorMessage(data) || error.message;
        logError(status, message);
        throw new Error(`Error ${status}: ${message}`);
    }

    if (error.request) {
        logError(null, 'No response received from the server.');
        throw new Error("No Response: The request was sent but no response was received from the server.");
    }

    logError(null, error.message);
    throw new Error(`Request Setup Error: ${error.message || 'An unknown error occurred during the request setup.'}`);
};

/**
 * Logs errors for debugging or monitoring purposes.
 * @param {number|null} status - HTTP status code (if available).
 * @param {string} message - The error message to log.
 */
const logError = (status, message) => {
    console.error(`API Error ${status ? `(${status})` : ''}: ${message}`);
};
