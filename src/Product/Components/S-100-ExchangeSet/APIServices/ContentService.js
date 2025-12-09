import apiClient from "./apiClient";
import { API_ENDPOINTS } from "../Config/Config";
import { getAuthKey } from "./authCache";
import { handleResponse, handleError } from "./responseHandlerService";

/**
 * Internal helper to upload files to an exchange set for various content types
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {File[]|File} files
 * @param {string} endpoint
 * @returns {Promise<any[]>}
 */
const uploadFilesToExchangeSet = async (workspaceID, exchangeSetID, files, endpoint) => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");
    if (!files || (Array.isArray(files) && files.length === 0)) throw new Error("At least one file must be provided");

    const uploadFiles = Array.isArray(files) ? files : [files];

    console.log("uploadFiles", uploadFiles)

    try {
        const responses = await Promise.all(
            uploadFiles.map(async (file) => {
                const formData = new FormData();
                formData.append("dataset", file);

                const response = await apiClient.post(
                    endpoint,
                    formData,
                    {
                        params: { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey: getAuthKey() },
                        headers: { "Content-Type": "multipart/form-data", Accept: "text/plain" },
                    }
                );
                return handleResponse(response);
            })
        );

        return responses;
    } catch (error) {
        handleError(error);
        throw error;
    }
};

/**
 * Fetch all contents (datasets, supporting files, product catalogues) from an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @returns {Promise<any>}
 */
export const getAllContents = async (workspaceID, exchangeSetID) => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");

    try {
        const response = await apiClient.get(API_ENDPOINTS.getAllContents, {
            params: { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey: getAuthKey() },
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
        throw error;
    }
};

/**
 * Upload one or more dataset files to an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {File[]|File} files
 * @returns {Promise<any[]>}
 */
export const addDatasetToExchangeSet = (workspaceID, exchangeSetID, files) =>
    uploadFilesToExchangeSet(workspaceID, exchangeSetID, files, API_ENDPOINTS.addDatasetToExchangeSet);

/**
 * Upload one or more supporting files to an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {File[]|File} files
 * @returns {Promise<any[]>}
 */
export const addSupportingFileToExchangeSet = (workspaceID, exchangeSetID, files) =>
    uploadFilesToExchangeSet(workspaceID, exchangeSetID, files, API_ENDPOINTS.addSupportingFileToExchangeSet);

/**
 * Upload one or more product catalogues to an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {File[]|File} files
 * @returns {Promise<any[]>}
 */
export const addProductCatalogueToExchangeSet = (workspaceID, exchangeSetID, files) =>
    uploadFilesToExchangeSet(workspaceID, exchangeSetID, files, API_ENDPOINTS.addProductCatalogueToExchangeSet);

/**
 * Get specific content by ID from an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {string} contentID
 * @returns {Promise<any>}
 */
export const getContentById = async (workspaceID, exchangeSetID, contentId) => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");
    if (!contentId) throw new Error("Content ID is required");

    try {
        const response = await apiClient.get(API_ENDPOINTS.getContentById(contentId), {
            params: { workspaceId: workspaceID, exchangesetId: exchangeSetID, authkey: getAuthKey() },
            headers: { Accept: "application/json" },
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
        throw error;
    }
};

/**
 * Delete a content file from an exchange set by file path and name
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {string} fileName
 * @param {string} filePath
 * @returns {Promise<any>}
 */
export const deleteContentFromExchangeSet = async (workspaceID, exchangeSetID, fileName, filePath = '') => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");
    if (!fileName) throw new Error("File name is required");
    //if (!filePath) throw new Error("File path is required");

    const authkey = getAuthKey();
    if (!authkey) throw new Error("No auth key found. Please login first.");
    try {
        const response = await apiClient.delete(API_ENDPOINTS.deleteContentFromExchangeSet(exchangeSetID), {
            params: {
                workspaceId: workspaceID,
                fileName,
                filePath,
                authkey,
            },
            headers: { Accept: "application/json" }
        });
        return handleResponse(response);
    } catch (error) {
        handleError(error);
        throw error;
    }
};

/**
 * Sign a content file within an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {string} fileName
 * @param {string} signatureType
 * @returns {Promise<any>}
 */
export const signContent = async (workspaceID, exchangeSetID, fileName, signatureType = "DataSignature") => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");
    if (!fileName) throw new Error("File name is required");

    try {
        const requestBody = {
            filename: fileName,
            signaturetype: signatureType
        };

        const response = await apiClient.post(
            API_ENDPOINTS.signContent,
            requestBody,
            {
                params: {
                    workspaceId: workspaceID,
                    exchangesetId: exchangeSetID,
                    authkey: getAuthKey()
                },
                headers: { "Content-Type": "application/json", Accept: "application/json" }
            }
        );

        return handleResponse(response);
    } catch (error) {
        handleError(error);
        throw error;
    }
};

/**
 * Upload multiple files (bulk import) to an exchange set
 * @param {string} workspaceID
 * @param {string} exchangeSetID
 * @param {File[]} files
 * @returns {Promise<any>}
 */

export const uploadMultipleFilesToExchangeSet = async (
    workspaceID,
    exchangeSetID,
    files,
    chunkSize = 25
) => {

    console.log("📤 uploadMultipleFilesToExchangeSet() called");
    console.log("Workspace:", workspaceID);
    console.log("Exchange Set:", exchangeSetID);
    console.log("Total Files Received:", files?.length);

    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");
    if (!files || !Array.isArray(files) || files.length === 0)
        throw new Error("At least one file must be provided");

    const authkey = getAuthKey();
    if (!authkey) throw new Error("No auth key found. Please login first.");

    try {
        // -------------------------------------------------
        // 👉 Split files into chunks
        // -------------------------------------------------
        const chunkedFiles = [];
        for (let i = 0; i < files.length; i += chunkSize) {
            const chunk = files.slice(i, i + chunkSize);
            chunkedFiles.push(chunk);
        }

        console.log("📦 Total Chunks:", chunkedFiles.length);
        chunkedFiles.forEach((c, i) => {
            console.log(`➡️ Chunk ${i + 1}:`, c.map(f => f.name));
        });

        // -------------------------------------------------
        // 👉 Upload a single chunk
        // -------------------------------------------------
        const uploadChunk = async (chunk, index) => {
            console.log(`🚀 Uploading Chunk ${index + 1}/${chunkedFiles.length}`);

            const formData = new FormData();

            chunk.forEach((file) => {
                // 🔥 FULL CROSS-PLATFORM PATH FIX (Windows + Linux)
                const uploadName = (file.fullPath || file.name)
                    .replace(/\\/g, "/")     // Windows → normalize slashes
                    .split("/")               // Linux/Mac/WebKit
                    .pop();                   // extract only file name

                console.log(`📁 Adding file: ${uploadName}`);

                formData.append("files", file, uploadName);
            });

            const response = await apiClient.post(
                API_ENDPOINTS.uploadMultipleFilesToExchangeSet,
                formData,
                {
                    params: {
                        workspaceId: workspaceID,
                        exchangesetId: exchangeSetID,
                        authkey,
                    },
                    headers: { "Content-Type": "multipart/form-data" }
                }
            );

            console.log(`✅ Server Response for Chunk ${index + 1}:`, response);
            return handleResponse(response);
        };

        // -------------------------------------------------
        // 👉 Upload chunks sequentially
        // -------------------------------------------------
        const results = [];
        for (let i = 0; i < chunkedFiles.length; i++) {
            console.log(`⏳ Starting upload of chunk ${i + 1}`);

            const r = await Promise.all([uploadChunk(chunkedFiles[i], i)]);
            results.push(...r);

            console.log(`✔️ Finished upload of chunk ${i + 1}`);
        }

        console.log("🎉 All Chunks Uploaded Successfully");
        console.log("📦 Final Results:", results);

        return results;

    } catch (error) {
        console.error("❌ Error Uploading Files:", error);
        handleError(error);
        throw error;
    }
};




/**
 * Get the signed status (true/false) of a specific content in an exchange set
 * @param {string} workspaceID - Workspace name
 * @param {string} exchangeSetID - Exchange set ID
 * @param {string} contentID - Unique content ID (e.g., file name)
 * @returns {Promise<boolean>} - true if signed, false if not
 */
export const getContentSignStatusById = async (workspaceID, exchangeSetID, contentID) => {
    if (!workspaceID) throw new Error("Workspace ID is required");
    if (!exchangeSetID) throw new Error("Exchange set ID is required");
    if (!contentID) throw new Error("Content ID is required");

    try {
        const response = await apiClient.get(
            API_ENDPOINTS.getContentById(contentID),
            {
                params: {
                    workspaceId: workspaceID,
                    exchangesetId: exchangeSetID,
                    authkey: getAuthKey(),
                },
                headers: {
                    Accept: "application/json"
                }
            }
        );

        return handleResponse(response);
    } catch (error) {
        handleError(error);
        throw error;
    }
};


/**
 * Remove (un-sign) the digital signature from a specific content item
 */
export const unSignContent = async (workspaceID, exchangeSetID, contentID) => {
    try {
        const authkey = getAuthKey();

        const response = await apiClient.post(
            API_ENDPOINTS.unSignContent(contentID),
            null, // no request body required
            {
                params: {
                    workspaceId: workspaceID,
                    exchangesetId: exchangeSetID,
                    authkey,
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

export const uploadContentByType = async (workspaceID, exchangeSetID, files, type) => {

    const uploadFn =
        type === "Dataset"
            ? addDatasetToExchangeSet
            : type === "SupportFile"
                ? addSupportingFileToExchangeSet
                : type === "Catalogue"
                    ? addProductCatalogueToExchangeSet
                    : null;

    if (!uploadFn) throw new Error(`Unsupported content type: ${type}`);

    const results = [];

    for (const file of files) {
        const res = await uploadFn(workspaceID, exchangeSetID, file);
        results.push(res);
    }

    return results;
};


/**
 * Delete multiple contents by exchange set ID
 */
export const deleteMultipleContents = async (workspaceID, exchangeSetID, fileNames) => {
    try {
        const authkey = getAuthKey();

        if (!Array.isArray(fileNames) || fileNames.length === 0) {
            throw new Error("fileNames must be a non-empty array");
        }

        const response = await apiClient.delete(API_ENDPOINTS.deleteMultipleContents(), {
            params: {
                workspaceId: workspaceID,
                exchangesetId: exchangeSetID,
                fileName: fileNames,
                authkey,
            },
            paramsSerializer: params => {
                // ✅ Properly serialize arrays as repeated query params
                const searchParams = new URLSearchParams();
                searchParams.append("workspaceId", params.workspaceId);
                searchParams.append("exchangesetId", params.exchangesetId);
                searchParams.append("authkey", params.authkey);
                params.fileName.forEach(name => searchParams.append("fileName", name));
                return searchParams.toString();
            },
        });

        return handleResponse(response);
    } catch (error) {
        handleError(error);
    }
};




