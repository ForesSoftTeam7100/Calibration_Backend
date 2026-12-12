
export const reportTypes = [
    { value: "audit", label: "Audit Report" },
    { value: "combined", label: "Combined Report" },
];

export const resultOptions = [
    { value: "All", label: "All Results" },
    { value: "OK", label: "OK" },
    { value: "Rejected", label: "Rejected" },
];



// Get API response payload
const getResponsePayload = (response) => {
    // Already an API response containing columns and data
    if (
        response?.columns ||
        response?.Columns
    ) {
        return response;
    }

    // Axios response or nested API response
    return response?.data ?? response?.Data ?? response;
};

// Extract array from API response
export const getResponseList = (response) => {
    const payload = getResponsePayload(response);

    const data =
        payload?.data ??
        payload?.Data ??
        payload;

    return Array.isArray(data) ? data : [];
};

// Extract dynamic columns from API response
export const getResponseColumns = (response) => {
    const payload = getResponsePayload(response);

    const columns =
        payload?.columns ??
        payload?.Columns;

    return Array.isArray(columns) ? columns : [];
};

// Format date
export const formatDate = (date) => {
    if (!date) return "-";

    const datePart = String(date).substring(0, 10);
    const [year, month, day] = datePart.split("-");

    if (!year || !month || !day || year === "0001") {
        return "-";
    }

    const parsedDate = new Date(
        Number(year),
        Number(month) - 1,
        Number(day)
    );

    if (Number.isNaN(parsedDate.getTime())) {
        return "-";
    }

    return parsedDate.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

// Format amount
export const formatAmount = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(Number(amount) || 0);
};



// Format dynamic column value
export const formatColumnValue = (value, column) => {
    if (value === null || value === undefined || value === "") {
        return "-";
    }

    const dataType = String(column.dataType || "").toLowerCase();
    const key = String(column.key || "").toLowerCase();

    if (
        dataType.includes("datetime") ||
        dataType === "date" ||
        key.endsWith("date") ||
        key.endsWith("at")
    ) {
        return formatDate(value);
    }

    if (typeof value === "boolean") {
        return value ? "Yes" : "No";
    }

    if (typeof value === "object") {
        return JSON.stringify(value);
    }

    return value;
};

// Build report columns
// Audit = Instrument DTO columns
// Combined = CombinedInstrumentReportDto columns
export const buildReportColumns = (
    reportType,
    registrationColumns = [],
    combinedColumns = []
) => {
    if (reportType === "audit") {
        return (registrationColumns || []).map((column) => ({
            ...column,
            reportKey: column.key,
            section: "instrument",
        }));
    }

    return (combinedColumns || []).map((column) => ({
        ...column,
        reportKey: column.key,
        section: "combined",
    }));
};

// Export dynamic report to CSV
export const exportReportsToCSV = (
    reports,
    reportType = "audit",
    registrationColumns = [],
    combinedColumns = []
) => {
    if (!Array.isArray(reports) || reports.length === 0) {
        alert("No report records available to export.");
        return;
    }

    const columns = buildReportColumns(
        reportType,
        registrationColumns,
        combinedColumns
    );

    if (columns.length === 0) {
        alert("Report columns are not available.");
        return;
    }

    const headers = columns.map((column) => column.label);

    const rows = reports.map((item) =>
        columns.map((column) => {
            const value = item[column.reportKey];

            // Format calibration cost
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
        })
    );

    const escapeValue = (value) =>
        `"${String(value ?? "").replace(/"/g, '""')}"`;

    const csvContent = [headers, ...rows]
        .map((row) => row.map(escapeValue).join(","))
        .join("\r\n");

    const blob = new Blob(["\uFEFF" + csvContent], {
        type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `${reportType}-report.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
};
