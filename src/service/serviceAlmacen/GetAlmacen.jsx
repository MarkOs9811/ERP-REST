// serviceAlmacen/GetAlmacen.js
import axiosInstance from "../../api/AxiosInstance";
import { DASHBOARD_ENDPOINTS } from "../dashboard/dashboardData";

export const GetAlmacen = async () => {
  const response = await axiosInstance.get(DASHBOARD_ENDPOINTS.inventory);
  return response.data.data;
};
