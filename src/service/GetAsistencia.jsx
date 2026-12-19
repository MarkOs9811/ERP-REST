import axiosInstance from "../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "./dashboard/dashboardData";

export const GetAsistencia = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.attendance);
  return response.data.data; // Retornar directamente los datos
};
