
const appConfig = {

    // API_BASE_URL: "http://localhost:5247/api",
    API_BASE_URL: "http://192.168.20.70:1818/api",

    API: {

        AUTH: {
            LOCAL_LOGIN: "/Auth/LocalLogin",
            EXCHANGE_LAUNCH_TOKEN: "/Auth/ExchangeLaunchToken",
        },

        INSTRUMENT: {
            GET_ALL: "/Instrument/GetAll",
            GET_BY_ID: "/Instrument/GetById",
            REGISTER_INSTRUMENT: "/Instrument/Register",
            UPDATE_INSTRUMENT: "/Instrument/Update",
            DELETE_INSTRUMENT: "/Instrument/Delete",
            GETCOLUMN: "/Instrument/GetColumnsInstrument",
            GET_NEXT_ID_CODE: "/Instrument/GetNextIdCode",
            SCRAP_INSTRUMENT: "/Instrument/Scrap",
        },

        CALIBRATION_PLANNING: {
            GET_ALL: "/CalibrationPlanning/GetAll",
            GET_BY_ID: "/CalibrationPlanning/GetById",
            CREATE: "/CalibrationPlanning/Create",
            UPDATE: "/CalibrationPlanning/Update",
            DELETE: "/CalibrationPlanning/Delete",
            GETCOLUMNPLANNING: "/CalibrationPlanning/GetColumnsCalibration",
        },

        CALIBRATION_HISTORY: {
            GET_ALL: "/CalibrationHistory/GetAll"
        },

        REPORTS: {
            INSTRUMENT_CALIBRATION_REGISTER: "/Reports/InstrumentCalibrationRegister",
            COMBINED_INSTRUMENT_REPORT: "/Reports/CombinedInstrumentReport",
        },

        PLANT: {
            GET_PLANTS: "/FMS/GetPlantCodes",
        },

        MASTER: {
            GET_ALL: "/Master/GetAll",
            INSTRUMENT_TYPES: "/Master/GetInstrumentTypes",
            ACTIVATE: "/Master/Activate",
            GAUGE_TYPES: "/Master/GaugeTypes",
            LOCATIONS: "/Master/Locations",
            SUB_LOCATIONS: "/Master/SubLocations",
            ADD: "/Master/Add",
            UPDATE: "/Master/Update",
            DELETE: "/Master/Delete",
            GET_DEPARTMENTS_WITH_IDS: "/Master/GetDepartmentsWithIds",
            GET_LOCATIONS_WITH_IDS: "/Master/GetLocationsWithIds",
        },
    },

    APP: {
        NAME: "Calibration Management System",
        VERSION: "1.0.0"
    }
};

export default appConfig;
