
import api from "./api";
import appConfig from "../config/appConfig";

const ENDPOINT = appConfig.API.CALIBRATION_PLANNING;

// Get all registered instruments for selected plant
export const getInstrumentsForHistory = async (plantCode) => {
    const response = await api.get(
        appConfig.API.INSTRUMENT.GET_ALL,
        {
            params: { plantCode }
        }
    );

    return response.data;
};

// Get all calibration plans for selected plant
export const getCalibrationPlans = async (plantCode) => {
    const response = await api.get(ENDPOINT.GET_ALL, {
        params: { plantCode }
    });

    return response.data;
};

// Get calibration plan by CalibrationPlanId
export const getCalibrationPlanById = async (id, plantCode) => {
    const response = await api.get(`${ENDPOINT.GET_BY_ID}/${id}`, {
        params: { plantCode }
    });

    return response.data;
};

// Create completed calibration
export const createCalibrationHistory = async (plantCode, formData) => {
    const response = await api.post(
        ENDPOINT.CREATE,
        formData,
        {
            params: { plantCode }
        }
    );

    return response.data;
};

// Update calibration plan by CalibrationPlanId
export const updateCalibrationPlan = async (id, planData, plantCode) => {
    const response = await api.post(
        `${ENDPOINT.UPDATE}/${id}`,
        planData,
        {
            params: { plantCode }
        }
    );

    return response.data;
};

// Delete calibration plan by CalibrationPlanId
export const deleteCalibrationPlan = async (id, plantCode) => {
    const response = await api.delete(
        `${ENDPOINT.DELETE}/${id}`,
        {
            params: { plantCode }
        }
    );

    return response.data;
};

// GET DYNAMIC CALIBRATION PLANNING COLUMNS
export const getCalibrationPlanningColumns = async () => {
    const response = await api.get(ENDPOINT.GETCOLUMNPLANNING
    );

    return response.data;
};
