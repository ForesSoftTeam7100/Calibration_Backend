
import api from "./api";
import appConfig from "../config/appConfig";

const ENDPOINT = appConfig.API.MASTER;

// GET ALL INSTRUMENT TYPES (ACTIVE + INACTIVE)
export const getInstrumentTypes = async () => {
    const response = await api.get(ENDPOINT.INSTRUMENT_TYPES);
    return response.data;
};

// GET ACTIVE GAUGE TYPES (FOR INSTRUMENT REGISTER DROPDOWN)
export const getGaugeTypes = async () => {
    const response = await api.get(ENDPOINT.GAUGE_TYPES);
    return response.data;
};

// GET DEPARTMENTS
export const getDepartments = async () => {
    const response = await api.get(ENDPOINT.LOCATIONS);
    return response.data;
};

// GET LOCATIONS BY DEPARTMENT
export const getLocationsByDepartment = async (department) => {
    const response = await api.get(ENDPOINT.SUB_LOCATIONS, {
        params: { location: department }
    });

    return response.data;
};

// ADD MASTER
export const addMaster = async (masterData) => {
    const response = await api.post(ENDPOINT.ADD, masterData);
    return response.data;
};

// UPDATE MASTER
// export const updateMaster = async (id, masterData) => {
//     const response = await api.post(
//         `${ENDPOINT.UPDATE}/${id}`,
//         masterData
//     );

//     return response.data;
// };
export const updateMaster = async (id, masterData) => {
    const response = await api.put(
        `${ENDPOINT.UPDATE}/${id}`,
        masterData
    );

    return response.data;
};
// // DEACTIVATE INSTRUMENT TYPE
// export const deleteMaster = async (id) => {
//     const response = await api.put(
//         `${ENDPOINT.DELETE}/${id}`
//     );

//     return response.data;
// };

// DEACTIVATE INSTRUMENT TYPE
export const deleteMaster = async (id) => {
    const response = await api.post(
        `${ENDPOINT.DELETE}/${id}`
    );

    return response.data;
};

// // ACTIVATE INSTRUMENT TYPE
// export const activateMaster = async (id) => {
//     const response = await api.post(
//         `${ENDPOINT.ACTIVATE}/${id}`
//     );

//     return response.data;
// };
// ACTIVATE INSTRUMENT TYPE
export const activateMaster = async (id) => {
    const response = await api.put(
        `${ENDPOINT.ACTIVATE}/${id}`
    );

    return response.data;
};

// GET ALL MASTER RECORDS WITH DATABASE IDs
export const getAllMasters = async () => {
    const response = await api.get(ENDPOINT.GET_ALL);
    return response.data;
};
// GET DEPARTMENTS WITH DATABASE IDs
export const getDepartmentsWithIds = async () => {
    const response = await api.get(
        ENDPOINT.GET_DEPARTMENTS_WITH_IDS
    );
    return response.data;
};

// GET LOCATIONS WITH DATABASE IDs
export const getLocationsWithIds = async (department) => {
    const response = await api.get(
        ENDPOINT.GET_LOCATIONS_WITH_IDS,
        {
            params: { department }
        }
    );
    return response.data;
};
