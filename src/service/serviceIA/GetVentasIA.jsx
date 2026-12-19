import axiosInstance from "../../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "../dashboard/dashboardData";

export const GetVentasIA = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.salesForecast);
  return response.data.data;
};
