
import React, {
    createContext,
    useContext,
    useState
} from "react";

const UserContext = createContext(null);

// Convert FMS userData into a JavaScript object
const getUserFromUrl = () => {
    try {
        const params = new URLSearchParams(window.location.search);
        const userData = params.get("userData");

        if (!userData) {
            return {
                user: null,
                error: "User data not found in URL."
            };
        }

        const parsedData = JSON.parse(userData);

        if (!parsedData || typeof parsedData !== "object") {
            throw new Error("Invalid user data format.");
        }

        const user = {
            empCode: parsedData.empCode || "",
            plantCode: parsedData.plantCode
                ? String(parsedData.plantCode)
                : "",
            userName: parsedData.userName || "",
            isSuperAdmin:
                parsedData.isSuperAdmin === true ||
                parsedData.isSuperAdmin === 1 ||
                parsedData.isSuperAdmin === "1" ||
                String(parsedData.isSuperAdmin).toLowerCase() === "true"
        };



        
        if (!user.empCode || !user.plantCode || !user.userName) {
            return {
                user: null,
                error: "Required user details are missing."
            };
        }

        return {
            user,
            error: null
        };

    } catch (error) {
        console.error("Error reading FMS user data:", error);

        return {
            user: null,
            error: "Invalid user data received from FMS."
        };
    }
};

export const UserProvider = ({ children }) => {

    const [initialData] = useState(getUserFromUrl);

    const [user, setUserState] = useState(initialData.user);

    const [selectedPlant, setSelectedPlant] = useState(
        initialData.user?.plantCode || ""
    );

    const [userDataError] = useState(initialData.error);

    // Update user details
    const setUser = (userData) => {
        setUserState(userData);

        if (userData?.plantCode) {
            setSelectedPlant(String(userData.plantCode));
        }
    };

    // Clear current user
    const logout = () => {
        setUserState(null);
        setSelectedPlant("");
    };

    const isAuthenticated = Boolean(user);

    const isSuperAdmin = user?.isSuperAdmin || false;

    const value = {
        user,
        setUser,

        isAuthenticated,
        isSuperAdmin,

        selectedPlant,
        setSelectedPlant,

        // Convenient alias for existing plant-based code
        plantCode: selectedPlant,

        userDataError,
        logout
    };

    return (
        <UserContext.Provider value={value}>
            {children}
        </UserContext.Provider>
    );
};

// Custom hook to access UserContext
export const useUser = () => {
    const context = useContext(UserContext);

    if (!context) {
        throw new Error(
            "useUser must be used inside UserProvider"
        );
    }

    return context;
};

export default UserContext;
