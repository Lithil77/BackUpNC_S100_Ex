const AUTH_KEY = "api_authKey";
const WORKSPACE_KEY = "selectedWorkspace";

/**
 * Utility: Check if localStorage is available.
 */
const isLocalStorageAvailable = () => {
    try {
        const testKey = '__test__';
        localStorage.setItem(testKey, testKey);
        localStorage.removeItem(testKey);
        return true;
    } catch (e) {
        console.warn("LocalStorage is not available:", e);
        return false;
    }
};

/**
 * Save auth key to localStorage
 * @param {string} key
 * @returns {boolean} success
 */

export const setAuthKey = (key) => {
    if (!isLocalStorageAvailable()) return false;

    if (key?.trim()) {
        localStorage.setItem(AUTH_KEY, key.trim());
        return true;
    }
    return false;
};

/**
 * Retrieve auth key from localStorage
 * @returns {string}
 */

export const getAuthKey = () => {
    if (!isLocalStorageAvailable()) return "";
    return localStorage.getItem(AUTH_KEY) || "";
};

/**
 * Clear auth key from localStorage
 * @returns {boolean} success
 */

export const clearAuthKey = () => {
    if (!isLocalStorageAvailable()) return false;
    localStorage.removeItem(AUTH_KEY);
    return true;
};

/**
 * Save selected workspace to localStorage
 * @param {string} workspace
 * @returns {boolean} success
 */

export const setWorkspaceCache = (workspace) => {
    if (!isLocalStorageAvailable()) return false;

    if (workspace?.trim()) {
        localStorage.setItem(WORKSPACE_KEY, workspace.trim());
        return true;
    }
    return false;
};

/**
 * Retrieve selected workspace from localStorage
 * @returns {string}
 */

export const getWorkspaceCache = () => {
    if (!isLocalStorageAvailable()) return "";
    return localStorage.getItem(WORKSPACE_KEY) || "";
};

/**
 * Clear selected workspace from localStorage
 * @returns {boolean} success
 */
export const clearWorkspaceCache = () => {
    if (!isLocalStorageAvailable()) return false;
    localStorage.removeItem(WORKSPACE_KEY);
    return true;
};



