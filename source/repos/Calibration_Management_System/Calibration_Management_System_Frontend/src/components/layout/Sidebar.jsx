
import { NavLink } from "react-router-dom";
import {
    LayoutDashboard,
    ClipboardList,
    CalendarDays,
    History,
    FileBarChart,
    Database,
    Gauge,
    Menu,
    LogOut
} from "lucide-react";

const menuItems = [
    { title: "Dashboard", path: "/", icon: LayoutDashboard, permission: null },
    { title: "Master", path: "/master", icon: Database, permission: "Master" },
    { title: "Instrument Register", path: "/instruments", icon: ClipboardList, permission: "Registration" },
    { title: "Update Calibration", path: "/calibration-planning", icon: CalendarDays, permission: "Add_Calibration" },
    { title: "Calibration History", path: "/calibration-history", icon: History, permission: "Report" },
    { title: "Reports", path: "/reports", icon: FileBarChart, permission: "Report" }
];

const Sidebar = ({ isOpen, onToggle }) => {

    // Read permissions from sessionStorage
    let permissions = {};

    try {
        permissions = JSON.parse(
            sessionStorage.getItem("calibrationPermissions") || "{}"
        );
    } catch {
        permissions = {};
    }

    // Read SuperAdmin status
    let user = {};

    try {
        user = JSON.parse(
            sessionStorage.getItem("calibrationUser") || "{}"
        );
    } catch {
        user = {};
    }
    const onLogout = () => {
        // Clear Calibration session data
        sessionStorage.removeItem("calibrationToken");
        sessionStorage.removeItem("calibrationUser");
        sessionStorage.removeItem("calibrationPermissions");

        // Redirect to FMS login page
        window.location.href = "http://192.168.20.70:96/";
    };

    const isSuperAdmin = user.isSuperAdmin === true;

    // Filter sidebar items
    const visibleMenuItems = menuItems.filter((item) => {
        if (!item.permission) return true;

        if (isSuperAdmin) return true;

        return permissions[item.permission] === true;
    });

    return (
        <aside
            className={`fixed inset-y-0 left-0 z-50 flex flex-col
            bg-[#17243A] text-white transition-all duration-300
            ${isOpen ? "w-64" : "w-16"}`}
        >
            {/* Logo and Menu Toggle */}
            <div className="flex h-20 shrink-0 items-center justify-between border-b border-white/10 px-3">
                {isOpen && (
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500">
                            <Gauge size={23} />
                        </div>

                        <div>
                            <h1 className="text-sm font-bold">CALIBRATION</h1>
                            <p className="text-xs text-slate-400">
                                Management System
                            </p>
                        </div>
                    </div>
                )}

                <button
                    type="button"
                    onClick={onToggle}
                    title={isOpen ? "Collapse Sidebar" : "Expand Sidebar"}
                    className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                    <Menu size={23} />
                </button>
            </div>

            {/* Navigation */}
            <div className="flex-1 overflow-y-auto px-2 py-6">
                <nav className="space-y-2">
                    {visibleMenuItems.map((item) => {
                        const Icon = item.icon;

                        return (
                            <NavLink
                                key={item.path}
                                to={item.path}
                                end={item.path === "/"}
                                title={!isOpen ? item.title : ""}
                                className={({ isActive }) =>
                                    `flex items-center rounded-lg py-3 transition
                                    ${isOpen ? "gap-3 px-3" : "justify-center px-2"}
                                    ${isActive
                                        ? "bg-blue-600 text-white font-semibold"
                                        : "text-slate-200 font-semibold hover:bg-blue-600/30 hover:text-white"
                                    }`
                                }
                            >
                                <Icon size={20} strokeWidth={1.8} />

                                {isOpen && (
                                    <span className="text-sm">
                                        {item.title}
                                    </span>
                                )}
                            </NavLink>
                        );
                    })}
                </nav>
            </div>

            {/* Logout */}
            <div className="shrink-0 border-t border-white/10 p-3">
                <button
                    type="button"
                    onClick={onLogout}
                    title={!isOpen ? "Logout" : ""}
                    className={`flex w-full items-center justify-center rounded-lg
                    bg-red-700 py-3 text-sm font-semibold text-white
                    transition hover:bg-red-900
                    ${isOpen ? "gap-3 px-3" : "px-2"}`}
                >
                    <LogOut size={20} />
                    {isOpen && <span>Logout</span>}
                </button>
            </div>
        </aside>
    );
};

export default Sidebar;
