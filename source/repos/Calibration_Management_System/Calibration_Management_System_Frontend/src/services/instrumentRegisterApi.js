
import api from "./api";
import appConfig from "../config/appConfig";

const ENDPOINT = appConfig.API.INSTRUMENT;

// GET ALL INSTRUMENTS BY PLANT
export const getInstruments = async (plantCode) => {
    if (!plantCode) {
        throw new Error("Plant code is required.");
    }

    const response = await api.get(ENDPOINT.GET_ALL, {
        params: { plantCode }
    });

    return response.data;
};

// GET DYNAMIC COLUMNS
export const getInstrumentColumns = async () => {
    const response = await api.get(ENDPOINT.GETCOLUMN);

    return response.data;
};



// REGISTER NEW INSTRUMENT
export const saveInstrument = async (data) => {
    if (!data?.plantCode) {
        throw new Error("Plant code is required.");
    }

    if (!data?.idCode) {
        throw new Error("ID Code is required.");
    }

    const response = await api.post(
        ENDPOINT.REGISTER_INSTRUMENT,
        data
    );

    return response.data;
};

// UPDATE INSTRUMENT USING COMPOSITE KEY
// PlantCode + SrNo
export const updateInstrument = async (plantCode, srNo, data) => {
    if (!plantCode || !srNo) {
        throw new Error("Plant code and Sr. No. are required.");
    }

    const response = await api.post(
        `${ENDPOINT.UPDATE_INSTRUMENT}/${encodeURIComponent(plantCode)}/${encodeURIComponent(srNo)}`,
        data
    );

    return response.data;
};

// DELETE INSTRUMENT USING COMPOSITE KEY
export const deleteInstrument = async (plantCode, srNo) => {
    const response = await api.post(
        appConfig.API.INSTRUMENT.SCRAP_INSTRUMENT,
        {
            plantCode,
            srNo,
            scrappedBy: "Administrator",
            scrapReason: "Scrapped from Instrument Register"
        }
    );

    return response.data;
};


export const getNextIdCode = async (gaugeType) => {
    const response = await api.get(
        appConfig.API.INSTRUMENT.GET_NEXT_ID_CODE,
        {
            params: { gaugeType }
        }
    );

    return response.data?.data ?? "";
};