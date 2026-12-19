// import axiosInstanceJava from "../api/AxiosInstanceJava";
import axiosInstance from "../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "./dashboard/dashboardData";

export const getVentas = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.sales);
  return response.data.data; // Retornar directamente los datos
};
