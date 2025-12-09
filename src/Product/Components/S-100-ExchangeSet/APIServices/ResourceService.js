import apiClient from "./apiClient";
import { API_ENDPOINTS } from "../Config/Config";
import { getAuthKey } from "./authCache";
import { handleResponse, handleError } from "./responseHandlerService";

/**
 * Get all resources in a workspace
 * @param {string} workspaceID - Name/ID of the workspace
 * @returns {Promise<Object>} List of resources in the workspace
 * @throws {Error} If workspaceID is missing or request fails
 */
export const getResources = async (workspaceID) => {
    if (!workspaceID) throw new Error("Workspace ID is required");

    const authkey = getAuthKey();
    try {
        const response = await apiClient.get(API_ENDPOINTS.listResource, {
            params: {
                workspace: workspaceID,
                authkey: authkey
            }
        });

        return handleResponse(response);

    } catch (err) {
        handleError(err);
    }
};

/**
 * Add a new resource to a workspace
 * @param {string} workspaceID - ID of the workspace
 * @param {Object} options - Resource options
 * @param {File} options.file - File object to upload
 * @param {string} options.contentType - Type of the resource (e.g., Dataset, Document)
 * @param {string} options.resourceName - Name of the resource
 * @returns {Promise<Object|string>} Response data or raw message
 */

export const addResource = async (workspaceID, { file, contentType, resourceName }) => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!file) throw new Error("Resource file is required");
    if (!contentType) throw new Error("Content type is required");
    if (!resourceName) throw new Error("Resource name is required");

    const authkey = getAuthKey();
    if (!authkey) throw new Error("Auth key is missing");

    const formData = new FormData();
    formData.append("resourcedata", file);

    try {
        const response = await apiClient.post(
            API_ENDPOINTS.addResource,
            formData,
            {
                params: { workspaceID, contentType, resourceName, authkey },
            }
        );

        const data = handleResponse(response);

        if (typeof data === "string") return data;
        if (data?.message) return data.message;
        return "Resource added successfully!";
    } catch (err) {
        handleError(err);
    }
};


/**
 * Delete a resource by ID
 * @param {string} workspaceID - Workspace name/ID
 * @param {string} resourceId - Unique resource identifier
 * @returns {Promise<Object|string>} API response
 */
export const deleteResource = async (workspaceID, resourceId) => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!resourceId) throw new Error("Resource ID is required");

    const authkey = getAuthKey();
    if (!authkey) throw new Error("Auth key is missing");

    try {
        const response = await apiClient.delete(
            `${API_ENDPOINTS.deleteResource}/${resourceId}`,
            {
                params: {
                    workspace: workspaceID,
                    authkey,
                },
                headers: {
                    Accept: "application/json",
                },
            }
        );
        return handleResponse(response);
    } catch (err) {
        handleError(err);
    }
};




