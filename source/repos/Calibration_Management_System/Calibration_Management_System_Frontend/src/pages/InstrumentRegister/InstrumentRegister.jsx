
import {
    Search,
    RotateCcw,
    Save,
    X,
    Pencil,
    Trash2,
    ClipboardList
} from "lucide-react";
import Select from "react-select";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import PlantPageHeader from "../../components/common/PlantPageHeader";
import useInstrumentRegister from "../../hooks/useInstrumentRegister";

const InstrumentRegister = () => {
    const getIsSuperAdmin = () => {
        try {
            const user = JSON.parse(
                sessionStorage.getItem("calibrationUser") || "{}"
            );

            return user.isSuperAdmin === true;
        } catch {
            return false;
        }
    };

    const isSuperAdmin = getIsSuperAdmin();

    const {
        plantCode,
        formData,
        editingInstrument,
        showForm,
        search,
        loading,
        saving,
        error,
        filteredInstruments,
        tableColumns,
        columnsLoading,
        setSearch,
        handlePlantChange,
        handleChange,
        handleAdd,
        handleSubmit,
        handleEdit,
        handleDelete,
        handleReset,
        handleClose,
        plantOptions,
        plantsLoading,
        gaugeTypes,
        departments,
        locations,
        masterLoading,
        locationLoading,
        masterError,
        idCodeLoading,
    } = useInstrumentRegister(isSuperAdmin);
    const safeGaugeTypes = Array.isArray(gaugeTypes) ? gaugeTypes : [];
    const safeDepartments = Array.isArray(departments) ? departments : [];
    const safeLocations = Array.isArray(locations) ? locations : [];
    const safeTableColumns = Array.isArray(tableColumns) ? tableColumns : [];
    const safeFilteredInstruments = Array.isArray(filteredInstruments)
        ? filteredInstruments
        : [];
    // Dynamic date formatting - automatically handles month and year
    const formatDate = (value) => {
        if (!value) return "-";

        const datePart = String(value).split("T")[0];

        const date = new Date(`${datePart}T00:00:00Z`);

        if (Number.isNaN(date.getTime())) return "-";

        return new Intl.DateTimeFormat(undefined, {
            day: "2-digit",
            month: "short",
            year: "numeric",
            timeZone: "UTC"
        }).format(date);
    };
    
    // Reusable input
    const renderInput = (
        label,
        name,
        placeholder = "Enter value",
        required = false,
        type = "text",
        disabled = false
    ) => (
        <Input
            label={label}
            name={name}
            type={type}
            value={formData[name] ?? ""}
            onChange={handleChange}
            placeholder={placeholder}
            required={required}
            disabled={disabled}
        />
    );

    // Prepare Gauge Type options
    const gaugeTypeOptions = safeGaugeTypes
        .map((item) => {
            const value =
                typeof item === "string"
                    ? item
                    : item.instrumentType ?? item.InstrumentType ?? item.name ?? "";

            return {
                value,
                label: value,
            };
        })
        .filter((item) => item.value);

    // While editing, include the existing type even if inactive
    if (
        editingInstrument?.gaugeType &&
        !gaugeTypeOptions.some(
            (item) => item.value === editingInstrument.gaugeType
        )
    ) {
        gaugeTypeOptions.push({
            value: editingInstrument.gaugeType,
            label: editingInstrument.gaugeType,
        });
    }

    return (
        <div className="space-y-6">

            {/* Page Header */}
            <PlantPageHeader
                plantCode={plantCode}
                onPlantChange={handlePlantChange}
                plantOptions={plantOptions}
                plantsLoading={plantsLoading}
                actionLabel="Register Instrument"
                onAction={handleAdd}
                actionDisabled={loading || saving}
            />

            {/* Loading */}
            {loading && (
                <div className="rounded-lg border border-blue-100 bg-blue-50 p-3 text-sm text-blue-700">
                    Loading instruments...
                </div>
            )}

            {/* Error */}
            {error && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Registration Form */}
            {showForm && (
                <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                    <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">

                        <div className="flex items-center gap-2">
                            <ClipboardList
                                size={20}
                                className="text-blue-600"
                            />

                            <h3 className="font-bold text-slate-800">
                                {editingInstrument !== null
                                    ? "Edit Instrument"
                                    : "Instrument Registration"}
                            </h3>
                        </div>

                        <button
                            type="button"
                            onClick={handleClose}
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                            <X size={19} />
                        </button>

                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="space-y-6 p-5"
                    >

                        {/* Section 1 */}
                        <section>

                            <h4 className="mb-4 border-b border-slate-100 pb-3 text-sm font-bold text-blue-700">
                                01. Basic Instrument Information
                            </h4>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                               
                                <div>
                                    <label className="mb-1 block text-xs font-semibold text-slate-600">
                                        ABBREVIATION TYPE
                                    </label>

                                    <Select
                                        options={gaugeTypeOptions}
                                        value={
                                            gaugeTypeOptions.find(
                                                (item) => item.value === formData.gaugeType
                                            ) || null
                                        }
                                        onChange={(selected) =>
                                            handleChange({
                                                target: {
                                                    name: "gaugeType",
                                                    value: selected?.value || "",
                                                },
                                            })
                                        }
                                        placeholder="Search Gauge Type..."
                                        isClearable={!editingInstrument}
                                        isSearchable
                                        isDisabled={editingInstrument !== null}
                                        required
                                    />
                                </div>
                                {renderInput(
                                    "ID CODE",
                                    "idCode",
                                    "Generated after saving",
                                    true,
                                    "text",
                                    true
                                )}
                                {renderInput(
                                    "DESCRIPTION",
                                    "description",
                                    "Enter description",
                                    true
                                )}
                                {renderInput(
                                    "MAKE / TYPE",
                                    "makeType",
                                    "Enter make or type"
                                )}

                                {renderInput(
                                    "MODEL NO",
                                    "modelNo",
                                    "Enter model or serial number"
                                )}
                                {renderInput(
                                    "SERIAL NO",
                                    "serialNo",
                                    "Enter model or serial number"
                                )}
                                {renderInput(
                                    "QTY",
                                    "quantity",
                                    "Enter quantity",
                                    false,
                                    "number",
                                    true
                                )}


                                <div>
                                 


                                    {/* Department Dropdown */}
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-600">
                                            DEPARTMENT
                                        </label>

                                        <Select
                                            options={safeDepartments.map((item) => {
                                                const value = typeof item === "string"
                                                    ? item
                                                    : item.name ?? item.department;

                                                return { value, label: value };
                                            })}
                                            value={
                                                safeDepartments
                                                    .map((item) => {
                                                        const value = typeof item === "string"
                                                            ? item
                                                            : item.name ?? item.department;

                                                        return { value, label: value };
                                                    })
                                                    .find((item) => item.value === formData.department) || null
                                            }
                                            onChange={(selected) =>
                                                handleChange({
                                                    target: {
                                                        name: "department",
                                                        value: selected?.value || ""
                                                    }
                                                })
                                            }
                                            placeholder="Search Department..."
                                            isClearable
                                            isSearchable
                                        />
                                    </div>

                                   

                                </div>

                                <div>
                                    

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-600">
                                            LOCATION
                                        </label>

                                        <Select
                                            options={safeLocations.map((item) => ({
                                                value: typeof item === "string" ? item : item.name ?? item.location,
                                                label: typeof item === "string" ? item : item.name ?? item.location
                                            }))}
                                            value={
                                                safeLocations
                                                    .map((item) => {
                                                        const value = typeof item === "string"
                                                            ? item
                                                            : item.name ?? item.location;

                                                        return { value, label: value };
                                                    })
                                                    .find((item) => item.value === formData.location) || null
                                            }
                                            onChange={(selected) =>
                                                handleChange({
                                                    target: {
                                                        name: "location",
                                                        value: selected?.value || ""
                                                    }
                                                })
                                            }
                                            placeholder="Search Location..."
                                            isClearable
                                            isSearchable
                                            isDisabled={!formData.department || locationLoading}
                                        />
                                    </div>
                                </div>

                             
                               
                                {renderInput(
                                    "SAP Asset Code",
                                    "repetition",
                                    "Enter repetition"
                                )}

                                

                            </div>
                        </section>

                        {/* Section 2 */}
                        <section className="border-t border-slate-100 pt-5">

                            <h4 className="mb-4 border-b border-slate-100 pb-3 text-sm font-bold text-blue-700">
                                02. Process Specifications
                            </h4>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">


                                {renderInput(
                                    "RANGE",
                                    "range",
                                    "Enter range"
                                )}

                                {renderInput(
                                    "L.C.",
                                    "leastCount",
                                    "Enter least count"
                                )}
                                {renderInput(
                                    "Unit",
                                    "unit",
                                    "Enter unit",
                                    Boolean(formData.leastCount?.trim())
                                )}
                                {renderInput(
                                    "PROCESS RANGE",
                                    "processRange",
                                    "Enter process range"
                                )}

                                {renderInput(
                                    "PROCESS TOL.",
                                    "processTolerance",
                                    "Enter process tolerance"
                                )}

                                {renderInput(
                                    "ACCEPT. CRITERIA",
                                    "acceptanceCriteria",
                                    "Enter acceptance criteria"
                                )}

                                {renderInput(
                                    "CALIBRATION FREQUENCY (MONTHS)",
                                    "calibrationFrequency",
                                    "Enter months",
                                    true,
                                    "number",
                                    
                                )}
                                {renderInput(
                                    "REF. IS / ASTM STD.",
                                    "referenceStandard",
                                    "Enter reference standard"
                                )}

                                {renderInput(
                                    "REMARKS / PART NO.",
                                    "remarks",
                                    "Enter remarks or part number"
                                )}
                                {renderInput(
                                    "OLD ID CODE",
                                    "oldIDCode",
                                    "Enter old ID code"
                                )}


                            </div>
                        </section>

                        

                        {/* Form Actions */}
                        <div className="flex flex-wrap justify-end gap-3 border-t border-slate-100 pt-5">

                            <Button
                                type="button"
                                variant="secondary"
                                onClick={handleReset}
                                disabled={saving}
                            >
                                <RotateCcw size={16} />
                                Reset
                            </Button>

                            <Button
                                type="submit"
                                disabled={saving}
                            >
                                <Save size={17} />

                                {saving
                                    ? "Saving..."
                                    : editingInstrument !== null
                                        ? "Update Instrument"
                                        : "Save Instrument"}
                            </Button>

                        </div>

                    </form>
                </div>
            )}

            {/* Registered Instruments */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

                <div className="flex flex-col justify-between gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center">

                    <div>
                        <h3 className="font-bold text-slate-800">
                            Registered Instruments
                        </h3>

                        
                    </div>

                    <div className="relative w-full sm:w-72">

                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search instruments..."
                            className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                        />

                    </div>
                </div>

                <div className="max-h-[650px] overflow-auto">
                    <table className="w-full min-w-[1000px] text-left text-sm">


                        {/* Dynamic Table Header */}
                        <thead className="sticky top-0 z-10 bg-slate-50 text-xs font-semibold uppercase text-slate-600">

                            <tr>

                                {safeTableColumns.map((column) => (
                                    <th
                                        key={column.key}
                                        className="whitespace-nowrap px-4 py-3"
                                    >
                                        {column.label}
                                    </th>
                                ))}

                                <th className="sticky right-0 bg-slate-50 px-4 py-3 text-center">
                                    ACTION
                                </th>

                            </tr>

                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {!plantCode ? (

                                <tr>
                                    <td
                                        colSpan={safeTableColumns.length + 1}
                                        className="px-4 py-12 text-center text-slate-500"
                                    >
                                        Please select a plant to view instruments.
                                    </td>
                                </tr>

                            ) : columnsLoading ? (

                                <tr>
                                    <td
                                            colSpan={safeTableColumns.length + 1}
                                        className="px-4 py-12 text-center text-blue-600"
                                    >
                                        Loading table columns...
                                    </td>
                                </tr>

                            ) : loading ? (

                                <tr>
                                    <td
                                                colSpan={safeTableColumns.length + 1}
                                        className="px-4 py-12 text-center text-blue-600"
                                    >
                                        Loading instruments...
                                    </td>
                                </tr>

                                    ) : safeTableColumns.length === 0 ? (

                                <tr>
                                    <td
                                        colSpan={1}
                                        className="px-4 py-12 text-center text-red-500"
                                    >
                                        No columns received from backend.
                                    </td>
                                </tr>

                            ) : filteredInstruments.length > 0 ? (

                                                safeFilteredInstruments.map((item) => (

                                    <tr
                                        key={`${item.plantCode}-${item.srNo}`}
                                        className="transition hover:bg-slate-50"
                                    >

                                        {/* Dynamic Table Rows */}
                                        {safeTableColumns.map((column) => {

                                            const value = item[column.key];

                                            const displayValue =
                                                value === null || value === undefined || value === ""
                                                    ? "-"
                                                    : column.dataType === "DateTime"
                                                        ? String(value).split("T")[0]
                                                        : String(value);

                                            return (
                                                <td
                                                    key={column.key}
                                                    className="whitespace-nowrap px-4 py-3 text-slate-600"
                                                >
                                                    {displayValue}
                                                </td>
                                            );
                                        })}

                                        {/* Actions */}
                                        <td className="sticky right-0 bg-white px-4 py-3">

                                            <div className="flex justify-center gap-2">

                                                <button
                                                    type="button"
                                                    title="Edit"
                                                    onClick={() => handleEdit(item)}
                                                    className="rounded-md p-2 text-blue-600 hover:bg-blue-50"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                                {isSuperAdmin && (
                                                                    <button
                                                                        type="button"
                                                                        title="Scrap Instrument"
                                                                        onClick={() => handleDelete(item.plantCode, item.srNo)}
                                                                        className="rounded-md p-2 text-red-600 hover:bg-red-50"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                )}

                                            </div>

                                        </td>

                                    </tr>

                                ))

                            ) : (

                                <tr>
                                    <td
                                                            colSpan={safeTableColumns.length + 1}
                                        className="px-4 py-12 text-center"
                                    >

                                        <ClipboardList
                                            size={35}
                                            className="mx-auto mb-2 text-slate-300"
                                        />

                                        <p className="font-semibold text-slate-600">
                                            No instruments found
                                        </p>

                                        <p className="mt-1 text-xs text-slate-400">
                                            Register your first instrument for this plant.
                                        </p>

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

export default InstrumentRegister;
