import apiClient from "./apiClient";
import { API_ENDPOINTS } from "../Config/Config";
import { getAuthKey } from "./authCache";
import { handleResponse, handleError } from "./responseHandlerService";

/* ------------------- Exchange Sets ------------------- */

/**
 * Fetch all exchange sets for a given workspace.
 * 
 * @param {string} workspaceID - Unique identifier for the workspace.
 * @returns {Promise<Object>} - List of exchange sets.
 */
export const listExchangeSets = async (workspaceID) => {
    try {
        const authkey = getAuthKey();
        const response = await apiClient.get(API_ENDPOINTS.listExchangeSet(), {
            params: { workspaceId: workspaceID, authkey }
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Create or add a new exchange set in the specified workspace.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangeSetID - Unique exchange set ID.
 * @param {string} name - Display name for the exchange set.
 * @returns {Promise<Object>} - API response after creation.
 */
export const addExchangeSet = async (workspaceID, exchangeSetID, name) => {
    try {
        const authkey = getAuthKey();
        const response = await apiClient.post(
            API_ENDPOINTS.addExchangeSet(),
            { id: exchangeSetID.trim(), name: name.trim() },
            { params: { workspaceId: workspaceID, exchangesetId: exchangeSetID.trim(), authkey } }
        );
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Delete a single exchange set from a workspace.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangesetId - Exchange set ID to delete.
 * @returns {Promise<Object>} - Deletion result.
 */
export const deleteExchangeSet = async (workspaceID, exchangesetId) => {
    try {
        const authkey = getAuthKey();
        const response = await apiClient.delete(API_ENDPOINTS.deleteExchangeSet(exchangesetId), {
            params: { workspaceId: workspaceID, authkey }
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/* ------------------- Locking ------------------- */

/**
 * Retrieve locking information for a specific exchange set.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangeSetID - Exchange set ID.
 * @returns {Promise<Object>} - Lock info details.
 */
export const getLockInfo = async (workspaceID, exchangeSetID) => {
    try {
        const authkey = getAuthKey();
        const response = await apiClient.get(API_ENDPOINTS.getLockInfo(), {
            params: { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey }
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Lock an exchange set to prevent modifications by other users.
 * 
 * @param {string} workspaceID - workspaceId  identifier.
 * @param {string} exchangeSetID - Exchange set ID to lock.
 * @returns {Promise<Object>} - Locking result.
 */
export const lockExchangeSet = async (workspaceID, exchangeSetID) => {
    try {
        const authkey = getAuthKey();
        const response = await apiClient.post(
            API_ENDPOINTS.lockExchangeSet(),
            null,
            { params: { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey } }
        );
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Unlock a previously locked exchange set.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangeSetID - Exchange set ID to unlock.
 * @returns {Promise<Object>} - Unlocking result.
 */
export const unlockExchangeSet = async (workspaceID, exchangeSetID) => {
    try {
        const authkey = getAuthKey();
        const params = { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey };
        const response = await apiClient.post(API_ENDPOINTS.unlockExchangeSet(), null, { params });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/* ------------------- Signing ------------------- */

/**
 * Digitally sign an exchange set using a private key and certificate.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangeSetID - Exchange set ID to sign.
 * @param {string} privateKey - Private key used for signing.
 * @param {string} certificate - Certificate used for signing.
 * @returns {Promise<Object>} - Signing result.
 */
export const signExchangeSet = async (workspaceID, exchangeSetID, privateKey, certificate) => {
    try {
        const authkey = getAuthKey();

        const requestBody = {
            privatekey: privateKey,
            certificate: certificate,
        };

        const response = await apiClient.post(
            API_ENDPOINTS.signExchangeSet(),
            requestBody,
            {
                params: {
                    workspaceId: workspaceID,
                    exchangesetId: exchangeSetID,
                    authkey: authkey,
                },
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
            }
        );

        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/* ------------------- Packaging ------------------- */

/**
 * Package an exchange set into a downloadable ZIP file.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangeSetID - Exchange set ID.
 * @param {string} authkey - Authentication key.
 * @param {string} [destination="downloads"] - Destination folder name.
 * @returns {Promise<{blob: Blob, fileName: string}>} - Packaged ZIP data and filename.
 */
export const packageExchangeSet = async (workspaceID, exchangeSetID, authkey, destination = "downloads") => {
    try {
        const response = await apiClient.post(
            API_ENDPOINTS.packageExchangeSet(),
            null,
            {
                params: { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey, destination },
                responseType: "blob",
                headers: { Accept: "application/zip" }
            }
        );

        const contentDisposition = response.headers["content-disposition"];
        let fileName = `${exchangeSetID}.zip`;
        if (contentDisposition) {
            const match = contentDisposition.match(/filename="?([^"]+)"?/);
            if (match && match[1]) fileName = match[1];
        }

        return { blob: response.data, fileName };
    } catch (error) {
        handleError(error);
    }
};

/**
 * Get exchange set details by its ID.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangesetId  - Exchange set ID.
 * @returns {Promise<Object>} - Exchange set details.
 */
export const getExchangeSetById = async (workspaceID, exchangesetId) => {
    try {
        const authkey = getAuthKey();
        const response = await apiClient.get(
            API_ENDPOINTS.getExchangeSetById(exchangesetId),
            {
                params: {
                    workspaceId: workspaceID,
                    authkey
                }
            }
        );
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Delete multiple exchange sets from a workspace.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string[]} exchangeSetIDs - Array of exchange set IDs to delete.
 * @returns {Promise<Object>} - API response after bulk deletion.
 */
export const deleteMultipleExchangeSets = async (workspaceID, exchangeSetIDs) => {
    try {
        const authkey = getAuthKey();

        if (!Array.isArray(exchangeSetIDs) || exchangeSetIDs.length === 0) {
            throw new Error("exchangeSetIDs must be a non-empty array");
        }

        const response = await apiClient.delete(API_ENDPOINTS.deleteMultipleExchangeSets(), {
            params: {
                workspaceId: workspaceID,
                exchangesetIds: exchangeSetIDs, // array[string]
                authkey
            },
            paramsSerializer: params => {
                return new URLSearchParams(params).toString();
            }
        });

        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Remove digital signature (un-sign) from an exchange set.
 * 
 * @param {string} workspaceID - Workspace identifier.
 * @param {string} exchangeSetID - Exchange set ID to un-sign.
 * @returns {Promise<Object>} - Result after removing the signature.
 */
export const unSignExchangeSet = async (workspaceID, exchangeSetID) => {
    try {
        const authkey = getAuthKey();

        const response = await apiClient.post(
            API_ENDPOINTS.unSignExchangeSet(exchangeSetID),
            null,
            {
                params: {
                    workspaceId: workspaceID,
                    authkey
                },
                headers: {
                    "Content-Type": "application/json",
                    Accept: "application/json",
                },
            }
        );

        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};
