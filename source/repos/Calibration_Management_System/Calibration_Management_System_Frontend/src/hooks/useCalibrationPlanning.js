
import { useCallback, useEffect, useState } from "react";

import {
    createCalibrationHistory,
    updateCalibrationPlan,
    getInstrumentsForHistory,
    getCalibrationPlans
} from "../services/calibrationPlanningApi";

import { getPlants } from "../services/plantapi";

const useCalibrationPlanning = () => {
    const [plantCode, setPlantCode] = useState("");
    const [plants, setPlants] = useState([]);
    const [instruments, setInstruments] = useState([]);

    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);
    const [plantLoading, setPlantLoading] = useState(false);
    const [error, setError] = useState("");

    const [calibrationPlans, setCalibrationPlans] = useState([]);
    const [selectedCalibrationPlan, setSelectedCalibrationPlan] = useState(null);

    const fetchPlants = useCallback(async () => {
        try {
            setPlantLoading(true);
            setError("");

            const response = await getPlants();

            const data = Array.isArray(response)
                ? response
                : response?.data ?? response?.Data ?? [];

            if (!Array.isArray(data)) {
                throw new Error("Invalid plant API response.");
            }

            setPlants(data);
        } catch (err) {
            console.error("Failed to load plants:", err);
            setPlants([]);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load plants."
            );
        } finally {
            setPlantLoading(false);
        }
    }, []);

    const fetchInstruments = useCallback(async () => {
        if (!plantCode) {
            setInstruments([]);
            setCalibrationPlans([]);
            setLoading(false);
            return;
        }

        try {
            setLoading(true);
            setError("");

            const [instrumentResponse, planResponse] = await Promise.all([
                getInstrumentsForHistory(plantCode),
                getCalibrationPlans(plantCode)
            ]);

            const instrumentData =
                instrumentResponse?.data ??
                instrumentResponse?.Data ??
                [];

            const planData =
                planResponse?.data ??
                planResponse?.Data ??
                [];

            if (instrumentResponse?.success === false) {
                throw new Error(
                    instrumentResponse.message || "Unable to load instruments."
                );
            }

            if (planResponse?.success === false) {
                throw new Error(
                    planResponse.message || "Unable to load calibration plans."
                );
            }

            if (!Array.isArray(instrumentData) || !Array.isArray(planData)) {
                throw new Error("Invalid calibration data response.");
            }

            setInstruments(instrumentData);
            setCalibrationPlans(planData);
        } catch (err) {
            console.error("Failed to load calibration data:", err);

            setInstruments([]);
            setCalibrationPlans([]);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Failed to load calibration data."
            );
        } finally {
            setLoading(false);
        }
    }, [plantCode]);

    useEffect(() => {
        fetchPlants();
    }, [fetchPlants]);

    useEffect(() => {
        fetchInstruments();
    }, [fetchInstruments]);

    const handlePlantChange = (e) => {
        const value = typeof e === "string" ? e : e.target.value;

        setPlantCode(value);
        setInstruments([]);
        setCalibrationPlans([]);
        setSelectedCalibrationPlan(null);
        setError("");
    };

    // Create new calibration OR update existing calibration
    const saveCalibration = async (formData, calibrationPlanId = null) => {
        if (!plantCode) {
            return {
                success: false,
                message: "Please select a plant."
            };
        }

        try {
            setSaving(true);
            setError("");

            let response;

            if (calibrationPlanId) {
                response = await updateCalibrationPlan(
                    calibrationPlanId,
                    formData,
                    plantCode
                );
            } else {
                response = await createCalibrationHistory(
                    plantCode,
                    formData
                );
            }

            if (response?.success === false) {
                throw new Error(
                    response.message || "Unable to save calibration details."
                );
            }

            await fetchInstruments();

            return {
                success: true,
                message:
                    response?.message ||
                    (calibrationPlanId
                        ? "Calibration updated successfully."
                        : "Calibration saved successfully.")
            };
        } catch (err) {
            console.error("Failed to save calibration:", err);

            const message =
                err.response?.data?.message ||
                err.message ||
                "Failed to save calibration details.";

            setError(message);

            return {
                success: false,
                message
            };
        } finally {
            setSaving(false);
        }
    };

    return {
        plantCode,
        plants,
        instruments,
        calibrationPlans,
        selectedCalibrationPlan,
        setSelectedCalibrationPlan,

        loading,
        saving,
        plantLoading,
        error,

        handlePlantChange,
        saveCalibration,
        refreshData: fetchInstruments
    };
};

export default useCalibrationPlanning;
