
import { Routes, Route, Navigate } from "react-router-dom"; 
import InstrumentRegister from "../pages/InstrumentRegister/InstrumentRegister";
import CalibrationPlanning from "../pages/CalibrationPlanning/CalibrationPlanning";
import CalibrationHistory from "../pages/CalibrationHistory/CalibrationHistory";
import Reports from "../pages/Reports/Reports"; 
import Expenses from "../pages/Expenses/Expenses";
import Dashboard from "../pages/Dashboard/Dashboard";
import MasterManagement from "../pages/Master/Master";

import MainLayout from "../components/layout/MainLayout";
const PagePlaceholder = ({ title }) => {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
            <h2 className="text-xl font-semibold text-slate-800">
                {title}
            </h2>

            <p className="mt-2 text-sm text-slate-500">
                This module will be developed in the next steps.
            </p>
        </div>
    );
};

const AppRoutes = () => {
    return (
        <Routes>
            <Route element={<MainLayout />}>
                <Route path="/" element={<Dashboard />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/instruments" element={<InstrumentRegister />} />
                <Route path="/calibration-planning" element={<CalibrationPlanning />} />
                <Route path="/calibration-history" element={<CalibrationHistory />} />
                <Route path="/expenses" element={<Expenses />} />
                <Route path="/reports" element={<Reports />} />
                <Route path="/master" element={<MasterManagement />} />
            </Route>

            {/* Redirect unknown routes such as /settings */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
    );
};

export default AppRoutes;
