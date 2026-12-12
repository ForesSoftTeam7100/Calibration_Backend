import api from "./api";
import appConfig from "../config/appConfig";

const ENDPOINT = appConfig.API.REPORTS;

// Prepare common report filters
const prepareReportParams = (filters) => {
    const params = {};

    if (filters.plant && filters.plant !== "All") {
        params.plantCode = filters.plant;
    }

    if (filters.result && filters.result !== "All") {
        params.result = filters.result;
    }

    if (filters.fromDate) {
        params.fromDate = `${filters.fromDate}T00:00:00`;
    }

    if (filters.toDate) {
        params.toDate = `${filters.toDate}T23:59:59`;
    }

    if (filters.search?.trim()) {
        params.search = filters.search.trim();
    }

    return params;
};

// GET CALIBRATION HISTORY REPORT
export const getCalibrationReports = async (filters) => {
    const response = await api.get(
        ENDPOINT.CALIBRATION,
        {
            params: prepareReportParams(filters),
        }
    );

    return response.data;
};

// GET INSTRUMENT CALIBRATION REGISTER
export const getInstrumentCalibrationRegister = async (filters) => {
    const response = await api.get(
        ENDPOINT.INSTRUMENT_CALIBRATION_REGISTER,
        {
            params: prepareReportParams(filters),
        }
    );

    return response.data;
};

// GET COMBINED INSTRUMENT REPORT
export const getCombinedInstrumentReport = async (filters) => {
    const response = await api.get(
        ENDPOINT.COMBINED_INSTRUMENT_REPORT,
        {
            params: prepareReportParams(filters),
        }
    );

    return response.data;
};
// GET DYNAMIC INSTRUMENT COLUMNS
export const getInstrumentReportColumns = async () => {
    const response = await api.get(
        appConfig.API.INSTRUMENT.GETCOLUMN
    );

    return response.data;
};

// GET DYNAMIC CALIBRATION PLANNING COLUMNS
export const getPlanningReportColumns = async () => {
    const response = await api.get(
        appConfig.API.CALIBRATION_PLANNING.GETCOLUMNPLANNING
    );

    return response.data;
};