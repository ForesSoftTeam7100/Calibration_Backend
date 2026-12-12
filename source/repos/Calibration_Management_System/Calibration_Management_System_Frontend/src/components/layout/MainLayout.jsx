
import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import Header from "./Header";

function MainLayout() {
    const [isOpen, setIsOpen] = useState(true);
    const navigate = useNavigate();

    const handleLogout = () => {
        navigate("/login");
    };

    return (
        <div className="min-h-screen bg-slate-100">
            <Sidebar
                isOpen={isOpen}
                onToggle={() => setIsOpen(!isOpen)}
                onLogout={handleLogout}
            />

            <div
                className={`min-h-screen transition-all duration-300
                ${isOpen ? "ml-64" : "ml-16"}`}
            >
                <Header />

                <main className="p-4 sm:p-6 lg:p-8">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}

export default MainLayout;
