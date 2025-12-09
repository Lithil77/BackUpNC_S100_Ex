// WorkspaceService.js
import apiClient from "./apiClient";
import { API_ENDPOINTS } from "../Config/Config";
import { getAuthKey } from "./authCache";
import { handleResponse, handleError } from "./responseHandlerService";

/**
 * Fetch all workspaces available to the authenticated user
 * @returns {Promise<Object>} List of workspaces
 */
export const listWorkspaces = async () => {
    const authkey = getAuthKey();

    try {
        const response = await apiClient.get(API_ENDPOINTS.listWorkspace, {
            params: { authkey },
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Create/add a new workspace
 * @param {string} workspaceID - ID of the workspace to create
 * @returns {Promise<Object>} Response from API
 */
export const addWorkspace = async (workspaceId) => {
    const authkey = getAuthKey();

    try {
        const response = await apiClient.post(
            API_ENDPOINTS.addWorkspace(),
            {}, // Request body (empty)
            { params: { workspaceId, authkey } }
        );
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};

/**
 * Update a workspace by adding resource files and information
 * @param {string} workspaceID - Workspace identifier
 * @param {Object} options - Files and preferences
 * @param {File} [options.pubKeyFile] - Public key file
 * @param {File} [options.privateKeyFile] - Private key file
 * @param {File} [options.certificateFile] - Certificate file
 * @param {File} [options.encryptionKeys] - Encryption keys file
 * @param {Object} [options.preferences] - Workspace preferences object
 * @returns {Promise<Object>} Response from API
 */

export const updateWorkspace = async (workspaceID, options = {}) => {
    const authkey = getAuthKey();

    if (!authkey) {
        throw new Error("No auth key found. Please login first.");
    }

    if (!workspaceID) {
        throw new Error("Workspace ID is required.");
    }

    const formData = new FormData();

    if (options.preferences) {
        formData.append(
            "preferences",
            new Blob([JSON.stringify(options.preferences)], { type: "application/json" })
        );
    }

    ["pubKeyFile", "privateKeyFile", "certificateFile", "encryptionKeys"].forEach((key) => {
        if (options[key]) {
            formData.append(key, options[key]);
        }
    });

    for (let [key, value] of formData.entries()) {
        console.log(`${key}: ${value}`);
    }

    try {
        const response = await apiClient.put(
            API_ENDPOINTS.updateWorkspace(),
            formData,
            {
                params: {
                    workspaceId: workspaceID,
                    authkey,
                },
            }
        );

        return handleResponse(response);
    } catch (error) {
        handleError(error);
        throw error;
    }
};



/**
 * Get workspace preferences
 * @param {string} workspaceID - ID of the workspace
 * @returns {Promise<Object>} Workspace preferences
 */
export const getWorkspacePreferences = async (workspaceId) => {
    const authkey = getAuthKey();

    try {
        const response = await apiClient.get(
            API_ENDPOINTS.getWorkspacePreferences(workspaceId),
            {
                params: { authkey },
            }
        );
        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};
