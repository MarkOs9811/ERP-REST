import axiosInstance from "../../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "../dashboard/dashboardData";

export const GetConfi = async () => {
  const response = await axiosInstance.get(
    DASHBOARD_ENDPOINTS.companySettings,
  );
  return response.data.data;
};
