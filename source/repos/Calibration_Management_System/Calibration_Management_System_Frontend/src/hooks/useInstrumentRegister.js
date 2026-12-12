
import { useEffect, useState } from "react";

import {
    getInstruments,
    getInstrumentColumns,
    getNextIdCode,
    saveInstrument,
    updateInstrument,
    deleteInstrument
} from "../services/instrumentRegisterApi";

import { getPlants } from "../services/plantapi";

import {
    getGaugeTypes,
    getDepartments,
    getLocationsByDepartment
} from "../services/masterApi";


const initialForm = {
    srNo: "",
    gaugeType: "",
    description: "",
    makeType: "",
    modelNo: "",
    serialNo: "",
    range: "",
    leastCount: "",
    quantity: "1",
    department: "",
    location: "",
    idCode: "",
    processRange: "",
    processTolerance: "",
    acceptanceCriteria: "",
    calibrationFrequency: "",
    referenceStandard: "",
    remarks: "",
    oldIDCode: ""
};

// Extract array from API response
const getResponseList = (response) => {
    let data = response?.data ?? response?.Data ?? response;

    data = data?.data ?? data?.Data ?? data;

    return Array.isArray(data) ? data : [];
};


// Prepare API payload

const preparePayload = (formData, plantCode) => {
    const {
        srNo,
        gaugeType,
        ...data
    } = formData;

    return {
        ...data,
        InstrumentType: gaugeType,
        plantCode,
        quantity:
            formData.quantity === "" || formData.quantity === null
                ? null
                : Number(formData.quantity)
    };
};

const useInstrumentRegister = (isSuperAdmin = false) => {

    const [plantCode, setPlantCode] = useState("");
    const [instruments, setInstruments] = useState([]);

    const [formData, setFormData] = useState(initialForm);
    const [editingInstrument, setEditingInstrument] = useState(null);

    const [showForm, setShowForm] = useState(false);
    const [search, setSearch] = useState("");

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");

    const [tableColumns, setTableColumns] = useState([]);
    const [columnsLoading, setColumnsLoading] = useState(false);

    const [gaugeTypes, setGaugeTypes] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [locations, setLocations] = useState([]);

    const [masterLoading, setMasterLoading] = useState(false);
    const [locationLoading, setLocationLoading] = useState(false);
    const [masterError, setMasterError] = useState("");

    const [idCodeLoading, setIdCodeLoading] = useState(false);

    const [plantOptions, setPlantOptions] = useState([]);
    const [plantsLoading, setPlantsLoading] = useState(false);
    const [plantError, setPlantError] = useState("");


    // Get API error message
    const getErrorMessage = (err) => {
        return (
            err.response?.data?.message ||
            err.response?.data?.title ||
            err.message ||
            "Something went wrong."
        );
    };


    // Fetch next IdCode when Gauge Type changes
    useEffect(() => {

        let active = true;

        const fetchNextIdCode = async () => {

            // Do not generate a new IdCode while editing
            if (editingInstrument !== null) {
                return;
            }

            if (!showForm || !formData.gaugeType) {
                setFormData((prev) => ({
                    ...prev,
                    idCode: ""
                }));

                setIdCodeLoading(false);
                return;
            }

            try {
                setIdCodeLoading(true);

                const response = await getNextIdCode(
                    formData.gaugeType
                );

                if (active) {
                    setFormData((prev) => ({
                        ...prev,
                        idCode: response || ""
                    }));
                }

            } catch (err) {
                console.error("Error fetching next IdCode:", err);

                if (active) {
                    setFormData((prev) => ({
                        ...prev,
                        idCode: ""
                    }));
                }

            } finally {
                if (active) {
                    setIdCodeLoading(false);
                }
            }
        };

        fetchNextIdCode();

        return () => {
            active = false;
        };

    }, [formData.gaugeType, showForm, editingInstrument]);


    // Load dynamic table columns
    useEffect(() => {

        let active = true;

        const loadColumns = async () => {
            try {
                setColumnsLoading(true);

                const response = await getInstrumentColumns();

                const columns =
                    response?.data ??
                    response?.Data ??
                    response;

                if (active && Array.isArray(columns)) {
                    setTableColumns(columns);
                }

            } catch (err) {
                console.error("Instrument Columns API Error:", err);

                if (active) {
                    setTableColumns([]);
                }

            } finally {
                if (active) {
                    setColumnsLoading(false);
                }
            }
        };

        loadColumns();

        return () => {
            active = false;
        };

    }, []);


    // Load Gauge Types and Departments
    useEffect(() => {

        let active = true;

        const loadMasters = async () => {
            try {
                setMasterLoading(true);
                setMasterError("");

                const [gaugeResponse, departmentResponse] =
                    await Promise.all([
                        getGaugeTypes(),
                        getDepartments()
                    ]);

                if (active) {
                    setGaugeTypes(getResponseList(gaugeResponse));
                    setDepartments(getResponseList(departmentResponse));
                }

            } catch (err) {
                console.error("Master API Error:", err);

                if (active) {
                    setMasterError(
                        "Unable to load Gauge Types and Departments."
                    );
                }

            } finally {
                if (active) {
                    setMasterLoading(false);
                }
            }
        };

        loadMasters();

        return () => {
            active = false;
        };

    }, []);


    // Load Locations whenever Department changes
    useEffect(() => {

        let active = true;

        const loadLocations = async () => {

            if (!formData.department) {
                setLocations([]);
                setLocationLoading(false);
                return;
            }

            try {
                setLocationLoading(true);
                setMasterError("");

                const response = await getLocationsByDepartment(
                    formData.department
                );

                if (active) {
                    setLocations(getResponseList(response));
                }

            } catch (err) {
                console.error("Location API Error:", err);

                if (active) {
                    setLocations([]);
                    setMasterError("Unable to load Locations.");
                }

            } finally {
                if (active) {
                    setLocationLoading(false);
                }
            }
        };

        loadLocations();

        return () => {
            active = false;
        };

    }, [formData.department]);


    // Load Instruments whenever Plant changes
    useEffect(() => {

        let active = true;

        const loadInstruments = async () => {

            if (!plantCode) {
                setInstruments([]);
                setError("");
                return;
            }

            try {
                setLoading(true);
                setError("");

                const response = await getInstruments(plantCode);

                if (active) {
                    setInstruments(getResponseList(response));
                }

            } catch (err) {
                if (active) {
                    setInstruments([]);
                    setError(getErrorMessage(err));
                }

            } finally {
                if (active) {
                    setLoading(false);
                }
            }
        };

        loadInstruments();

        return () => {
            active = false;
        };

    }, [plantCode]);


    // Load Plants
    useEffect(() => {

        let active = true;

        const loadPlants = async () => {
            try {
                setPlantsLoading(true);
                setPlantError("");

                const response = await getPlants();

                const data = getResponseList(response);

                const options = data
                    .map((plant) => {
                        const code =
                            plant.plantCode ?? plant.PlantCode;

                        const name =
                            plant.plantName ?? plant.PlantName;

                        return {
                            value: String(code ?? ""),
                            label: name
                                ? `${code} - ${name}`
                                : String(code ?? "")
                        };
                    })
                    .filter((item) => item.value);

                if (active) {
                    setPlantOptions(options);
                }

            } catch (err) {
                console.error("Plant API Error:", err);

                if (active) {
                    setPlantError("Unable to load plants.");
                }

            } finally {
                if (active) {
                    setPlantsLoading(false);
                }
            }
        };

        loadPlants();

        return () => {
            active = false;
        };

    }, []);


    // Select Plant
    const handlePlantChange = (e) => {

        setPlantCode(e.target.value);
        setSearch("");
        setShowForm(false);
        setEditingInstrument(null);
        setFormData(initialForm);
        setLocations([]);
        setError("");

    };


    // Handle Input Changes
    const handleChange = (e) => {

        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value,

            ...(name === "department"
                ? { location: "" }
                : {})
        }));

        if (name === "department") {
            setLocations([]);
        }

    };


    // Open Registration Form
    const handleAdd = () => {

        if (!plantCode) {
            alert("Please select Plant first.");
            return;
        }

        setError("");
        setFormData(initialForm);
        setEditingInstrument(null);
        setShowForm(true);

    };


    // Save or Update Instrument
    const handleSubmit = async (e) => {

        e.preventDefault();

        if (!plantCode) {
            alert("Please select Plant.");
            return;
        }

        if (!formData.description.trim()) {
            alert("Please enter Description.");
            return;
        }

        try {
            setSaving(true);
            setError("");

            const payload = preparePayload(formData, plantCode);

            let response;

            if (editingInstrument !== null) {

                response = await updateInstrument(
                    editingInstrument.plantCode,
                    editingInstrument.srNo,
                    payload
                );

            } else {

                response = await saveInstrument(payload);

            }

            if (response?.success === false) {
                throw new Error(
                    response.message || "Instrument operation failed."
                );
            }

            alert(
                response?.message ||
                (editingInstrument !== null
                    ? "Instrument updated successfully."
                    : "Instrument registered successfully.")
            );

            const latestResponse = await getInstruments(plantCode);

            setInstruments(getResponseList(latestResponse));

            setFormData(initialForm);
            setEditingInstrument(null);
            setShowForm(false);

        } catch (err) {

            const message = getErrorMessage(err);

            setError(message);
            alert(message);

        } finally {
            setSaving(false);
        }

    };


    // Edit Instrument
    // Edit Instrument
    const handleEdit = (item) => {
        const existingGaugeType =
            item.gaugeType ??
            item.instrumentType ??
            item.InstrumentType ??
            "";

        setFormData({
            ...initialForm,
            ...item,

            // Preserve original Instrument Type
            gaugeType: existingGaugeType,

            quantity: item.quantity ?? item.Quantity ?? "1",
        });

        setPlantCode(item.plantCode ?? item.PlantCode);

        setEditingInstrument({
            plantCode: item.plantCode ?? item.PlantCode,
            srNo: item.srNo ?? item.SrNo,
            gaugeType: existingGaugeType,
        });

        setShowForm(true);
        setError("");
    };


    // Scrap Instrument
    const handleDelete = async (plantCode, srNo) => {
        if (!isSuperAdmin) {
            alert("Only SuperAdmin can scrap instruments.");
            return;
        }

        
        if (!window.confirm(
            "Are you sure you want to scrap this instrument?"
        )) {
            return;
        }

        try {
            setError("");

            const response = await deleteInstrument(
                plantCode,
                srNo
            );

            if (response?.success === false) {
                throw new Error(
                    response.message || "Unable to scrap instrument."
                );
            }

            alert(response?.message || "Instrument scrapped successfully.");

            const latestResponse = await getInstruments(plantCode);

            setInstruments(getResponseList(latestResponse));

        } catch (err) {

            const message = getErrorMessage(err);

            setError(message);
            alert(message);

        }

    };


    // Reset Form
    const handleReset = () => {

        if (editingInstrument !== null) {
            return;
        }

        setFormData(initialForm);

    };


    // Close Form
    const handleClose = () => {

        setShowForm(false);
        setFormData(initialForm);
        setEditingInstrument(null);
        setError("");

    };


    // Search Instruments
    const filteredInstruments = instruments.filter((item) => {

        const searchText = search.toLowerCase();

        return [
            item.srNo,
            item.description,
            item.idCode,
            item.makeType,
            item.modelNo,
            item.location
        ].some((value) =>
            String(value || "").toLowerCase().includes(searchText)
        );

    });


    return {
        isSuperAdmin,
        plantCode,
        instruments,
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

        gaugeTypes,
        departments,
        locations,

        masterLoading,
        locationLoading,
        masterError,

        idCodeLoading,

        plantOptions,
        plantsLoading,
        plantError,

        setSearch,
        handlePlantChange,
        handleChange,
        handleAdd,
        handleSubmit,
        handleEdit,
        handleDelete,
        handleReset,
        handleClose
    };

};

export default useInstrumentRegister;
