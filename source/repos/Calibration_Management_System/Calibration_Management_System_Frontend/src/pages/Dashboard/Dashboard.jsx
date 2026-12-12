
import { useMemo, useState } from "react";
import {
    Activity,
    AlertCircle,
    AlertTriangle,
    ArrowUpRight,
    CalendarDays,
    CheckCircle2,
    Clock,
    Gauge,
    Wrench,
} from "lucide-react";

import Select from "../../components/common/Select";

const instruments = [
    {
        id: 1,
        plant: "7100",
        code: "SG/TR/02",
        description: "Slip Gauge Set",
        location: "QA-SIR Cell",
        lastCalibration: "2025-12-31",
        dueDate: "2027-12-31",
        status: "Calibrated",
    },
    {
        id: 2,
        plant: "7100",
        code: "DGC/05",
        description: "Digital Height Gauge",
        location: "Quality Lab",
        lastCalibration: "2026-01-15",
        dueDate: "2026-12-10",
        status: "Due Soon",
    },
    {
        id: 3,
        plant: "7100",
        code: "MIC/12",
        description: "Outside Micrometer",
        location: "Production",
        lastCalibration: "2025-10-10",
        dueDate: "2026-10-10",
        status: "Overdue",
    },
    {
        id: 4,
        plant: "7100",
        code: "VER/08",
        description: "Vernier Caliper",
        location: "QA-SIR Cell",
        lastCalibration: "2026-06-01",
        dueDate: "2027-06-01",
        status: "Calibrated",
    },
    {
        id: 5,
        plant: "7200",
        code: "THG/03",
        description: "Thread Gauge",
        location: "Inspection",
        lastCalibration: "2026-02-10",
        dueDate: "2026-12-05",
        status: "Due Soon",
    },
    {
        id: 6,
        plant: "7200",
        code: "BVG/11",
        description: "Bore Gauge",
        location: "Quality Lab",
        lastCalibration: "2026-03-20",
        dueDate: "2027-03-20",
        status: "Calibrated",
    },
];

const calibrationHistory = [
    {
        id: 1,
        plant: "7100",
        code: "VER/08",
        description: "Vernier Caliper",
        date: "2026-11-20",
        agency: "Internal Lab",
        result: "OK",
    },
    {
        id: 2,
        plant: "7100",
        code: "DGC/05",
        description: "Digital Height Gauge",
        date: "2026-11-18",
        agency: "External Lab",
        result: "OK",
    },
    {
        id: 3,
        plant: "7200",
        code: "MIC/12",
        description: "Outside Micrometer",
        date: "2026-11-15",
        agency: "ABC Calibration",
        result: "Reject",
    },
    {
        id: 4,
        plant: "7200",
        code: "THG/03",
        description: "Thread Gauge",
        date: "2026-11-12",
        agency: "Internal Lab",
        result: "OK",
    },
];

const plantOptions = [
    { value: "All", label: "All Plants" },
    { value: "7100", label: "7100" },
    { value: "7200", label: "7200" },
];

const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });

const statusStyles = {
    Calibrated: "bg-green-50 text-green-700",
    "Due Soon": "bg-amber-50 text-amber-700",
    Overdue: "bg-red-50 text-red-700",
};

function SummaryCard({ title, value, description, icon: Icon, color }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-slate-500">
                        {title}
                    </p>
                    <h3 className="mt-2 text-3xl font-bold text-slate-800">
                        {value}
                    </h3>
                </div>

                <div className={`rounded-xl p-3 ${color}`}>
                    <Icon size={22} />
                </div>
            </div>

            <p className="mt-3 text-xs text-slate-500">
                {description}
            </p>
        </div>
    );
}

export default function Dashboard() {
    const [plant, setPlant] = useState("All");

    const filteredInstruments = useMemo(
        () =>
            instruments.filter(
                (item) => plant === "All" || item.plant === plant
            ),
        [plant]
    );

    const filteredHistory = useMemo(
        () =>
            calibrationHistory.filter(
                (item) => plant === "All" || item.plant === plant
            ),
        [plant]
    );

    const total = filteredInstruments.length;

    const calibrated = filteredInstruments.filter(
        (item) => item.status === "Calibrated"
    ).length;

    const dueSoon = filteredInstruments.filter(
        (item) => item.status === "Due Soon"
    ).length;

    const overdue = filteredInstruments.filter(
        (item) => item.status === "Overdue"
    ).length;

    const upcoming = filteredInstruments
        .filter((item) => item.status === "Due Soon" || item.status === "Overdue")
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate));

    const getPercentage = (value) =>
        total ? Math.round((value / total) * 100) : 0;

    return (
        <div className="space-y-6 p-4 md:p-6">

            {/* Header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
           

                <div className="w-full sm:w-48">
                    <Select
                        label="Select Plant"
                        name="plant"
                        value={plant}
                        onChange={(e) => setPlant(e.target.value)}
                        options={plantOptions}
                    />
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <SummaryCard
                    title="Total Instruments"
                    value={total}
                    description="Registered instruments"
                    icon={Gauge}
                    color="bg-blue-50 text-blue-600"
                />

                <SummaryCard
                    title="Calibrated"
                    value={calibrated}
                    description="Instruments with calibrated status"
                    icon={CheckCircle2}
                    color="bg-green-50 text-green-600"
                />

                <SummaryCard
                    title="Due Soon"
                    value={dueSoon}
                    description="Upcoming calibration required"
                    icon={Clock}
                    color="bg-amber-50 text-amber-600"
                />

                <SummaryCard
                    title="Overdue"
                    value={overdue}
                    description="Calibration date has passed"
                    icon={AlertTriangle}
                    color="bg-red-50 text-red-600"
                />
            </div>

            {/* Status and Upcoming */}
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                {/* Calibration Status */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="mb-5 flex items-center justify-between">
                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Calibration Status
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Instrument status distribution
                            </p>
                        </div>

                        <Activity size={20} className="text-slate-400" />
                    </div>

                    <div className="space-y-5">
                        {[
                            {
                                label: "Calibrated",
                                value: calibrated,
                                color: "bg-green-500",
                            },
                            {
                                label: "Due Soon",
                                value: dueSoon,
                                color: "bg-amber-500",
                            },
                            {
                                label: "Overdue",
                                value: overdue,
                                color: "bg-red-500",
                            },
                        ].map((item) => (
                            <div key={item.label}>
                                <div className="mb-2 flex items-center justify-between">
                                    <span className="text-sm text-slate-600">
                                        {item.label}
                                    </span>
                                    <span className="text-sm font-semibold text-slate-800">
                                        {item.value} ({getPercentage(item.value)}%)
                                    </span>
                                </div>

                                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full ${item.color}`}
                                        style={{
                                            width: `${getPercentage(item.value)}%`,
                                        }}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between text-sm">
                            <span className="text-slate-500">
                                Total Instruments
                            </span>
                            <span className="font-semibold text-slate-800">
                                {total}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Upcoming Calibration */}
                <div className="rounded-xl border border-slate-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-slate-100 p-5">
                        <div>
                            <h2 className="font-semibold text-slate-800">
                                Upcoming Calibration
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Due and overdue instruments
                            </p>
                        </div>

                        <CalendarDays size={20} className="text-slate-400" />
                    </div>

                    <div className="divide-y divide-slate-100">
                        {upcoming.length > 0 ? (
                            upcoming.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex items-center justify-between gap-3 px-5 py-4"
                                >
                                    <div className="min-w-0">
                                        <p className="truncate text-sm font-medium text-slate-800">
                                            {item.description}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            {item.code} • {item.location}
                                        </p>
                                    </div>

                                    <div className="shrink-0 text-right">
                                        <p className="text-sm font-medium text-slate-700">
                                            {formatDate(item.dueDate)}
                                        </p>
                                        <span className={`mt-1 inline-block rounded-full px-2 py-1 text-xs font-medium ${statusStyles[item.status]}`}>
                                            {item.status}
                                        </span>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="p-6 text-center text-sm text-slate-500">
                                No upcoming calibration records.
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Instrument Overview */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="border-b border-slate-200 p-5">
                    <div className="flex items-center gap-2">
                        <Wrench size={19} className="text-blue-600" />
                        <h2 className="font-semibold text-slate-800">
                            Instrument Overview
                        </h2>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[800px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                            <tr>
                                <th className="px-5 py-3">Instrument ID</th>
                                <th className="px-5 py-3">Description</th>
                                <th className="px-5 py-3">Plant</th>
                                <th className="px-5 py-3">Location</th>
                                <th className="px-5 py-3">Last Calibration</th>
                                <th className="px-5 py-3">Due Date</th>
                                <th className="px-5 py-3">Status</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredInstruments.map((item) => (
                                <tr
                                    key={item.id}
                                    className="hover:bg-slate-50"
                                >
                                    <td className="px-5 py-3 font-medium text-blue-700">
                                        {item.code}
                                    </td>
                                    <td className="px-5 py-3 text-slate-700">
                                        {item.description}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        {item.plant}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        {item.location}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        {formatDate(item.lastCalibration)}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        {formatDate(item.dueDate)}
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[item.status]}`}>
                                            {item.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Recent Calibration History */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-200 p-5">
                    <div>
                        <h2 className="font-semibold text-slate-800">
                            Recent Calibration History
                        </h2>
                        <p className="mt-1 text-xs text-slate-500">
                            Latest calibration activities
                        </p>
                    </div>

                    <CalendarDays size={20} className="text-slate-400" />
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[700px] text-left text-sm">
                        <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                            <tr>
                                <th className="px-5 py-3">Instrument ID</th>
                                <th className="px-5 py-3">Description</th>
                                <th className="px-5 py-3">Calibration Date</th>
                                <th className="px-5 py-3">Agency / Lab</th>
                                <th className="px-5 py-3">Result</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {filteredHistory.map((item) => (
                                <tr key={item.id} className="hover:bg-slate-50">
                                    <td className="px-5 py-3 font-medium text-blue-700">
                                        {item.code}
                                    </td>
                                    <td className="px-5 py-3 text-slate-700">
                                        {item.description}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        {formatDate(item.date)}
                                    </td>
                                    <td className="px-5 py-3 text-slate-600">
                                        {item.agency}
                                    </td>
                                    <td className="px-5 py-3">
                                        <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${item.result === "OK"
                                                ? "bg-green-50 text-green-700"
                                                : "bg-red-50 text-red-700"
                                            }`}>
                                            {item.result}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

        </div>
    );
}
