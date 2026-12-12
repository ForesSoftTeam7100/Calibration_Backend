
import { useEffect } from "react";

const usePreventEnterSubmit = () => {
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key !== "Enter") return;

            const target = event.target;

            // Allow Enter inside textarea
            if (target.tagName === "TEXTAREA") return;

            // Allow Enter inside dropdowns
            if (target.tagName === "SELECT") return;

            // Prevent accidental form submission
            if (
                target.tagName === "INPUT" ||
                target.tagName === "BUTTON"
            ) {
                event.preventDefault();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, []);
};

export default usePreventEnterSubmit;
