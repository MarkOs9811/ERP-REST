import axiosInstance from "../../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "../dashboard/dashboardData";

export const GetCampañaPromos = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.campaigns);
  return response.data.data;
};
