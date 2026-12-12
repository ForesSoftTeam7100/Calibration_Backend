import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
    ChevronDown,
    X,
    User,
    ShieldCheck,
    Building2,
    KeyRound,
    Info,
    IdCard
} from "lucide-react";

const pageTitles = {
    "/": "Dashboard",
    "/instruments": "Instrument Register",
    "/calibration-planning": "Calibration Planning",
    "/calibration-history": "Calibration History",
    "/expenses": "Expenses",
    "/reports": "Reports",
    "/master": "Masters"
};

const Header = ({ onMenuClick }) => {
    const location = useLocation();
    const profileRef = useRef(null);

    const [showProfile, setShowProfile] = useState(false);

    const pageTitle =
        pageTitles[location.pathname] || "Calibration Management";

    // Read actual logged-in user details
    let user = {};
    let permissions = {};

    try {
        user = JSON.parse(
            sessionStorage.getItem("calibrationUser") || "{}"
        );

        permissions = JSON.parse(
            sessionStorage.getItem("calibrationPermissions") || "{}"
        );
    } catch (error) {
        console.error("Unable to read user information:", error);
    }

    const userName = user.userName || "Unknown User";
    const empCode = user.empCode || "-";
    const plantCode = user.plantCode || "-";
    const isSuperAdmin = user.isSuperAdmin === true;

    const role = isSuperAdmin ? "Super Admin" : "User";
    const initial = userName.charAt(0).toUpperCase();

    // Module permissions
    const accessModules = [
        { key: "Master", label: "Master" },
        { key: "Registration", label: "Instrument Register" },
        { key: "Add_Calibration", label: "Update Calibration" },
        { key: "Report", label: "Reports & History" }
    ];

    const allowedModules = isSuperAdmin
        ? accessModules.map((item) => item.label)
        : accessModules
            .filter(
                (item) =>
                    permissions[item.key] === true ||
                    permissions[item.key] === "1"
            )
            .map((item) => item.label);

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleOutsideClick = (event) => {
            if (
                profileRef.current &&
                !profileRef.current.contains(event.target)
            ) {
                setShowProfile(false);
            }
        };

        const handleEscape = (event) => {
            if (event.key === "Escape") {
                setShowProfile(false);
            }
        };

        document.addEventListener("pointerdown", handleOutsideClick);
        document.addEventListener("keydown", handleEscape);

        return () => {
            document.removeEventListener("pointerdown", handleOutsideClick);
            document.removeEventListener("keydown", handleEscape);
        };
    }, []);

    // Close dropdown after navigation
    useEffect(() => {
        setShowProfile(false);
    }, [location.pathname]);

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200  bg-[#17243A] px-4 sm:px-6">

            {/* Page Title */}
            <div className="absolute left-1/2 -translate-x-1/2 text-center">
                <h2 className="whitespace-nowrap text-base font-semibold text-white sm:text-lg">
                    {pageTitle}
                </h2>
            </div>

            {/* Profile Section */}
            <div className="relative ml-auto" ref={profileRef}>

                {/* Profile Button */}
                <button
                    type="button"
                    onClick={() => setShowProfile((prev) => !prev)}
                    className="flex items-center gap-3 rounded-xl border border-sky-200 bg-sky-50/70 px-3 py-1.5 transition hover:bg-sky-100"
                >
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-semibold text-slate-800">
                            {userName}
                        </p>
                        <p className="text-xs text-slate-500">
                            ID: {empCode}
                        </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-lg font-semibold text-white shadow-sm">
                        {initial}
                    </div>

                    <ChevronDown
                        size={16}
                        className={`text - slate - 600 transition - transform ${
    showProfile ? "rotate-180" : ""
} `}
                    />
                </button>

                {/* Profile Dropdown */}
                {showProfile && (
                    <div className="absolute right-0 top-full mt-3 w-[380px] max-w-[calc(100vw-24px)] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">

                        {/* Dark Profile Header */}
                        <div className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-[#17243A] to-sky-950 px-5 py-5">

                            {/* Decorative Background */}
                            <div className="pointer-events-none absolute -right-8 -top-12 h-40 w-40 rounded-full border-[22px] border-white/5" />

                            <div className="relative flex items-start justify-between">

                                <div className="flex min-w-0 items-center gap-3">

                                    {/* Avatar */}
                                    <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-2xl font-bold text-white shadow-lg">
                                        {initial}
                                    </div>

                                    {/* Name and Employee ID */}
                                    <div className="min-w-0">
                                        <h3 className="truncate text-base font-bold text-white">
                                            {userName}
                                        </h3>

                                        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
                                            <IdCard size={13} />
                                            Employee ID: {empCode}
                                        </p>
                                    </div>
                                </div>

                                {/* Close Icon */}
                                <button
                                    type="button"
                                    onClick={() => setShowProfile(false)}
                                    className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
                                    aria-label="Close profile"
                                >
                                    <X size={19} />
                                </button>
                            </div>

                            {/* Plant and Role Badges */}
                            <div className="relative mt-4 flex flex-wrap gap-2">

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                                    <Building2 size={13} />
                                    Plant {plantCode}
                                </span>

                                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-white">
                                    <ShieldCheck size={13} />
                                    {role}
                                </span>
                            </div>
                        </div>

                        {/* Module Permissions */}
                        <div className="px-4 py-4">

                            <div className="mb-3 flex items-center gap-2">
                                <ShieldCheck
                                    size={17}
                                    className="text-sky-700"
                                />

                                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">
                                    Module Permissions
                                </h4>
                            </div>

                            {allowedModules.length > 0 ? (
                                <div className="flex flex-wrap gap-2">
                                    {allowedModules.map((module) => (
                                        <span
                                            key={module}
                                            className="inline-flex items-center gap-1.5 rounded-lg border border-sky-100 bg-sky-50 px-2.5 py-2 text-xs font-medium text-slate-700"
                                        >
                                            <ShieldCheck
                                                size={13}
                                                className="text-sky-700"
                                            />
                                            {module}
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center gap-2 rounded-xl bg-slate-50 px-3 py-3">
                                    <Info
                                        size={16}
                                        className="shrink-0 text-slate-500"
                                    />

                                    <p className="text-xs text-slate-500">
                                        No module permissions were returned for this user.
                                    </p>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/80 px-4 py-3">

                            <span className="text-[11px] font-medium text-slate-400">
                                Inspection Management
                            </span>

                            <button
                                type="button"
                                onClick={() => setShowProfile(false)}
                                className="rounded-lg bg-slate-900 px-5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                            >
                                Done
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
};

export default Header;
