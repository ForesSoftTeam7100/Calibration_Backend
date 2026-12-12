
import api from "./api";
import appConfig from "../config/appConfig";

// GET CALIBRATION HISTORY
export const getCalibrationHistory = async (plantCode) => {
    const response = await api.get(
        appConfig.API.CALIBRATION_HISTORY.GET_ALL,
        {
            params: { plantCode }
        }
    );

    return response.data;
};

// GET INSTRUMENT ID CODES BY PLANT
export const getInstrumentIdCodes = async (plantCode) => {
    if (!plantCode) {
        throw new Error("Plant code is required.");
    }

    const response = await api.get(
        appConfig.API.INSTRUMENT.GETIDCODES,
        {
            params: { plantCode }
        }
    );

    const result = response.data;

    return Array.isArray(result)
        ? result
        : Array.isArray(result?.data)
            ? result.data
            : [];
};
