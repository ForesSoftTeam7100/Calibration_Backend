
import { useState, useEffect, useCallback, useMemo } from "react";
import { FileDown, Search, FileText } from "lucide-react";

import Button from "../../components/common/Button";
import Select from "../../components/common/Select";

import {
    reportTypes,
    resultOptions,
    formatDate,
    formatAmount,
    getResponseList,
    getResponseColumns,
    formatColumnValue,
    buildReportColumns,
    exportReportsToCSV,
} from "../../hooks/reports";

import {
    getInstrumentCalibrationRegister,
    getCombinedInstrumentReport,
    getInstrumentReportColumns,
} from "../../services/reportsApi";

import { getPlants } from "../../services/plantapi";
import appConfig from "../../config/appConfig";

export default function Reports() {
    const [reportType, setReportType] = useState("audit");
    const [plant, setPlant] = useState("All");
    const [result, setResult] = useState("All");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const [search, setSearch] = useState("");

    const [generated, setGenerated] = useState(false);
    const [reports, setReports] = useState([]);

    const [plants, setPlants] = useState([
        { value: "All", label: "All Plants" },
    ]);

    // Audit and Combined columns are maintained separately.
    const [registrationColumns, setRegistrationColumns] = useState([]);
    const [combinedColumns, setCombinedColumns] = useState([]);

    const [loading, setLoading] = useState(false);
    const [plantLoading, setPlantLoading] = useState(false);
    const [columnsLoading, setColumnsLoading] = useState(false);

    const [error, setError] = useState("");
    const [columnsError, setColumnsError] = useState("");

    // Load Plants
    useEffect(() => {
        let active = true;

        const fetchPlants = async () => {
            try {
                setPlantLoading(true);

                const response = await getPlants();
                const plantList = getResponseList(response);

                const plantOptions = plantList
                    .map((item) => {
                        const plantCode =
                            item.plantCode ??
                            item.PlantCode ??
                            item.code ??
                            item.Code;

                        const plantName =
                            item.plantName ??
                            item.PlantName ??
                            item.name ??
                            item.Name ??
                            plantCode;

                        if (!plantCode) return null;

                        return {
                            value: String(plantCode),
                            label: `${plantCode} - ${plantName}`,
                        };
                    })
                    .filter(Boolean);

                if (active) {
                    setPlants([
                        { value: "All", label: "All Plants" },
                        ...plantOptions,
                    ]);
                }
            } catch (error) {
                console.error("Get Plants API Error:", error);
            } finally {
                if (active) {
                    setPlantLoading(false);
                }
            }
        };

        fetchPlants();

        return () => {
            active = false;
        };
    }, []);

    // Load Audit Report columns only.
    // Combined Report columns come directly from CombinedInstrumentReport API.
    useEffect(() => {
        let active = true;

        const fetchReportColumns = async () => {
            try {
                setColumnsLoading(true);
                setColumnsError("");

                const response = await getInstrumentReportColumns();

                if (active) {
                    setRegistrationColumns(
                        getResponseColumns(response).length > 0
                            ? getResponseColumns(response)
                            : getResponseList(response)
                    );
                }
            } catch (error) {
                console.error("Audit Report Columns API Error:", error);

                if (active) {
                    setColumnsError(
                        error.response?.data?.message ||
                        error.response?.data?.Message ||
                        error.message ||
                        "Unable to load audit report columns."
                    );
                }
            } finally {
                if (active) {
                    setColumnsLoading(false);
                }
            }
        };

        fetchReportColumns();

        return () => {
            active = false;
        };
    }, []);

    // Dynamic columns based on selected report type
    const columns = useMemo(() => {
        return buildReportColumns(
            reportType,
            registrationColumns,
            combinedColumns
        );
    }, [
        reportType,
        registrationColumns,
        combinedColumns,
    ]);

    // Fetch Reports
    const fetchReports = useCallback(async (filters) => {
        try {
            setLoading(true);
            setError("");
            setReports([]);
            setGenerated(false);

            let response;

            if (filters.reportType === "audit") {
                response = await getInstrumentCalibrationRegister(filters);
            } else {
                response = await getCombinedInstrumentReport(filters);

                // Get columns from the same Combined Report API response.
                const dynamicColumns = getResponseColumns(response);

                setCombinedColumns(dynamicColumns);
            }

            console.log("Report API Response:", response);

            const reportData = getResponseList(response);

            if (!Array.isArray(reportData)) {
                throw new Error(
                    "Invalid report response received from server."
                );
            }

            setReports(reportData);
            setGenerated(true);
        } catch (error) {
            console.error("Get Reports API Error:", error);

            setReports([]);
            setGenerated(false);

            setError(
                error.response?.data?.message ||
                error.response?.data?.Message ||
                error.message ||
                "Unable to load reports."
            );
        } finally {
            setLoading(false);
        }
    }, []);

    // Generate Report
    const handleGenerate = () => {
        if (fromDate && toDate && fromDate > toDate) {
            setError("From Date cannot be greater than To Date.");
            return;
        }

        if (columnsLoading) {
            return;
        }

        // Only Audit Report requires columns to be loaded beforehand.
        // Combined columns arrive with the Combined Report API response.
        if (
            reportType === "audit" &&
            (columnsError || registrationColumns.length === 0)
        ) {
            setError(
                columnsError || "Audit report columns are not available."
            );
            return;
        }

        setError("");

        fetchReports({
            reportType,
            plant,
            result,
            fromDate,
            toDate,
            search,
        });
    };

    // Reset Filters
    const handleReset = () => {
        setReportType("audit");
        setPlant("All");
        setResult("All");
        setFromDate("");
        setToDate("");
        setSearch("");

        setReports([]);
        setCombinedColumns([]);
        setGenerated(false);
        setError("");
    };

    // Export CSV
    const handleExport = () => {
        exportReportsToCSV(
            reports,
            reportType,
            registrationColumns,
            combinedColumns
        );
    };

    const reportTitle =
        reportTypes.find((item) => item.value === reportType)?.label ||
        "Calibration Report";

    // Total Calibration Cost
    const totalCost = reports.reduce(
        (total, item) =>
            total + (Number(item.calibrationCost) || 0),
        0
    );

    // Certificate URL
    const getCertificateUrl = (path) => {
        if (!path) return "";

        if (
            path.startsWith("http://") ||
            path.startsWith("https://")
        ) {
            return path;
        }

        const baseUrl = (
            appConfig.API_BASE_URL || "http://localhost:5247/api"
        ).replace(/\/api\/?$/, "");

        return `${baseUrl}/${path.replace(/^\/+/, "")}`;
    };

    // Render dynamic cell
    const renderCell = (item, column) => {
        const value = item[column.reportKey];

        // Certificate PDF
        if (column.reportKey === "certificatePath") {
            return value ? (
                <a
                    href={getCertificateUrl(value)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-blue-600 hover:underline"
                >
                    View PDF
                </a>
            ) : "-";
        }

        // Calibration Cost
        if (
            column.reportKey === "calibrationCost" &&
            value !== null &&
            value !== undefined
        ) {
            return formatAmount(value);
        }

        return formatColumnValue(value, {
            ...column,
            key: column.reportKey,
        });
    };

    return (
        <div className="space-y-5 p-4 md:p-2">

            {/* Report Filters */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

                <div className="mb-4 flex items-center gap-2">
                    <FileText size={19} className="text-blue-600" />

                    <h2 className="font-semibold text-slate-800">
                        Report Filters
                    </h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">

                    <Select
                        label="Report Type"
                        name="reportType"
                        value={reportType}
                        onChange={(e) => {
                            setReportType(e.target.value);
                            setReports([]);
                            setGenerated(false);
                            setError("");
                        }}
                        options={reportTypes}
                    />

                    <Select
                        label="Plant"
                        name="plant"
                        value={plant}
                        onChange={(e) => setPlant(e.target.value)}
                        options={plants}
                        disabled={plantLoading}
                    />

                    <Select
                        label="Result"
                        name="result"
                        value={result}
                        onChange={(e) => setResult(e.target.value)}
                        options={resultOptions}
                    />

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            From Date
                        </label>

                        <input
                            type="date"
                            value={fromDate}
                            max={toDate || undefined}
                            onChange={(e) => setFromDate(e.target.value)}
                            className="w-full min-w-0 rounded-lg border border-slate-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            To Date
                        </label>

                        <input
                            type="date"
                            value={toDate}
                            min={fromDate || undefined}
                            onChange={(e) => setToDate(e.target.value)}
                            className="w-full min-w-0 rounded-lg border border-slate-300 px-2 py-2 text-sm outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-sm font-medium text-slate-700">
                            Search
                        </label>

                        <div className="relative">
                            <Search
                                size={15}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search instrument..."
                                className="w-full min-w-0 rounded-lg border border-slate-300 py-2 pl-9 pr-2 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>
                    </div>

                </div>

                {columnsLoading && (
                    <p className="mt-3 text-sm text-blue-600">
                        Loading report columns...
                    </p>
                )}

                {columnsError && reportType === "audit" && (
                    <p className="mt-3 text-sm text-red-600">
                        {columnsError}
                    </p>
                )}

                {/* Action Buttons */}
                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">

                    <Button
                        variant="secondary"
                        onClick={handleReset}
                        disabled={loading}
                    >
                        Reset
                    </Button>

                    <div className="flex items-center gap-2">

                        <Button
                            onClick={handleGenerate}
                            disabled={loading || columnsLoading}
                        >
                            <span className="flex items-center gap-2">
                                <FileText size={16} />
                                {loading ? "Generating..." : "Generate Report"}
                            </span>
                        </Button>

                        <Button
                            variant="secondary"
                            onClick={handleExport}
                            disabled={
                                loading ||
                                reports.length === 0 ||
                                columns.length === 0
                            }
                        >
                            <span className="flex items-center gap-2">
                                <FileDown size={16} />
                                Export CSV
                            </span>
                        </Button>

                    </div>
                </div>
            </div>

            {/* Report Table */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                {/* Table Header */}
                <div className="flex flex-col gap-3 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">

                    <div>
                        <h2 className="font-semibold text-slate-800">
                            {reportTitle}
                        </h2>

                        <p className="mt-1 text-xs text-slate-500">
                            {generated ? "Generated report" : "Report preview"}
                            {" • "}
                            {reports.length} records
                        </p>
                    </div>

                    <span className="w-fit rounded-md bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700">
                        Plant: {plant === "All" ? "All Plants" : plant}
                    </span>
                </div>

                {/* Dynamic Table */}
                <div className="max-h-[450px] overflow-auto">
                    <table className="w-full min-w-[1000px] text-left text-sm">

                        <thead className="sticky top-0 z-10 bg-slate-100">
                            <tr>
                                {columns.map((column, index) => (
                                    <th
                                        key={`${column.section}-${column.key}-${index}`}
                                        className="whitespace-nowrap border-b border-r border-slate-200 px-4 py-4 text-[11px] font-semibold text-slate-600"
                                    >
                                        {column.label}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={Math.max(columns.length, 1)}
                                        className="px-4 py-10 text-center text-blue-600"
                                    >
                                        Loading report...
                                    </td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td
                                        colSpan={Math.max(columns.length, 1)}
                                        className="px-4 py-10 text-center text-red-600"
                                    >
                                        {error}
                                    </td>
                                </tr>
                            ) : reports.length > 0 ? (
                                reports.map((item, index) => (
                                    <tr
                                        key={`${item.plantCode || ""}-${item.srNo || ""}-${item.calibrationPlanId ?? "none"}-${index}`}
                                        className="hover:bg-slate-50"
                                    >
                                        {columns.map((column, columnIndex) => (
                                            <td
                                                key={`${column.section}-${column.key}-${columnIndex}`}
                                                className="whitespace-nowrap border-r border-slate-100 px-4 py-3 text-slate-700"
                                            >
                                                {renderCell(item, column)}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={Math.max(columns.length, 1)}
                                        className="px-4 py-12 text-center text-slate-500"
                                    >
                                        {generated
                                            ? "No instrument records found."
                                            : "Generate the report to view records."}
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-2 border-t border-slate-200 px-5 py-3 text-xs text-slate-500 sm:flex-row sm:justify-between">

                    <span>
                        Total Records: {reports.length}
                    </span>

                    {reportType === "combined" && (
                        <span>
                            Total Calibration Cost:{" "}
                            <strong className="text-slate-700">
                                {formatAmount(totalCost)}
                            </strong>
                        </span>
                    )}

                </div>
            </div>
        </div>
    );
}
