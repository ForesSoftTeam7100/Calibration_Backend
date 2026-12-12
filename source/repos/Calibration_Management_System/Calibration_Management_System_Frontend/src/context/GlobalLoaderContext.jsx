import {
    createContext,
    useContext,
    useState,
    useEffect
} from "react";

import Loader from "../components/common/Loader";
import { setGlobalLoaderFunctions } from "../services/api";

const GlobalLoaderContext = createContext();

export const GlobalLoaderProvider = ({ children }) => {
    const [loadingCount, setLoadingCount] = useState(0);

    const showLoader = () => {
        setLoadingCount((count) => count + 1);
    };

    const hideLoader = () => {
        setLoadingCount((count) => Math.max(0, count - 1));
    };

    const isLoading = loadingCount > 0;

    useEffect(() => {
        setGlobalLoaderFunctions({
            showLoader,
            hideLoader
        });

        return () => {
            setGlobalLoaderFunctions(null);
        };
    }, []);

    return (
        <GlobalLoaderContext.Provider
            value={{ showLoader, hideLoader, isLoading }}
        >
            {children}

            {isLoading && (
                <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-white/70 backdrop-blur-[2px]">
                    <Loader message="Please wait..." />
                </div>
            )}
        </GlobalLoaderContext.Provider>
    );
};

export const useGlobalLoader = () => {
    const context = useContext(GlobalLoaderContext);

    if (!context) {
        throw new Error(
            "useGlobalLoader must be used inside GlobalLoaderProvider"
        );
    }

    return context;
};