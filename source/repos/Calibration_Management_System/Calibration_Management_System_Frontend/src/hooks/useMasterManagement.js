
import { useCallback, useEffect, useState } from "react";

import {
    getInstrumentTypes,
    getGaugeTypes,
    getAllMasters,
    getDepartments,
    getLocationsByDepartment,
    addMaster,
    updateMaster,
    deleteMaster,
    activateMaster,
    getDepartmentsWithIds,
    getLocationsWithIds,
} from "../services/masterApi";

const emptyForm = {
    name: "",
    department: "",
    description: "",
};

const normalize = (value) =>
    String(value ?? "").trim().toLowerCase();

const useMasterManagement = (isSuperAdmin = false) => {

    const [currentRecords, setCurrentRecords] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [selectedDepartment, setSelectedDepartment] = useState("");

    const [selectedMaster, setSelectedMaster] = useState("Instrument Type");
    const [activeStatusTab, setActiveStatusTab] = useState("Active");

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [search, setSearch] = useState("");

    const [showForm, setShowForm] = useState(false);
    const [editingItem, setEditingItem] = useState(null);
    const [showDelete, setShowDelete] = useState(null);

    const [formData, setFormData] = useState(emptyForm);

    // ONLY SUPERADMIN CAN DELETE / ACTIVATE / DEACTIVATE
    const checkSuperAdmin = () => {
        if (!isSuperAdmin) {
            setError(
                "Only SuperAdmin can delete, activate or deactivate master records."
            );
            return false;
        }

        return true;
    };

    // RESPONSE NORMALIZATION
    const getResponseList = (response) => {
        const body = response?.data ?? response?.Data ?? response;
        const data = body?.data ?? body?.Data ?? body;

        return Array.isArray(data) ? data : [];
    };

    // GET LOCATION NAME
    const getLocationName = (item) => {
        if (typeof item === "string") return item;

        return (
            item?.location ??
            item?.Location ??
            item?.subLocation ??
            item?.SubLocation ??
            ""
        );
    };

    // FETCH ALL INSTRUMENT TYPES
    const fetchInstrumentTypes = useCallback(async () => {
        const response = await getInstrumentTypes();
        const records = getResponseList(response);

        setCurrentRecords(records);
        return records;
    }, []);

    // FETCH DEPARTMENTS
    const fetchDepartments = useCallback(async () => {
        const response = await getDepartments();
        const departmentList = getResponseList(response);

        setDepartments(departmentList);
        return departmentList;
    }, []);

    // FETCH LOCATIONS WITH PARENT DEPARTMENT
    const fetchLocationsWithDepartments = useCallback(async () => {
        try {
            setLoading(true);
            setError("");

            const departmentList = await fetchDepartments();

            const locationPromises = departmentList.map(async (department) => {
                const response = await getLocationsByDepartment(department);
                const locationList = getResponseList(response);

                return locationList
                    .map((location) => ({
                        location: getLocationName(location),
                        department,
                    }))
                    .filter((item) => item.location);
            });

            const results = await Promise.all(locationPromises);
            setCurrentRecords(results.flat());
        } catch (err) {
            console.error("Fetch Locations Error:", err);
            setCurrentRecords([]);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to fetch Locations."
            );
        } finally {
            setLoading(false);
        }
    }, [fetchDepartments]);

    // FETCH RECORDS BASED ON CATEGORY
    const fetchMasters = useCallback(async (category, department = "") => {
        try {
            setLoading(true);
            setError("");

            if (category === "Instrument Type") {
                await fetchInstrumentTypes();
                return;
            }

            if (category === "Department") {
                const data = await fetchDepartments();
                setCurrentRecords(data);
                return;
            }

            if (category === "Location") {
                if (!department) {
                    setCurrentRecords([]);
                    return;
                }

                const response = await getLocationsByDepartment(department);
                const locationList = getResponseList(response);

                const data = locationList
                    .map((item) => ({
                        department,
                        location: getLocationName(item),
                    }))
                    .filter((item) => item.location);

                setCurrentRecords(data);
            }
        } catch (err) {
            console.error("Master Fetch Error:", err);
            setCurrentRecords([]);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to fetch master records."
            );
        } finally {
            setLoading(false);
        }
    }, [fetchDepartments, fetchInstrumentTypes]);

    // INITIAL LOAD
    useEffect(() => {
        fetchMasters("Instrument Type");
    }, [fetchMasters]);

    // CATEGORY TAB CHANGE
    const handleCategoryChange = async (category) => {
        setSelectedMaster(category);
        setActiveStatusTab("Active");
        setSearch("");
        setError("");
        setSuccess("");
        setCurrentRecords([]);
        setSelectedDepartment("");

        if (category === "Location") {
            await fetchLocationsWithDepartments();
            return;
        }

        await fetchMasters(category);
    };

    // ACTIVE / INACTIVE TAB CHANGE
    const handleStatusTabChange = (status) => {
        setActiveStatusTab(status);
        setSearch("");
    };

    // DEPARTMENT DROPDOWN CHANGE
    const handleDepartmentChange = async (department) => {
        setSelectedDepartment(department);
        setSearch("");
        setCurrentRecords([]);
        setError("");

        if (!department) return;

        await fetchMasters("Location", department);
    };

    // FIND DATABASE RECORD
    // FIND DATABASE RECORD
    const findDatabaseRecord = async (item) => {

        if (selectedMaster === "Instrument Type") {
            const response = await getInstrumentTypes();
            const records = getResponseList(response);

            const name = typeof item === "string"
                ? item
                : item.instrumentType ?? item.InstrumentType;

            return records.find(
                (record) =>
                    normalize(record.instrumentType ?? record.InstrumentType) ===
                    normalize(name)
            );
        }

        if (selectedMaster === "Department") {
            const response = await getDepartmentsWithIds();
            const records = getResponseList(response);

            const name = typeof item === "string"
                ? item
                : item.department ?? item.Department;

            return records.find(
                (record) =>
                    normalize(record.department ?? record.Department) ===
                    normalize(name)
            );
        }

        if (selectedMaster === "Location") {
            const response = await getLocationsWithIds(
                typeof item === "string"
                    ? selectedDepartment
                    : item.department ?? item.Department
            );

            const records = getResponseList(response);

            const locationName = typeof item === "string"
                ? item
                : item.location ?? item.Location;

            const departmentName = typeof item === "string"
                ? selectedDepartment
                : item.department ?? item.Department;

            return records.find(
                (record) =>
                    normalize(record.location ?? record.Location) ===
                    normalize(locationName) &&
                    normalize(record.department ?? record.Department) ===
                    normalize(departmentName)
            );
        }

        return null;
    };

    // OPEN ADD FORM - EVERYONE
    const openAddForm = () => {
        setEditingItem(null);
        setFormData({ ...emptyForm });
        setError("");
        setSuccess("");
        setShowForm(true);
    };

    // OPEN EDIT FORM - EVERYONE
    const openEditForm = async (item) => {
        try {
            setError("");

            const record = await findDatabaseRecord(item);

            if (!record?.id && !record?.Id) {
                setError(
                    selectedMaster === "Instrument Type"
                        ? "Instrument Type ID not found."
                        : "This API does not return a database ID. A separate ID-returning API is required."
                );
                return;
            }

            const recordId = record.id ?? record.Id;

            setEditingItem({
                ...record,
                id: recordId,
            });

            setFormData({
                name:
                    selectedMaster === "Instrument Type"
                        ? record.instrumentType ?? record.InstrumentType ?? ""
                        : selectedMaster === "Department"
                            ? record.department ?? record.Department ?? ""
                            : record.location ?? record.Location ?? "",

                department: record.department ?? record.Department ?? "",
                description: record.description ?? record.Description ?? "",
            });

            setShowForm(true);
        } catch (err) {
            console.error("Find Master Record Error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to load record details."
            );
        }
    };

    // OPEN DELETE / DEACTIVATE CONFIRMATION - SUPERADMIN ONLY
    const openDeleteConfirm = async (item) => {
        if (!checkSuperAdmin()) return;

        try {
            setError("");

            const record = await findDatabaseRecord(item);

            if (!record?.id && !record?.Id) {
                setError(
                    selectedMaster === "Instrument Type"
                        ? "Instrument Type ID not found."
                        : "This API does not return a database ID. A separate ID-returning API is required."
                );
                return;
            }

            setShowDelete({
                ...record,
                id: record.id ?? record.Id,
            });
        } catch (err) {
            console.error("Find Record Error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to find record."
            );
        }
    };

    // SAVE MASTER - EVERYONE
    const saveMaster = async (e) => {
        e.preventDefault();

        if (!formData.name.trim()) {
            setError(`Please enter ${selectedMaster}.`);
            return;
        }

        if (
            selectedMaster === "Location" &&
            !formData.department.trim()
        ) {
            setError("Please select a Department.");
            return;
        }

        const payload = {
            instrumentType: null,
            department: null,
            location: null,
            description: null,
        };

        if (selectedMaster === "Instrument Type") {
            payload.instrumentType = formData.name.trim();
            payload.description = formData.description.trim() || null;
        } else if (selectedMaster === "Department") {
            payload.department = formData.name.trim();
        } else if (selectedMaster === "Location") {
            payload.department = formData.department.trim();
            payload.location = formData.name.trim();
        }

        try {
            setSaving(true);
            setError("");
            setSuccess("");

            if (editingItem) {
                await updateMaster(editingItem.id, payload);
                setSuccess("Master record updated successfully.");
            } else {
                await addMaster(payload);
                setSuccess("Master record added successfully.");
            }

            setShowForm(false);
            setEditingItem(null);
            setFormData({ ...emptyForm });

            if (selectedMaster === "Location") {
                await fetchLocationsWithDepartments();
            } else {
                await fetchMasters(selectedMaster);
            }
        } catch (err) {
            console.error("Save Master Error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to save master record."
            );
        } finally {
            setSaving(false);
        }
    };

    // DELETE / DEACTIVATE INSTRUMENT TYPE - SUPERADMIN ONLY
    const confirmDelete = async () => {
        if (!checkSuperAdmin()) return;
        if (!showDelete?.id) return;

        try {
            setError("");
            setSuccess("");

            await deleteMaster(showDelete.id);

            setShowDelete(null);
            setSuccess("Instrument Type deactivated successfully.");

            await fetchMasters("Instrument Type");
        } catch (err) {
            console.error("Deactivate Instrument Type Error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to deactivate Instrument Type."
            );
        }
    };

    // ACTIVATE INSTRUMENT TYPE - SUPERADMIN ONLY
    const confirmActivate = async (item) => {
        if (!checkSuperAdmin()) return;

        const record = await findDatabaseRecord(item);
        const id = record?.id ?? record?.Id;

        if (!id) {
            setError("Instrument Type ID not found.");
            return;
        }

        try {
            setError("");
            setSuccess("");

            await activateMaster(id);

            setSuccess("Instrument Type activated successfully.");
            await fetchMasters("Instrument Type");
        } catch (err) {
            console.error("Activate Instrument Type Error:", err);

            setError(
                err.response?.data?.message ||
                err.response?.data?.Message ||
                "Unable to activate Instrument Type."
            );
        }
    };

    // RECORDS FOR ACTIVE / INACTIVE TABS
    const activeRecords = currentRecords.filter(
        (item) => item.isActive ?? item.IsActive
    );

    const inactiveRecords = currentRecords.filter(
        (item) => !(item.isActive ?? item.IsActive)
    );

    const displayedRecords =
        selectedMaster === "Instrument Type"
            ? activeStatusTab === "Active"
                ? activeRecords
                : inactiveRecords
            : currentRecords;

    return {
        getInstrumentTypes,
        getAllMasters,
        isSuperAdmin,
        currentRecords,
        activeRecords,
        inactiveRecords,
        displayedRecords,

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
    };
};

export default useMasterManagement;
