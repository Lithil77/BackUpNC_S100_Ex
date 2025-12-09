// Base URL from env
export const API_BASE_URL = import.meta.env
    .VITE_S100_EXCHNAGESET_BUILDER_API_BASE_URL;
 
// Endpoints object
export const API_ENDPOINTS = {
    /* ---------------- Workspace ---------------- */
    addWorkspace: () => `${API_BASE_URL}/workspaces`,

    listWorkspace: `${API_BASE_URL}/workspaces`,

    updateWorkspace: () => `${API_BASE_URL}/workspaces`,

    getWorkspacePreferences: (workspaceId) =>
        `${API_BASE_URL}/workspaces/${workspaceId}/preferences`,

    /* ---------------- Resources ---------------- */
    listResource: `${API_BASE_URL}/resources`,

    addResource: `${API_BASE_URL}/resource`,

    deleteResource: `${API_BASE_URL}/resource`,

    /* ---------------- Exchange Sets ---------------- */
    listExchangeSet: () => `${API_BASE_URL}/exchange-sets`,

    addExchangeSet: () => `${API_BASE_URL}/exchange-sets`,

    deleteExchangeSet: (exchangeSetID) =>
        `${API_BASE_URL}/exchange-sets/${exchangeSetID}`,

    lockExchangeSet: () => `${API_BASE_URL}/exchange-sets/lock`,

    unlockExchangeSet: () => `${API_BASE_URL}/exchange-sets/unlock`,

    getLockInfo: () => `${API_BASE_URL}/exchange-sets/lockinfo`,

    packageExchangeSet: () => `${API_BASE_URL}/exchange-sets/package`,

    signExchangeSet: () => `${API_BASE_URL}/exchange-sets/sign`,

    removeExchangeSetSignature: (exchangesetId) => `${API_BASE_URL}/exchange-sets/${exchangesetId}/signature`,

    getExchangeSetById: (exchangesetId) => `${API_BASE_URL}/exchange-sets/${exchangesetId}`,

    deleteMultipleExchangeSets: () => `${API_BASE_URL}/exchange-sets`,

    unSignExchangeSet: (exchangeSetID) => `${API_BASE_URL}/exchange-sets/${exchangeSetID}/un-sign`,


    /* ---------------- Content ---------------- */
    getAllContents: `${API_BASE_URL}/contents`,

    addDatasetToExchangeSet: `${API_BASE_URL}/contents/dataset`,

    addSupportingFileToExchangeSet: `${API_BASE_URL}/contents/supporting-files`,

    addProductCatalogueToExchangeSet: `${API_BASE_URL}/contents/product-catalogue`,

    getContentById: (contentId) => `${API_BASE_URL}/contents/${contentId}`,

    deleteContentFromExchangeSet: (exchangeSetID) => `${API_BASE_URL}/contents/${exchangeSetID}`,

    signContent: `${API_BASE_URL}/contents/sign`,

    uploadMultipleFilesToExchangeSet: `${API_BASE_URL}/contents/multiple-files-import`,

    unSignContent: (contentID) => `${API_BASE_URL}/contents/${contentID}/un-sign`,

    deleteMultipleContents: () => `${API_BASE_URL}/contents`,
};
