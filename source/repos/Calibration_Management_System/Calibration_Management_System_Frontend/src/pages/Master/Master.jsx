
import { useMemo } from "react";

import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Settings2,
    MapPin,
    Ruler,
    Layers,
} from "lucide-react";

import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Select from "../../components/common/Select";
import Loader from "../../components/common/Loader";

import useMasterManagement from "../../hooks/useMasterManagement";

const masterOptions = [
    { label: "Instrument Type", value: "Instrument Type" },
    { label: "Department", value: "Department" },
    { label: "Location", value: "Location" },
];

const MasterManagement = () => {

    const user = JSON.parse(
        sessionStorage.getItem("calibrationUser") || "{}"
    );

    const isSuperAdmin = user.isSuperAdmin === true;

    const {
        activeRecords = [],
        inactiveRecords = [],
        displayedRecords = [],

        departments,
        selectedDepartment,

        loading,
        saving,
        error,
        success,
        setError,

        selectedMaster,
        handleCategoryChange,

        activeStatusTab,
        handleStatusTabChange,

        handleDepartmentChange,

        search,
        setSearch,

        showForm,
        setShowForm,
        editingItem,
        showDelete,
        setShowDelete,

        formData,
        setFormData,

        openAddForm,
        openEditForm,
        openDeleteConfirm,
        saveMaster,
        confirmDelete,
        confirmActivate,
    } = useMasterManagement(isSuperAdmin);

    // GET RECORD NAME
    const getRecordName = (item) => {
        if (typeof item === "string") return item;

        if (selectedMaster === "Instrument Type") {
            return item.instrumentType ?? item.InstrumentType ?? "";
        }

        if (selectedMaster === "Department") {
            return item.department ?? item.Department ?? "";
        }

        return item.location ?? item.Location ?? "";
    };

    // FILTER RECORDS
    const filteredRecords = useMemo(() => {
        const searchText = search.toLowerCase();

        return displayedRecords.filter((item) => {
            const name =
                typeof item === "string"
                    ? item
                    : selectedMaster === "Instrument Type"
                        ? item.instrumentType ?? item.InstrumentType
                        : selectedMaster === "Department"
                            ? item.department ?? item.Department
                            : item.location ?? item.Location;

            const description =
                typeof item === "string"
                    ? ""
                    : item.description ?? item.Description ?? "";

            const department =
                typeof item === "string"
                    ? selectedMaster === "Location"
                        ? selectedDepartment
                        : ""
                    : item.department ?? item.Department ?? "";

            return (
                (name || "").toLowerCase().includes(searchText) ||
                description.toLowerCase().includes(searchText) ||
                department.toLowerCase().includes(searchText)
            );
        });
    }, [
        displayedRecords,
        search,
        selectedMaster,
        selectedDepartment,
    ]);

    // CATEGORY ICON
    const getMasterIcon = (master) => {
        if (master === "Instrument Type") return <Ruler size={17} />;
        if (master === "Department") return <MapPin size={17} />;
        return <Layers size={17} />;
    };

    // STABLE KEY
    const getRecordKey = (item, index) => {
        if (typeof item === "string") {
            return `${selectedMaster}-${item}-${index}`;
        }

        return `${selectedMaster}-${item.id ?? item.Id ?? item.instrumentType ?? item.InstrumentType ?? index}`;
    };

    // TABLE COLUMN COUNT
    const columnCount =
        selectedMaster === "Instrument Type" ? 5 : 4;

    return (
        <div className="space-y-6">

            {/* ALERTS */}
            {error && (
                <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <span>{error}</span>

                    <button
                        type="button"
                        onClick={() => setError("")}
                        className="text-red-500"
                        title="Dismiss"
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {success && (
                <div className="rounded-lg border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-700">
                    {success}
                </div>
            )}

            {/* MASTER CONTENT */}
            <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">

                {/* CATEGORY SELECTOR */}
                <div className="p-5 border-b border-slate-200">

                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">

                        {/* LEFT SIDE */}
                        <div>
                            <div className="flex items-center gap-2 mb-4">
                                <Settings2 size={18} className="text-slate-600" />

                                <h2 className="font-semibold text-slate-800">
                                    Select Master Category
                                </h2>
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {masterOptions.map((master) => (
                                    <button
                                        key={master.value}
                                        type="button"
                                        onClick={() => handleCategoryChange(master.value)}
                                        className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium border transition ${selectedMaster === master.value
                                                ? "bg-blue-600 text-white border-blue-600"
                                                : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
                                            }`}
                                    >
                                        {getMasterIcon(master.value)}
                                        {master.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* RIGHT SIDE */}
                        <div className="sm:self-end">
                            <Button onClick={openAddForm}>
                                <Plus size={17} className="mr-2" />
                                Add New
                            </Button>
                        </div>

                    </div>
                </div>

                {/* ACTIVE / INACTIVE TABS */}
                {selectedMaster === "Instrument Type" && (
                    <div className="px-5 pt-4 flex gap-2 border-b border-slate-200">

                        <button
                            type="button"
                            onClick={() => handleStatusTabChange("Active")}
                            className={`px-4 py-2 text-sm font-medium border-b-2 ${activeStatusTab === "Active"
                                    ? "border-blue-600 text-blue-600"
                                    : "border-transparent text-slate-500"
                                }`}
                        >
                            Active ({activeRecords.length})
                        </button>

                        <button
                            type="button"
                            onClick={() => handleStatusTabChange("Inactive")}
                            className={`px-4 py-2 text-sm font-medium border-b-2 ${activeStatusTab === "Inactive"
                                    ? "border-blue-600 text-blue-600"
                                    : "border-transparent text-slate-500"
                                }`}
                        >
                            Inactive ({inactiveRecords.length})
                        </button>

                    </div>
                )}

                {/* TABLE TOOLBAR */}
                <div className="p-5 flex flex-col md:flex-row md:items-center md:justify-between gap-4">

                    {/* SEARCH */}
                    <div className="relative">
                        <Search
                            size={17}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search records..."
                            className="w-full sm:w-60 pl-9 pr-3 py-2 border border-slate-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-500"
                        />
                    </div>
                </div>

                {/* TABLE */}
                <div className="max-h-[580px] overflow-auto">
                    <table className="w-full min-w-[750px] text-left text-sm">

                        <thead className="sticky top-0 z-10 bg-slate-50 border-y border-slate-200">
                            <tr>
                                <th className="px-5 py-3 font-semibold text-slate-600">
                                    Sr. No.
                                </th>

                                <th className="px-5 py-3 font-semibold text-slate-600">
                                    {selectedMaster}
                                </th>

                                {selectedMaster === "Instrument Type" && (
                                    <>
                                        <th className="px-5 py-3 font-semibold text-slate-600">
                                            Description
                                        </th>

                                        <th className="px-5 py-3 font-semibold text-slate-600">
                                            Status
                                        </th>
                                    </>
                                )}

                                {selectedMaster === "Location" && (
                                    <th className="px-5 py-3 font-semibold text-slate-600">
                                        Department
                                    </th>
                                )}

                                <th className="px-5 py-3 text-center font-semibold text-slate-600">
                                    Actions
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">

                            {loading ? (
                                <tr>
                                    <td
                                        colSpan={columnCount}
                                        className="px-5 py-12 text-center"
                                    >
                                        <Loader message="Loading master records..." />
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {filteredRecords.map((item, index) => {
                                        const isActive =
                                            item.isActive ?? item.IsActive;

                                        return (
                                            <tr
                                                key={getRecordKey(item, index)}
                                                className="hover:bg-slate-50"
                                            >
                                                <td className="px-5 py-4 text-slate-500">
                                                    {index + 1}
                                                </td>

                                                <td className="px-5 py-4 font-medium text-slate-800">
                                                    {getRecordName(item)}
                                                </td>

                                                {selectedMaster === "Instrument Type" && (
                                                    <>
                                                        <td className="px-5 py-4 text-slate-600">
                                                            {item.description ?? item.Description ?? "-"}
                                                        </td>

                                                        <td className="px-5 py-4">
                                                            <span
                                                                className={`inline-flex px-3 py-1 rounded-full text-xs font-medium ${isActive
                                                                        ? "bg-green-100 text-green-700"
                                                                        : "bg-red-100 text-red-700"
                                                                    }`}
                                                            >
                                                                {isActive ? "Active" : "Inactive"}
                                                            </span>
                                                        </td>
                                                    </>
                                                )}

                                                {selectedMaster === "Location" && (
                                                    <td className="px-5 py-4 text-slate-600">
                                                        {item.department ?? item.Department ?? "-"}
                                                    </td>
                                                )}

                                                {/* ACTIONS */}
                                                <td className="px-5 py-4">
                                                    <div className="flex justify-center items-center gap-2">

                                                        {/* EDIT - EVERYONE */}
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditForm(item)}
                                                            title="Edit"
                                                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                                                        >
                                                            <Pencil size={16} />
                                                        </button>

                                                        {/* DELETE / ACTIVATE / DEACTIVATE - SUPERADMIN ONLY */}
                                                        {isSuperAdmin && (
                                                            <>
                                                                {selectedMaster === "Instrument Type" ? (
                                                                    isActive ? (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => openDeleteConfirm(item)}
                                                                            title="Deactivate"
                                                                            className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                                                        >
                                                                            <Trash2 size={16} />
                                                                        </button>
                                                                    ) : (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => confirmActivate(item)}
                                                                            title="Activate"
                                                                            className="px-3 py-2 rounded-lg text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100"
                                                                        >
                                                                            Activate
                                                                        </button>
                                                                    )
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openDeleteConfirm(item)}
                                                                        title="Delete"
                                                                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                                                                    >
                                                                        <Trash2 size={16} />
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}

                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}

                                    {filteredRecords.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={columnCount}
                                                className="px-5 py-12 text-center text-slate-400"
                                            >
                                                {selectedMaster === "Location" &&
                                                    !selectedDepartment
                                                    ? "Please select a Department"
                                                    : "No records found"}
                                            </td>
                                        </tr>
                                    )}
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="px-5 py-3 border-t border-slate-200 text-xs text-slate-500">
                    Showing {filteredRecords.length} records
                </div>
            </div>

            {/* ADD / EDIT MODAL */}
            {showForm && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-lg">

                        <div className="flex justify-between items-center px-6 py-4 border-b border-slate-200">
                            <div>
                                <h2 className="text-lg font-semibold text-slate-800">
                                    {editingItem ? "Edit" : "Add"} {selectedMaster}
                                </h2>

                                <p className="text-xs text-slate-500 mt-1">
                                    Enter {selectedMaster.toLowerCase()} details
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="text-slate-400 hover:text-slate-700"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={saveMaster} className="p-6 space-y-4">

                            {selectedMaster === "Location" && (
                                <Select
                                    label="Department"
                                    name="department"
                                    value={formData.department}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            department: e.target.value,
                                        }))
                                    }
                                    options={departments.map((department) => ({
                                        label: department,
                                        value: department,
                                    }))}
                                    placeholder="Select Department"
                                    required
                                />
                            )}

                            <Input
                                label={selectedMaster}
                                name="name"
                                value={formData.name}
                                onChange={(e) =>
                                    setFormData((prev) => ({
                                        ...prev,
                                        name: e.target.value,
                                    }))
                                }
                                placeholder={`Enter ${selectedMaster.toLowerCase()}`}
                                required
                            />

                            {selectedMaster === "Instrument Type" && (
                                <Input
                                    label="Description"
                                    name="description"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData((prev) => ({
                                            ...prev,
                                            description: e.target.value,
                                        }))
                                    }
                                    placeholder="Enter instrument type description"
                                />
                            )}

                            {error && (
                                <p className="text-sm text-red-600">
                                    {error}
                                </p>
                            )}

                            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200">
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => setShowForm(false)}
                                >
                                    Cancel
                                </Button>

                                <Button type="submit" disabled={saving}>
                                    {saving
                                        ? "Saving..."
                                        : editingItem
                                            ? "Update"
                                            : "Save"}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* DEACTIVATE CONFIRMATION */}
            {showDelete && (
                <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-sm p-6">

                        <div className="w-11 h-11 rounded-full bg-red-50 flex items-center justify-center mb-4">
                            <Trash2 className="text-red-600" size={20} />
                        </div>

                        <h2 className="text-lg font-semibold text-slate-800">
                            {selectedMaster === "Instrument Type"
                                ? "Deactivate Instrument Type?"
                                : "Delete Master Record?"}
                        </h2>

                        <p className="text-sm text-slate-500 mt-2">
                            Are you sure you want to{" "}
                            {selectedMaster === "Instrument Type"
                                ? "deactivate"
                                : "delete"}{" "}
                            "{getRecordName(showDelete)}"?
                        </p>

                        <div className="flex justify-end gap-3 mt-6">
                            <Button
                                variant="outline"
                                onClick={() => setShowDelete(null)}
                            >
                                Cancel
                            </Button>

                            <Button
                                variant="danger"
                                onClick={confirmDelete}
                            >
                                {selectedMaster === "Instrument Type"
                                    ? "Deactivate"
                                    : "Delete"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default MasterManagement;
