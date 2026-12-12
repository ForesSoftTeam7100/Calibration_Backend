import api from "./api";
import appConfig from "../config/appConfig";

const ENDPOINT = appConfig.API.PLANT;

export const getPlants = async () => {
    try {
        const response = await api.get(ENDPOINT.GET_PLANTS);

        console.log("Plant API Response:", response.data);

        return response.data;
    } catch (error) {
        console.error("Get Plants API Error:", error);
        throw error;
    }
};