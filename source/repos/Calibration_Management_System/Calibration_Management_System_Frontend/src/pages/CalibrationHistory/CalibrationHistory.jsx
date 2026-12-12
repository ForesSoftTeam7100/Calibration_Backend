
import { useEffect, useMemo, useRef, useState } from "react";
import {
    Search,
    Eye,
    X,
    FileText,
    CalendarDays,
    ClipboardCheck,
    Clock,
    IndianRupee,
    Download,
    ChevronDown
} from "lucide-react";

import Select from "../../components/common/Select";
import Loader from "../../components/common/Loader";
import PlantPageHeader from "../../components/common/PlantPageHeader";

import useCalibrationHistory from "../../hooks/useCalibrationHistory";

const CalibrationHistory = () => {

    const [selectedPlant, setSelectedPlant] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [resultFilter, setResultFilter] = useState("All");

    // Instrument ID Code filter
    const [selectedInstrumentIds, setSelectedInstrumentIds] = useState([]);
    const [instrumentSearch, setInstrumentSearch] = useState("");
    const [showInstrumentFilter, setShowInstrumentFilter] = useState(false);

    const [selectedHistory, setSelectedHistory] = useState(null);

    // Custom Hook
    const {
        history,
        plants,
        loading,
        plantLoading,
        error,

        instrumentIdCodes,
        instrumentLoading,
        instrumentError
    } = useCalibrationHistory(selectedPlant);

    // Plant Options
    const plantOptions = useMemo(() => {
        return plants.map((plant) => ({
            value: String(plant.plantCode),
            label: String(plant.plantCode)
        }));
    }, [plants]);

    // Instrument ID Code Options
    const instrumentIdOptions = useMemo(() => {

        return [
            ...new Set(
                instrumentIdCodes
                    .map((idCode) => String(idCode).trim())
                    .filter(Boolean)
            )
        ].sort((a, b) => a.localeCompare(b));

    }, [instrumentIdCodes]);

    // Search ID Codes in Dropdown
    const filteredInstrumentOptions = useMemo(() => {

        const search = instrumentSearch.trim().toLowerCase();

        if (!search) {
            return instrumentIdOptions;
        }

        return instrumentIdOptions.filter((idCode) =>
            idCode.toLowerCase().includes(search)
        );

    }, [instrumentIdOptions, instrumentSearch]);

    // Result Filter Options
    const resultOptions = [
        { value: "All", label: "All Results" },
        { value: "OK", label: "OK" },
        { value: "Reject", label: "Rejected" }
    ];
    const instrumentFilterRef = useRef(null);

    useEffect(() => {
        const handleClickOutside = (event) => {
            if (
                instrumentFilterRef.current &&
                !instrumentFilterRef.current.contains(event.target)
            ) {
                setShowInstrumentFilter(false);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);
    // Handle Plant Change
    const handlePlantChange = (e) => {

        const value = typeof e === "string"
            ? e
            : e.target.value;

        setSelectedPlant(value);
        setSearchTerm("");
        setResultFilter("All");

        // Reset Instrument ID filter
        setSelectedInstrumentIds([]);
        setInstrumentSearch("");
        setShowInstrumentFilter(false);

        // Close details modal
        setSelectedHistory(null);
    };

    // Select / Deselect Instrument ID Code
    const handleInstrumentToggle = (idCode) => {

        setSelectedInstrumentIds((previous) => {

            if (previous.includes(idCode)) {
                return previous.filter((item) => item !== idCode);
            }

            return [...previous, idCode];

        });
    };

    // Select All / Deselect All Visible ID Codes
    const handleSelectAllInstruments = () => {

        const visibleIds = filteredInstrumentOptions;

        setSelectedInstrumentIds((previous) => {

            const allSelected = visibleIds.every((id) =>
                previous.includes(id)
            );

            if (allSelected) {
                return previous.filter((id) =>
                    !visibleIds.includes(id)
                );
            }

            return [
                ...new Set([...previous, ...visibleIds])
            ];

        });
    };

    // Clear Selected Instrument ID Codes
    const handleClearInstrumentFilter = () => {
        setSelectedInstrumentIds([]);
        setInstrumentSearch("");
    };

    // Format Date
    const formatDate = (date) => {

        if (!date) return "-";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) return "-";

        return parsedDate.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Format Amount
    const formatAmount = (amount) => {

        return Number(amount || 0).toLocaleString("en-IN", {
            style: "currency",
            currency: "INR",
            maximumFractionDigits: 2
        });
    };

    // Normalize Calibration Result
    const normalizeResult = (result) => {
        return String(result || "").trim().toLowerCase();
    };

    // Get Result Badge Style
    const getResultStyle = (result) => {

        const normalized = normalizeResult(result);

        if (normalized === "ok" || normalized === "pass") {
            return "bg-green-100 text-green-700";
        }

        if (
            normalized === "reject" ||
            normalized === "rejected" ||
            normalized === "fail"
        ) {
            return "bg-red-100 text-red-700";
        }

        return "bg-slate-100 text-slate-700";
    };

    // Search and Filter Calibration History
    const filteredHistory = useMemo(() => {

        return history.filter((item) => {

            const search = searchTerm.toLowerCase().trim();

            const instrumentCode = String(
                item.instrumentCode || ""
            ).trim().toLowerCase();

            const description = String(
                item.description || ""
            ).toLowerCase();

            const certificateNo = String(
                item.certificateNo || ""
            ).toLowerCase();

            const agency = String(
                item.calibrationAgency || ""
            ).toLowerCase();

            const result = normalizeResult(item.calibrationResult);

            // Search Filter
            const matchesSearch =
                !search ||
                instrumentCode.includes(search) ||
                description.includes(search) ||
                certificateNo.includes(search) ||
                agency.includes(search);

            // Result Filter
            const matchesResult =
                resultFilter === "All" ||
                (
                    resultFilter === "OK"
                        ? ["ok", "pass"].includes(result)
                        : ["reject", "rejected", "fail"].includes(result)
                );

            // Instrument ID Code Filter
            const matchesInstrument =
                selectedInstrumentIds.length === 0 ||
                selectedInstrumentIds.some(
                    (id) => id.toLowerCase() === instrumentCode
                );

            return (
                matchesSearch &&
                matchesResult &&
                matchesInstrument
            );

        });

    }, [
        history,
        searchTerm,
        resultFilter,
        selectedInstrumentIds
    ]);

    // Summary Calculations
    const summary = useMemo(() => {

        const totalRecords = history.length;

        const okRecords = history.filter((item) =>
            ["ok", "pass"].includes(
                normalizeResult(item.calibrationResult)
            )
        ).length;

        const rejectedRecords = history.filter((item) =>
            ["reject", "rejected", "fail"].includes(
                normalizeResult(item.calibrationResult)
            )
        ).length;

        const totalCost = history.reduce(
            (total, item) =>
                total + Number(item.calibrationCost || 0),
            0
        );

        return {
            totalRecords,
            okRecords,
            rejectedRecords,
            totalCost
        };

    }, [history]);

    // Open History Details
    const handleView = (item) => {
        setSelectedHistory(item);
    };

    // Close Details
    const handleClose = () => {
        setSelectedHistory(null);
    };

    // Certificate URL
    const getCertificateUrl = (filePath) => {

        if (!filePath) return "";

        if (
            filePath.startsWith("http://") ||
            filePath.startsWith("https://")
        ) {
            return filePath;
        }

        const apiBaseUrl = (
            import.meta.env.VITE_API_BASE_URL ||
           "http://192.168.20.70:1818/api"
        ).replace(/\/api\/?$/, "");

        return `${apiBaseUrl}/${filePath.replace(/^\/+/, "")}`;
    };

    return (

        <div className="space-y-6">

            {/* Page Header */}
            <PlantPageHeader
                plantCode={selectedPlant}
                onPlantChange={handlePlantChange}
                plantOptions={plantOptions}
                plantsLoading={plantLoading}
            />

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

                {/* Total Instruments */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total Instruments
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-slate-800">
                                {summary.totalRecords}
                            </h3>
                        </div>

                        <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
                            <ClipboardCheck size={23} />
                        </div>

                    </div>
                </div>

                {/* Updated Records */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Updated Records
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-green-600">
                                {summary.okRecords}
                            </h3>
                        </div>

                        <div className="rounded-lg bg-green-50 p-3 text-green-600">
                            <ClipboardCheck size={23} />
                        </div>

                    </div>
                </div>

                {/* Not Updated Records */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Not Updated Records
                            </p>

                            <h3 className="mt-2 text-2xl font-bold text-red-600">
                                {summary.rejectedRecords}
                            </h3>
                        </div>

                        <div className="rounded-lg bg-red-50 p-3 text-red-600">
                            <Clock size={23} />
                        </div>

                    </div>
                </div>

                {/* Total Calibration Cost */}
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                    <div className="flex items-center justify-between">

                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total Calibration Cost
                            </p>

                            <h3 className="mt-2 text-xl font-bold text-slate-800">
                                {formatAmount(summary.totalCost)}
                            </h3>
                        </div>

                        <div className="rounded-lg bg-amber-50 p-3 text-amber-600">
                            <IndianRupee size={23} />
                        </div>

                    </div>
                </div>

            </div>

            {/* History Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                {/* Table Header */}
                <div className="flex flex-col gap-4 border-b border-slate-200 p-5 xl:flex-row xl:items-center xl:justify-between">

                    <div>
                        <h2 className="text-lg font-semibold text-slate-800">
                            Calibration Records
                        </h2>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">

                        {/* Search */}
                        <div className="relative min-w-[230px]">

                            <Search
                                size={18}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Search instrument / certificate..."
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />

                        </div>

                        {/* Result Filter */}
                        <div className="min-w-[140px]">

                            <Select
                                name="resultFilter"
                                value={resultFilter}
                                onChange={(e) =>
                                    setResultFilter(
                                        typeof e === "string"
                                            ? e
                                            : e.target.value
                                    )
                                }
                                options={resultOptions}
                            />

                        </div>

                        {/* Instrument ID Code Multi-select */}
                        <div
                            ref={instrumentFilterRef}
                            className="relative min-w-[200px]"
                        >

                            <button
                                type="button"
                                onClick={() =>
                                    setShowInstrumentFilter((previous) => !previous)
                                }
                                disabled={!selectedPlant || instrumentLoading}
                                className="flex w-full items-center justify-between gap-3 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition hover:bg-slate-50 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100"
                            >

                                <span className="truncate">

                                    {instrumentLoading
                                        ? "Loading ID Codes..."
                                        : selectedInstrumentIds.length > 0
                                            ? `${selectedInstrumentIds.length} ID Code(s) selected`
                                            : "All Instrument IDs"}

                                </span>

                                <ChevronDown
                                    size={17}
                                    className={`shrink-0 transition ${showInstrumentFilter ? "rotate-180" : ""
                                        }`}
                                />

                            </button>

                            {/* Dropdown */}
                            {showInstrumentFilter && (

                                <div className="absolute right-0 z-30 mt-2 w-72 rounded-lg border border-slate-200 bg-white shadow-xl">

                                    {/* Dropdown Header */}
                                    <div className="border-b border-slate-200 p-3">

                                        <div className="relative">

                                            <Search
                                                size={16}
                                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                                            />

                                            <input
                                                type="text"
                                                value={instrumentSearch}
                                                onChange={(e) =>
                                                    setInstrumentSearch(e.target.value)
                                                }
                                                placeholder="Search ID Code..."
                                                className="w-full rounded-md border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                                            />

                                        </div>

                                        <div className="mt-3 flex items-center justify-between text-xs">

                                            <button
                                                type="button"
                                                onClick={handleSelectAllInstruments}
                                                disabled={filteredInstrumentOptions.length === 0}
                                                className="font-medium text-blue-600 hover:text-blue-800 disabled:text-slate-400"
                                            >
                                                Select All
                                            </button>

                                            <button
                                                type="button"
                                                onClick={handleClearInstrumentFilter}
                                                className="font-medium text-red-600 hover:text-red-800"
                                            >
                                                Clear
                                            </button>

                                        </div>

                                    </div>

                                    {/* ID Code List */}
                                    <div className="max-h-60 overflow-y-auto p-2">

                                        {instrumentError && (
                                            <p className="p-3 text-xs text-red-600">
                                                {instrumentError}
                                            </p>
                                        )}

                                        {!instrumentError &&
                                            !instrumentLoading &&
                                            filteredInstrumentOptions.length === 0 && (
                                                <p className="p-3 text-center text-sm text-slate-500">
                                                    No Instrument ID Codes found
                                                </p>
                                            )}

                                        {filteredInstrumentOptions.map((idCode) => (

                                            <label
                                                key={idCode}
                                                className="flex cursor-pointer items-center gap-3 rounded-md px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                                            >

                                                <input
                                                    type="checkbox"
                                                    checked={selectedInstrumentIds.includes(idCode)}
                                                    onChange={() =>
                                                        handleInstrumentToggle(idCode)
                                                    }
                                                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                                                />

                                                <span>{idCode}</span>

                                            </label>

                                        ))}

                                    </div>

                                    {/* Dropdown Footer */}
                                    <div className="border-t border-slate-200 p-3">

                                        <button
                                            type="button"
                                            onClick={() => setShowInstrumentFilter(false)}
                                            className="w-full rounded-md bg-blue-600 px-3 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
                                        >
                                            Apply Filter
                                        </button>

                                    </div>

                                </div>

                            )}

                        </div>

                    </div>

                </div>

                {/* Loading */}
                {loading && (
                    <div className="p-10">
                        <Loader message="Loading calibration history..." />
                    </div>
                )}

                {/* Error */}
                {!loading && error && (
                    <div className="m-5 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                        {error}
                    </div>
                )}

                {/* No Plant */}
                {!loading && !error && !selectedPlant && (

                    <div className="p-10 text-center">

                        <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-blue-600">
                            <CalendarDays size={24} />
                        </div>

                        <p className="font-medium text-slate-700">
                            Select a plant
                        </p>

                        <p className="mt-1 text-sm text-slate-500">
                            Select a plant to view calibration history.
                        </p>

                    </div>

                )}

                {/* Empty Records */}
                {!loading &&
                    !error &&
                    selectedPlant &&
                    filteredHistory.length === 0 && (

                        <div className="p-10 text-center">

                            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
                                <FileText size={24} />
                            </div>

                            <p className="font-medium text-slate-700">
                                No calibration records found
                            </p>

                            <p className="mt-1 text-sm text-slate-500">
                                No records match your search or selected filters.
                            </p>

                        </div>

                    )}

                {/* Records Table */}
                {!loading &&
                    !error &&
                    filteredHistory.length > 0 && (

                        <div className="max-h-[450px] overflow-auto">

                            <table className="w-full min-w-[1000px] text-left text-sm">

                                <thead className="sticky top-0 z-10 bg-slate-50 text-xs uppercase text-slate-500">

                                    <tr>
                                        <th className="px-5 py-4">Sr No</th>
                                        <th className="px-5 py-4">Instrument ID</th>
                                        <th className="px-5 py-4">Description</th>
                                        <th className="px-5 py-4">Calibration Date</th>
                                        <th className="px-5 py-4">Next Due Date</th>
                                        <th className="px-5 py-4">Agency / Lab</th>
                                        <th className="px-5 py-4">Certificate No</th>
                                        <th className="px-5 py-4">Result</th>
                                        <th className="px-5 py-4">Cost</th>
                                        <th className="px-5 py-4 text-center">View</th>
                                    </tr>

                                </thead>

                                <tbody className="divide-y divide-slate-100">

                                    {filteredHistory.map((item, index) => (

                                        <tr
                                            key={
                                                item.calibrationHistoryId ||
                                                item.id ||
                                                index
                                            }
                                            className="transition hover:bg-slate-50"
                                        >

                                            <td className="px-5 py-4 text-slate-500">
                                                {index + 1}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-blue-700">
                                                {item.instrumentCode || "-"}
                                            </td>

                                            <td className="px-5 py-4 text-slate-700">
                                                {item.description || "-"}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                                                {formatDate(item.calibrationDate)}
                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 text-slate-600">
                                                {formatDate(item.nextDueDate)}
                                            </td>

                                            <td className="px-5 py-4 text-slate-600">
                                                {item.calibrationAgency || "-"}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-slate-700">
                                                {item.certificateNo || "-"}
                                            </td>

                                            <td className="px-5 py-4">

                                                <span
                                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getResultStyle(
                                                        item.calibrationResult
                                                    )}`}
                                                >
                                                    {item.calibrationResult || "-"}
                                                </span>

                                            </td>

                                            <td className="whitespace-nowrap px-5 py-4 font-medium text-slate-700">
                                                {formatAmount(item.calibrationCost)}
                                            </td>

                                            <td className="px-5 py-4 text-center">

                                                <button
                                                    type="button"
                                                    onClick={() => handleView(item)}
                                                    title="View Details"
                                                    className="rounded-lg border border-blue-200 bg-blue-50 p-2 text-blue-600 transition hover:bg-blue-100"
                                                >
                                                    <Eye size={17} />
                                                </button>

                                            </td>

                                        </tr>

                                    ))}

                                </tbody>

                            </table>

                        </div>

                    )}

                {/* Footer */}
                {!loading &&
                    !error &&
                    selectedPlant &&
                    filteredHistory.length > 0 && (

                        <div className="border-t border-slate-200 px-5 py-3 text-sm text-slate-500">
                            Showing {filteredHistory.length} of {history.length} calibration records
                        </div>

                    )}

            </div>

            {/* History Details Modal */}
            {selectedHistory && (

                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

                    <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white shadow-xl">

                        {/* Modal Header */}
                        <div className="sticky top-0 flex items-center justify-between border-b border-slate-200 bg-white px-6 py-4">

                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    Calibration Details
                                </h2>

                                <p className="mt-1 text-sm text-slate-500">
                                    Complete calibration record and certificate information
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>

                        </div>

                        {/* Modal Body */}
                        <div className="space-y-6 p-6">

                            {/* Instrument Information */}
                            <div>

                                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                                    Instrument Information
                                </h3>

                                <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-2">

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Instrument ID
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.instrumentCode || "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Description
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.description || "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Make / Type
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.makeType || "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Model / Serial No
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.modelSerialNo || "-"}
                                        </p>
                                    </div>

                                </div>

                            </div>

                            {/* Calibration Information */}
                            <div>

                                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                                    Calibration Information
                                </h3>

                                <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 p-4 sm:grid-cols-2 lg:grid-cols-3">

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Calibration Date
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {formatDate(selectedHistory.calibrationDate)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Next Due Date
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {formatDate(selectedHistory.nextDueDate)}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Calibration Type
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.calibrationType || "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Agency / Lab
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.calibrationAgency || "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Certificate Number
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {selectedHistory.certificateNo || "-"}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Calibration Result
                                        </p>

                                        <span
                                            className={`mt-1 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${getResultStyle(
                                                selectedHistory.calibrationResult
                                            )}`}
                                        >
                                            {selectedHistory.calibrationResult || "-"}
                                        </span>
                                    </div>

                                    <div>
                                        <p className="text-xs text-slate-500">
                                            Calibration Cost
                                        </p>

                                        <p className="mt-1 font-medium text-slate-800">
                                            {formatAmount(selectedHistory.calibrationCost)}
                                        </p>
                                    </div>

                                </div>

                            </div>

                            {/* Remarks */}
                            <div>

                                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                                    Remarks
                                </h3>

                                <div className="rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
                                    {selectedHistory.remarks || "No remarks available."}
                                </div>

                            </div>

                            {/* Certificate */}
                            <div>

                                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">
                                    Calibration Certificate
                                </h3>

                                {selectedHistory.certificatePath ? (

                                    <div className="space-y-3">

                                        <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">

                                            <div className="flex items-center gap-3">

                                                <div className="rounded-lg bg-red-50 p-3 text-red-600">
                                                    <FileText size={22} />
                                                </div>

                                                <div>
                                                    <p className="font-medium text-slate-800">
                                                        Calibration Certificate
                                                    </p>

                                                    <p className="text-xs text-slate-500">
                                                        PDF Document
                                                    </p>
                                                </div>

                                            </div>

                                            <div className="flex gap-2">

                                                <a
                                                    href={getCertificateUrl(selectedHistory.certificatePath)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700 hover:bg-blue-100"
                                                >
                                                    <Eye size={16} />
                                                    Open PDF
                                                </a>

                                                <a
                                                    href={getCertificateUrl(selectedHistory.certificatePath)}
                                                    download
                                                    className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                                                >
                                                    <Download size={16} />
                                                    Download
                                                </a>

                                            </div>

                                        </div>

                                        {/* Embedded PDF Preview */}
                                        <div className="overflow-hidden rounded-lg border border-slate-300 bg-slate-100">

                                            <iframe
                                                src={`${getCertificateUrl(selectedHistory.certificatePath)}#toolbar=1&navpanes=0`}
                                                title="Calibration Certificate PDF"
                                                className="h-[600px] w-full"
                                            />

                                        </div>

                                    </div>

                                ) : (

                                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                                        Certificate PDF is not available for this record.
                                    </div>

                                )}

                            </div>

                        </div>

                        {/* Modal Footer */}
                        <div className="flex justify-end border-t border-slate-200 px-6 py-4">

                            <button
                                type="button"
                                onClick={handleClose}
                                className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                            >
                                Close
                            </button>

                        </div>

                    </div>

                </div>

            )}

        </div>
    );
};

export default CalibrationHistory;
