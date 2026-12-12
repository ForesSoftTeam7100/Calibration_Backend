
import { useCallback, useEffect, useRef, useState } from "react";

import {
    getCalibrationHistory,
    getInstrumentIdCodes
} from "../services/calibrationHistoryApi";

import { getPlants } from "../services/plantapi";

const useCalibrationHistory = (plantCode) => {

    const [history, setHistory] = useState([]);
    const [plants, setPlants] = useState([]);

    // Instrument ID Codes
    const [instrumentIdCodes, setInstrumentIdCodes] = useState([]);
    const [instrumentLoading, setInstrumentLoading] = useState(false);
    const [instrumentError, setInstrumentError] = useState("");

    const [plantLoading, setPlantLoading] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    // Track the plant for which ID Codes were already requested.
    const lastFetchedPlantRef = useRef("");

    // Get Calibration History
    const fetchHistory = useCallback(async () => {

        if (!plantCode) {
            setHistory([]);
            setError("");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await getCalibrationHistory(plantCode);

            const historyData = Array.isArray(response)
                ? response
                : response?.data;

            if (Array.isArray(historyData)) {
                setHistory(historyData);
            } else {
                setHistory([]);
                setError("Invalid calibration history response.");
            }

        } catch (err) {

            console.error("Failed to load calibration history:", err);

            setHistory([]);

            setError(
                err.response?.data?.message ||
                err.response?.data ||
                err.message ||
                "Unable to load calibration history."
            );

        } finally {
            setLoading(false);
        }

    }, [plantCode]);

    // Get Instrument ID Codes only once per plant selection
    const fetchInstrumentIdCodes = useCallback(async () => {

        if (!plantCode) {
            setInstrumentIdCodes([]);
            setInstrumentError("");
            return;
        }

        // Prevent repeated API calls for the same plant.
        if (lastFetchedPlantRef.current === plantCode) {
            return;
        }

        lastFetchedPlantRef.current = plantCode;

        try {
            setInstrumentLoading(true);
            setInstrumentError("");

            const response = await getInstrumentIdCodes(plantCode);

            setInstrumentIdCodes(
                Array.isArray(response) ? response : []
            );

        } catch (err) {

            console.error("Failed to load Instrument ID Codes:", err);

            // Allow retry if the API call fails.
            lastFetchedPlantRef.current = "";

            setInstrumentIdCodes([]);

            setInstrumentError(
                err.response?.data?.message ||
                err.message ||
                "Unable to load Instrument ID Codes."
            );

        } finally {
            setInstrumentLoading(false);
        }

    }, [plantCode]);

    // Get Plant List
    const fetchPlants = useCallback(async () => {

        try {
            setPlantLoading(true);

            const response = await getPlants();

            if (response?.success) {
                setPlants(response.data || []);
            } else if (Array.isArray(response)) {
                setPlants(response);
            } else {
                setPlants(response?.data || []);
            }

        } catch (err) {

            console.error("Failed to load plants:", err);
            setPlants([]);

        } finally {
            setPlantLoading(false);
        }

    }, []);

    // Load plants once
    useEffect(() => {
        fetchPlants();
    }, [fetchPlants]);

    // Load history whenever plant changes
    useEffect(() => {
        fetchHistory();
    }, [fetchHistory]);

    // Load ID Codes when plant changes
    useEffect(() => {
        fetchInstrumentIdCodes();
    }, [fetchInstrumentIdCodes]);

    return {
        history,
        plants,

        instrumentIdCodes,
        instrumentLoading,
        instrumentError,

        loading,
        plantLoading,
        error,

        fetchHistory,
        fetchPlants,
        fetchInstrumentIdCodes
    };
};

export default useCalibrationHistory;
