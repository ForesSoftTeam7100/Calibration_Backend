
import axios from "axios";
import appConfig from "../config/appConfig";

const api = axios.create({
    baseURL: appConfig.API_BASE_URL
});

let activeRequests = 0;
let loaderFunctions = null;

export const setGlobalLoaderFunctions = (functions) => {
    loaderFunctions = functions;
};

api.interceptors.request.use(
    (config) => {

        // FormData handling
        if (config.data instanceof FormData) {
            delete config.headers["Content-Type"];
        } else if (
            config.data &&
            typeof config.data === "object"
        ) {
            config.headers.set?.("Content-Type", "application/json");
        }

        // Add Calibration JWT to protected API requests
        const isTokenExchange =
            config.url?.includes("/Auth/ExchangeLaunchToken");

        if (!isTokenExchange) {

            const token =
                sessionStorage.getItem("calibrationToken");

            if (token) {

                if (config.headers.set) {
                    config.headers.set(
                        "Authorization",
                        `Bearer ${token}`
                    );
                } else {
                    config.headers.Authorization =
                        `Bearer ${token}`;
                }
            }
        }

        // Existing global loader logic
        if (!config.skipGlobalLoader) {

            activeRequests++;

            if (activeRequests === 1) {
                loaderFunctions?.showLoader();
            }

            config._globalLoaderActive = true;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

const finishRequest = (config) => {

    if (config?._globalLoaderActive) {

        config._globalLoaderActive = false;

        activeRequests = Math.max(0, activeRequests - 1);

        if (activeRequests === 0) {
            loaderFunctions?.hideLoader();
        }
    }
};

api.interceptors.response.use(
    (response) => {

        finishRequest(response.config);

        return response;
    },
    (error) => {

        finishRequest(error.config);

        return Promise.reject(error);
    }
);

export default api;
