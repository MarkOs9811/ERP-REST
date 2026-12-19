import axiosInstance from "../../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "../dashboard/dashboardData";

export const GetMesasVender = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.tables);
  return response.data.data;
};
