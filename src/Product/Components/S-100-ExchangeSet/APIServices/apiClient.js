import axios from "axios";
import { getAuthKey } from "./authCache";

const apiClient = axios.create({
    baseURL: import.meta.env.VITE_S100_EXCHNAGESET_BUILDER_API_BASE_URL,
    headers: { Accept: "application/json" }
});

apiClient.interceptors.request.use((config) => {
    const authkey = getAuthKey();
    if (!config.params) config.params = {};
    if (authkey && !config.params.authkey) {
        config.params.authkey = authkey;
    }
    return config;
});

apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response) {
            const { status, data } = error.response;
            return Promise.reject({
                status,
                message: data?.message || `Request failed with status ${status}`,
                details: data,
            });
        }
        return Promise.reject({
            status: 0,
            message: error.message || "Network error",
        });
    }
);

export default apiClient;
