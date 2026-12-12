
import { useMemo, useState } from "react";
import ReactSelect from "react-select";
import appConfig from "../../config/appConfig";

import {
    Search,
    ClipboardCheck,
    Clock,
    AlertTriangle,
    Plus,
    Save,
    Upload,
    X
} from "lucide-react";

import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Loader from "../../components/common/Loader";
import PlantPageHeader from "../../components/common/PlantPageHeader";

import useCalibrationPlanning from "../../hooks/useCalibrationPlanning";

const initialForm = {
    srNo: "",
    calibrationDate: "",
    calibrationType: "External",
    calibrationAgency: "",
    certificateNo: "",
    calibrationResult: "OK",
    calibrationCost: "",
    nextDueDate: "",
    remarks: "",
    certificateFile: null
};
const calculateDueDate = (calibrationDate, frequency) => {
    if (!calibrationDate || !frequency) return "";

    // Supports values like "12", "12 Months", "6 Months"
    const months = parseInt(frequency, 10);

    if (Number.isNaN(months) || months <= 0) return "";

    const [year, month, day] = calibrationDate.split("-").map(Number);

    // Calculate target month
    const targetMonth = month - 1 + months;
    const targetYear = year + Math.floor(targetMonth / 12);
    const finalMonth = targetMonth % 12;

    // Handle month-end dates safely
    const lastDay = new Date(
        targetYear,
        finalMonth + 1,
        0
    ).getDate();

    const finalDay = Math.min(day, lastDay);

    return [
        targetYear,
        String(finalMonth + 1).padStart(2, "0"),
        String(finalDay).padStart(2, "0")
    ].join("-");
};
const CalibrationPlanning = () => {
    const {
        plantCode,
        plants,
        instruments,
        calibrationPlans,
        selectedCalibrationPlan,
        setSelectedCalibrationPlan,
        loading,
        saving,
        plantLoading,
        error,
        handlePlantChange,
        saveCalibration
    } = useCalibrationPlanning();

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("All");
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState(initialForm);
    const [calibrationFilter, setCalibrationFilter] = useState("Not Updated");

    
    // Plant dropdown options
    const plantOptions = useMemo(() => {
        return plants.map((plant) => {
            const code = plant.plantCode ?? plant.PlantCode;
            const name = plant.plantName ?? plant.PlantName;

            return {
                value: String(code ?? ""),
                label: name
                    ? `${code} - ${name}`
                    : String(code ?? "")
            };
        }).filter((item) => item.value);
    }, [plants]);

    // Date formatting
    const formatDate = (value) => {
        if (!value) return "-";

        const datePart = String(value).split("T")[0];
        const date = new Date(`${datePart}T00:00:00`);

        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleDateString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric"
        });
    };

    // Instrument status
    const getInstrumentStatus = (instrument) => {
        const plan = instrument?.latestPlan;

        if (!plan?.calibrationDate) {
            return "Not Updated";
        }

        if (plan.calibrationResult === "Rejected") {
            return "Rejected";
        }

        if (!plan.nextDueDate) {
            return "Due";
        }

        const dueDate = String(plan.nextDueDate).split("T")[0];
        const today = new Date().toLocaleDateString("en-CA");

        if (dueDate < today) return "Overdue";
        if (dueDate === today) return "Due";

        return "Calibrated";
    };

    // Instruments belonging to selected plant
    const plantInstruments = useMemo(() => {
        return instruments.filter(
            (item) =>
                String(item.plantCode) === String(plantCode)
        );
    }, [instruments, plantCode]);

    // Get latest valid calibration record for each instrument
    const latestPlanMap = useMemo(() => {
        const map = new Map();

        calibrationPlans.forEach((plan) => {
            // Ignore plans without a valid Calibration Date
            if (!plan.calibrationDate) return;

            const dateValue = String(plan.calibrationDate).split("T")[0];
            const planDate = new Date(`${dateValue}T00:00:00`);

            if (Number.isNaN(planDate.getTime())) return;

            const key = `${plan.plantCode}-${plan.srNo}`;
            const existing = map.get(key);

            if (!existing) {
                map.set(key, plan);
                return;
            }

            const existingDateValue =
                String(existing.calibrationDate).split("T")[0];

            const existingDate = new Date(
                `${existingDateValue}T00:00:00`
            );

            if (
                planDate > existingDate ||
                (
                    planDate.getTime() === existingDate.getTime() &&
                    plan.calibrationPlanId > existing.calibrationPlanId
                )
            ) {
                map.set(key, plan);
            }
        });

        return map;
    }, [calibrationPlans]);

    // Combine Registration data with latest Planning data
    const instrumentRows = useMemo(() => {
        return plantInstruments.map((instrument) => {
            const key = `${instrument.plantCode}-${instrument.srNo}`;

            const latestPlan = latestPlanMap.get(key) || null;

            return {
                ...instrument,
                latestPlan,

                // Updated only when a valid Calibration Date exists
                isUpdated: Boolean(latestPlan?.calibrationDate),

                latestCalibrationDate:
                    latestPlan?.calibrationDate || null,

                latestDueDate:
                    latestPlan?.nextDueDate || null
            };
        });
    }, [plantInstruments, latestPlanMap]);
    // Search and status filter
    const filteredInstruments = useMemo(() => {
        return instrumentRows.filter((item) => {
            const searchText = search.toLowerCase();

            const matchesSearch = [
                item.srNo,
                item.idCode,
                item.description,
                item.makeType,
                item.modelNo,
                item.serialNo,
                item.location
            ].some((value) =>
                String(value || "").toLowerCase().includes(searchText)
            );

            const matchesCalibration =
                calibrationFilter === "All" ||
                (calibrationFilter === "Updated" && item.isUpdated) ||
                (calibrationFilter === "Not Updated" && !item.isUpdated);

            const status = getInstrumentStatus(item);

            const matchesStatus =
                statusFilter === "All" || status === statusFilter;

            return matchesSearch && matchesCalibration && matchesStatus;
        });
    }, [instrumentRows, search, calibrationFilter, statusFilter]);


    // Summary counts
    const dueCount = instrumentRows.filter(
        (item) => getInstrumentStatus(item) === "Due"
    ).length;

    const overdueCount = instrumentRows.filter(
        (item) => getInstrumentStatus(item) === "Overdue"
    ).length;

    // Find selected instrument using PlantCode + SrNo
    const selectedInstrument = useMemo(() => {
        if (!formData.srNo) return null;

        return plantInstruments.find(
            (item) =>
                String(item.plantCode) === String(plantCode) &&
                String(item.srNo) === String(formData.srNo)
        ) || null;
    }, [plantInstruments, plantCode, formData.srNo]);

    // Form input change
    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "calibrationDate") {
            const dueDate = calculateDueDate(
                value,
                selectedInstrument?.calibrationFrequency
            );

            setFormData((prev) => ({
                ...prev,
                calibrationDate: value,
                nextDueDate: dueDate
            }));

            return;
        }

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };
    const handleInstrumentChange = (e) => {
        const selectedSrNo = e.target.value;

        const instrument = plantInstruments.find(
            (item) => String(item.srNo) === String(selectedSrNo)
        );

        if (!instrument) {
            setSelectedCalibrationPlan(null);
            setFormData({ ...initialForm });
            return;
        }

        const latestPlan = calibrationPlans
            .filter(
                (plan) =>
                    String(plan.plantCode) === String(instrument.plantCode) &&
                    String(plan.srNo) === String(instrument.srNo)
            )
            .sort(
                (a, b) =>
                    new Date(b.calibrationDate) - new Date(a.calibrationDate)
            )[0];

        setSelectedCalibrationPlan(latestPlan || null);

        setFormData({
            srNo: instrument.srNo,

            calibrationDate: latestPlan?.calibrationDate
                ? String(latestPlan.calibrationDate).split("T")[0]
                : "",

            calibrationType: latestPlan?.calibrationType || "External",
            calibrationAgency: latestPlan?.calibrationAgency || "",
            certificateNo: latestPlan?.certificateNo || "",
            calibrationResult: latestPlan?.calibrationResult || "OK",

            calibrationCost: latestPlan?.calibrationCost != null
                ? String(latestPlan.calibrationCost)
                : "",

            nextDueDate: latestPlan?.nextDueDate
                ? String(latestPlan.nextDueDate).split("T")[0]
                : "",

            remarks: latestPlan?.remarks || "",
            certificateFile: null
        });
    };

    // Open form

    // Open form for new or existing calibration
    const openForm = (instrument = null) => {
        setShowForm(true);

        if (instrument) {
            // Automatically select instrument and load its latest calibration
            handleInstrumentChange({
                target: {
                    value: String(instrument.srNo)
                }
            });
        } else {
            // Clear form for new entry
            setSelectedCalibrationPlan(null);
            setFormData({ ...initialForm });
        }
    };


    // Close form
    const handleClose = () => {
        setShowForm(false);
        setFormData({ ...initialForm });
        setSelectedCalibrationPlan(null);
    };

    // PDF validation
    const handleFileChange = (e) => {
        const file = e.target.files?.[0];

        if (!file) return;

        if (
            file.type !== "application/pdf" &&
            !file.name.toLowerCase().endsWith(".pdf")
        ) {
            alert("Please upload a PDF certificate.");
            e.target.value = "";
            return;
        }

        setFormData((prev) => ({
            ...prev,
            certificateFile: file
        }));
    };

    // Save completed calibration


    const handleSubmit = async (e) => {
        e.preventDefault();

        // Existing certificate is available, so a new PDF is not required.
        const existingCertificate =
            selectedCalibrationPlan?.certificatePath || "";

        if (!formData.certificateFile && !existingCertificate) {
            alert("Please upload the calibration certificate PDF.");
            return;
        }

        const payload = new FormData();

        payload.append("SrNo", formData.srNo || "");
        payload.append("CalibrationDate", formData.calibrationDate || "");
        payload.append("CalibrationType", formData.calibrationType || "");
        payload.append("CalibrationAgency", formData.calibrationAgency || "");
        payload.append("CertificateNo", formData.certificateNo || "");
        payload.append("CalibrationResult", formData.calibrationResult || "");
        payload.append("CalibrationCost", formData.calibrationCost ?? "");
        payload.append("NextDueDate", formData.nextDueDate || "");
        payload.append("Remarks", formData.remarks || "");

        // Send a new PDF only when the user selects one.
        if (formData.certificateFile) {
            payload.append("CertificateFile", formData.certificateFile);
        }

        // Retain the existing PDF path when no new PDF is selected.
        if (existingCertificate && !formData.certificateFile) {
            payload.append("CertificatePath", existingCertificate);
        }

        const calibrationPlanId =
            selectedCalibrationPlan?.calibrationPlanId || null;

        try {
            const result = await saveCalibration(
                payload,
                calibrationPlanId
            );

            if (result.success) {
                alert(result.message);
                handleClose();
            } else {
                alert(result.message);
            }
        } catch (error) {
            console.error("Save Calibration Error:", error);

            alert(
                error.response?.data?.message ||
                error.response?.data?.title ||
                error.message ||
                "Unable to save calibration."
            );
        }
    };



    // Status styles
    const getStatusStyle = (status) => {
        switch (status) {
            case "Overdue":
                return "bg-red-50 text-red-700";

            case "Due":
                return "bg-amber-50 text-amber-700";

            case "Calibrated":
            case "OK":
                return "bg-green-50 text-green-700";

            case "Rejected":
                return "bg-red-50 text-red-700";
            case "Not Updated":
                return "bg-slate-100 text-slate-600";

            default:
                return "bg-slate-100 text-slate-600";
        }
    };

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <PlantPageHeader
                plantCode={plantCode}
                onPlantChange={(e) => {
                    handlePlantChange(e);
                    setSearch("");
                    setStatusFilter("All");
                    handleClose();
                }}
                plantOptions={plantOptions}
                plantsLoading={plantLoading}
              
                onAction={openForm}
                actionDisabled={!plantCode || loading || saving}
            />

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Summary Cards */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Total Instruments
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-blue-600">
                                {plantCode ? plantInstruments.length : "-"}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-blue-50 p-3">
                            <ClipboardCheck className="text-blue-600" size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Due for Calibration
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-amber-600">
                                {plantCode ? dueCount : "-"}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-amber-50 p-3">
                            <Clock className="text-amber-600" size={22} />
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm font-medium text-slate-500">
                                Overdue Instruments
                            </p>
                            <h3 className="mt-2 text-2xl font-bold text-red-600">
                                {plantCode ? overdueCount : "-"}
                            </h3>
                        </div>
                        <div className="rounded-lg bg-red-50 p-3">
                            <AlertTriangle className="text-red-600" size={22} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Completed Calibration Form */}
            {showForm && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-blue-50 p-2">
                            <ClipboardCheck className="text-blue-600" size={20} />
                        </div>

                        <div>
                            <h3 className="font-bold text-slate-800">
                                {selectedCalibrationPlan
                                    ? "Update Existing Calibration"
                                    : "Add New Calibration"}
                            </h3>

                            <p className="mt-1 text-xs text-slate-500">
                                {selectedCalibrationPlan
                                    ? `Editing calibration record #${selectedCalibrationPlan.calibrationPlanId}`
                                    : "Enter new calibration details for the selected instrument."}
                            </p>
                        </div>
                    </div>

                  

                    <form onSubmit={handleSubmit} className="space-y-5 p-5">

                        {/* Instrument Information */}
                        <div>
                            <h4 className="mb-3 text-sm font-semibold text-slate-700">
                                Instrument Registration Information
                            </h4>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">

                                <div className="space-y-1">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Select Instrument (ID Code) <span className="text-red-500">*</span>
                                    </label>

                                    <ReactSelect
                                        options={plantInstruments.map((item) => ({
                                            value: String(item.srNo),
                                            label: `${item.idCode || ""} - ${item.description || ""}`
                                        }))}
                                        value={
                                            plantInstruments
                                                .map((item) => ({
                                                    value: String(item.srNo),
                                                    label: `${item.idCode || ""} - ${item.description || ""}`
                                                }))
                                                .find((item) => item.value === String(formData.srNo)) || null
                                        }
                                        onChange={(selected) =>
                                            handleInstrumentChange({
                                                target: { value: selected?.value || "" }
                                            })
                                        }
                                        placeholder="Search Instrument..."
                                        isClearable
                                        isSearchable
                                        menuPortalTarget={document.body}
                                        styles={{ menuPortal: (base) => ({ ...base, zIndex: 9999 }) }}
                                    />

                                    <input
                                        tabIndex={-1}
                                        value={formData.srNo}
                                        onChange={() => { }}
                                        required
                                        className="pointer-events-none h-0 w-full opacity-0"
                                    />
                                </div>

                                <Input
                                    label="ID Code"
                                    value={selectedInstrument?.idCode || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Description"
                                    value={selectedInstrument?.description || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Gauge Type"
                                    value={selectedInstrument?.gaugeType || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Make / Type"
                                    value={selectedInstrument?.makeType || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Model No."
                                    value={selectedInstrument?.modelNo || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Serial No."
                                    value={selectedInstrument?.serialNo || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Range"
                                    value={selectedInstrument?.range || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="L.C"
                                    value={[
                                        selectedInstrument?.leastCount,
                                        selectedInstrument?.unit
                                    ].filter(Boolean).join(" ")}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Quantity"
                                    value={selectedInstrument?.quantity ?? ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Location"
                                    value={selectedInstrument?.location || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Sub Location"
                                    value={selectedInstrument?.subLocation || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="SAP Asset Code"
                                    value={selectedInstrument?.repetition || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Process Range"
                                    value={selectedInstrument?.processRange || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Process Tolerance"
                                    value={selectedInstrument?.processTolerance || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Acceptance Criteria"
                                    value={selectedInstrument?.acceptanceCriteria || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Calibration Frequency (Months)"
                                    value={selectedInstrument?.calibrationFrequency || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                                <Input
                                    label="Reference IS / ASTM Standard"
                                    value={selectedInstrument?.referenceStandard || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                              
                                <Input
                                    label="Remarks / Part No."
                                    value={selectedInstrument?.remarks || ""}
                                    disabled
                                    className="bg-slate-100 text-slate-500"
                                />

                            </div>
                        </div>

                        {/* Completed Calibration Information */}
                        <div className="border-t border-slate-100 pt-5">
                            <h4 className="mb-3 text-sm font-semibold text-slate-700">
                                Update Calibration Information
                            </h4>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">

                                <Input
                                    label="Calibration Date"
                                    name="calibrationDate"
                                    type="date"
                                    value={formData.calibrationDate}
                                    onChange={handleChange}
                                    
                                />

                                <Input
                                    label="Calibration Due "
                                    name="nextDueDate"
                                    type="date"
                                    value={formData.nextDueDate}
                                    onChange={handleChange}
                                    disabled

                                />

                                <Input
                                    label="Calibration Agency / Lab"
                                    name="calibrationAgency"
                                    value={formData.calibrationAgency}
                                    onChange={handleChange}
                                    placeholder="e.g. NABL Accredited Calibration Lab"
                                    required
                                />

                                <Input
                                    label="Certificate Number"
                                    name="certificateNo"
                                    value={formData.certificateNo}
                                    onChange={handleChange}
                                    placeholder="Enter certificate number (e.g. CAL/2026/001)"
                                    required
                                />

                                <Input
                                    label="Calibration Cost (₹)"
                                    name="calibrationCost"
                                    type="number"
                                    value={formData.calibrationCost}
                                    onChange={handleChange}
                                    placeholder="Enter amount in ₹"
                                    required
                                />

                               

                                <Input
                                    label="Remarks"
                                    name="remarks"
                                    value={formData.remarks}
                                    onChange={handleChange}
                                    placeholder="Enter additional calibration remarks"
                                />

                                {/* Certificate Upload */}

                                <div className="space-y-2">
                                    <label className="block text-sm font-medium text-slate-700">
                                        Calibration Certificate (PDF)
                                        {!selectedCalibrationPlan?.certificatePath && (
                                            <span className="ml-1 text-red-500">*</span>
                                        )}
                                    </label>

                                    {selectedCalibrationPlan?.certificatePath && (
                                        <a
                                            href={`${appConfig.API_BASE_URL.replace(/\/api\/?$/, "")}${selectedCalibrationPlan.certificatePath}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-800"
                                        >
                                            <ClipboardCheck size={17} />
                                            View Existing Certificate PDF
                                        </a>
                                    )}

                                    <label className="flex min-h-[42px] cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 px-3 py-2 text-sm text-slate-600 hover:border-blue-500 hover:bg-blue-50">
                                        <Upload size={17} className="text-blue-600" />

                                        <span className="truncate">
                                            {formData.certificateFile?.name ||
                                                (selectedCalibrationPlan?.certificatePath
                                                    ? "Upload New PDF (Optional)"
                                                    : "Upload PDF Certificate")}
                                        </span>

                                        <input
                                            type="file"
                                            accept=".pdf,application/pdf"
                                            onChange={handleFileChange}
                                            className="hidden"
                                        />
                                    </label>

                                    <p className="text-xs text-slate-400">
                                        {selectedCalibrationPlan?.certificatePath
                                            ? "Existing certificate will be retained if you do not upload a new PDF."
                                            : "PDF certificate is required for a new calibration record."}
                                    </p>
                                </div>

                            </div>
                        </div>


                       

                        {/* Form Actions */}
                        <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleClose}
                            >
                                Cancel
                            </Button>

                            <Button type="submit" disabled={saving}>
                                <Save size={17} />
                                {saving
                                    ? "Saving..."
                                    : selectedCalibrationPlan
                                        ? "Update Calibration"
                                        : "Save Calibration"}
                            </Button>
                        </div>
                    </form>
                </div>
            )}

            {/* Registered Instruments */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 lg:flex-row lg:items-center">

                    <div>
                        <h3 className="font-bold text-slate-800">
                            Update Instruments
                        </h3>

                    </div>
                    <div className="flex gap-2">
                        <Button
                            size="sm"
                            variant={calibrationFilter === "Updated" ? "primary" : "outline"}
                            onClick={() => setCalibrationFilter("Updated")}
                        >
                            Updated ({instrumentRows.filter(x => x.isUpdated).length})
                        </Button>

                        <Button
                            size="sm"
                            variant={calibrationFilter === "Not Updated" ? "primary" : "outline"}
                            onClick={() => setCalibrationFilter("Not Updated")}
                        >
                            Not Updated ({instrumentRows.filter(x => !x.isUpdated).length})
                        </Button>
                    </div>
                    <div className="flex flex-col gap-3 sm:flex-row">
                        <div className="relative sm:w-64">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                            />

                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search instrument..."
                                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            />
                        </div>

                        <select
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                        >
                            <option value="All">All Status</option>
                            <option value="Due">Due</option>
                            <option value="Overdue">Overdue</option>
                            <option value="Calibrated">Calibrated</option>
                            <option value="Rejected">Rejected</option>
                        </select>
                    </div>
                </div>

                <div className="max-h-[500px] overflow-auto">
                    <table className="w-full min-w-[1000px] text-left text-sm">

                        <thead className="sticky top-0 z-10 bg-slate-50 text-xs uppercase text-slate-500">
                            <tr>
                                <th className="px-4 py-3">Sr. No.</th>
                                <th className="px-4 py-3">Instrument Code</th>
                                <th className="px-4 py-3">Description</th>
                                <th className="px-4 py-3">Location</th>
                                <th className="px-4 py-3"> Calibration Date</th>
                                <th className="px-4 py-3"> Calibration Due </th>
                                <th className="px-4 py-3">Frequency</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3 text-center">Action</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {!plantCode ? (
                                <tr>
                                    <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                                        Please select a plant to view instruments.
                                    </td>
                                </tr>
                            ) : loading ? (
                                <tr>
                                    <td colSpan={9} className="px-4 py-12 text-center">
                                        <Loader message="Loading instruments..." />
                                    </td>
                                </tr>
                            ) : filteredInstruments.length > 0 ? (
                                filteredInstruments.map((item) => {
                                    const status = getInstrumentStatus(item);

                                    return (
                                        <tr
                                            key={`${item.plantCode}-${item.srNo}`}
                                            className="hover:bg-slate-50"
                                        >
                                            <td className="px-4 py-3">
                                                {item.srNo || "-"}
                                            </td>

                                            <td className="px-4 py-3 font-semibold text-blue-700">
                                                {item.idCode || "-"}
                                            </td>

                                            <td className="px-4 py-3 font-medium text-slate-800">
                                                {item.description || "-"}
                                            </td>

                                            <td className="px-4 py-3">
                                                {item.location || "-"}
                                            </td>

                                            <td className="px-4 py-3">
                                                {formatDate(item.latestCalibrationDate)}
                                            </td>

                                            <td className="px-4 py-3">
                                                {formatDate(item.latestDueDate)}
                                            </td>
                                            <td className="px-4 py-3">
                                                {item.calibrationFrequency || "-"}
                                            </td>

                                            <td className="px-4 py-3">
                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-xs font-semibold ${getStatusStyle(status)}`}
                                                >
                                                    {status}
                                                </span>
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="flex justify-center">
                                                    <Button
                                                        size="sm"
                                                        onClick={() => openForm(item)}
                                                    >
                                                        <Plus size={15} />
                                                        {item.isUpdated ? "Update" : "Add Calibration"}
                                                    </Button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan={9} className="px-4 py-12 text-center text-slate-500">
                                        No instruments found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default CalibrationPlanning;
