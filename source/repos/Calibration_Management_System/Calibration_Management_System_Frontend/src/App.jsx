
import { useEffect, useRef, useState } from "react";

import AppRoutes from "./routes/AppRoutes";
import { GlobalLoaderProvider } from "./context/GlobalLoaderContext";
import usePreventEnterSubmit from "./hooks/usePreventEnterSubmit";

import api from "./services/api";
import appConfig from "./config/appConfig";

function App() {
  usePreventEnterSubmit();

  const [authReady, setAuthReady] = useState(false);
  const [authError, setAuthError] = useState("");

  const exchangeStarted = useRef(false);

  useEffect(() => {
    const authenticateCalibration = async () => {
      if (exchangeStarted.current) return;

      exchangeStarted.current = true;

      try {
        const url = new URL(window.location.href);

        const launchToken = url.searchParams.get("launchToken");

        const existingToken =
          sessionStorage.getItem("calibrationToken");

        // Reuse existing authenticated session
        if (!launchToken && existingToken) {
          const savedPermissions =
            sessionStorage.getItem("calibrationPermissions");

          if (!savedPermissions) {
            sessionStorage.removeItem("calibrationToken");
            sessionStorage.removeItem("calibrationUser");
          } else {
            setAuthReady(true);
            return;
          }
        }

        if (!launchToken) {
          // Local development login
          if (import.meta.env.DEV) {
            const response = await api.post(
              appConfig.API.AUTH.LOCAL_LOGIN,
              {},
              { skipGlobalLoader: true }
            );

            const result = response.data;

            if (!result.success || !result.accessToken) {
              throw new Error("Local authentication failed.");
            }

            sessionStorage.setItem(
              "calibrationToken",
              result.accessToken
            );

            sessionStorage.setItem(
              "calibrationUser",
              JSON.stringify(result.user)
            );

            sessionStorage.setItem(
              "calibrationPermissions",
              JSON.stringify(result.permissions || {
                Calibration: true,
                Master: true,
                Registration: true,
                Add_Calibration: true,
                Report: true
              })
            );

            setAuthReady(true);
            return;
          }

          setAuthError(
            "Please open Calibration from the FMS application."
          );

          return;
        }

        // Exchange FMS launch token
        const response = await api.post(
          appConfig.API.AUTH.EXCHANGE_LAUNCH_TOKEN,
          { launchToken },
          { skipGlobalLoader: true }
        );

        const result = response.data;

        if (!result.success || !result.accessToken) {
          throw new Error(
            result.message || "Calibration authentication failed."
          );
        }

        // Store Calibration JWT
        sessionStorage.setItem(
          "calibrationToken",
          result.accessToken
        );

        // Store user
        sessionStorage.setItem(
          "calibrationUser",
          JSON.stringify(result.user)
        );

        // Store all five permissions
        sessionStorage.setItem(
          "calibrationPermissions",
          JSON.stringify(result.permissions || {})
        );

        // Remove launchToken from URL
        url.searchParams.delete("launchToken");

        window.history.replaceState(
          {},
          document.title,
          url.pathname + url.search + url.hash
        );

        console.log("Calibration authentication successful.");
        console.log("Calibration permissions:", result.permissions);

        setAuthReady(true);

      } catch (error) {
        console.error("Calibration authentication error:", error);

        console.log("HTTP Status:", error.response?.status);
        console.log("Backend Error:", error.response?.data);

        const errorData = error.response?.data;

        const message =
          typeof errorData === "string"
            ? errorData
            : errorData?.message ||
            error.message ||
            "Unable to authenticate Calibration.";

        setAuthError(message);
      }
    };

    authenticateCalibration();
  }, []);

  return (
    <GlobalLoaderProvider>
      {!authReady ? (
        <div className="flex min-h-screen items-center justify-center bg-slate-100">
          <div className="rounded-xl bg-white p-8 text-center shadow-md">
            {authError ? (
              <>
                <h2 className="text-lg font-semibold text-red-600">
                  Authentication Failed
                </h2>

                <p className="mt-3 text-sm text-slate-600">
                  {authError}
                </p>
              </>
            ) : (
              <>
                <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-sky-600 border-t-transparent"></div>

                <p className="mt-4 text-sm text-slate-600">
                  Authenticating Calibration...
                </p>
              </>
            )}
          </div>
        </div>
      ) : (
        <AppRoutes />
      )}
    </GlobalLoaderProvider>
  );
}

export default App;
