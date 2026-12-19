import axiosInstance from "../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "./dashboard/dashboardData";

export const getPedidosPendientes = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.pendingOrders);
  return response.data.data; // Retornar directamente los datos
};
