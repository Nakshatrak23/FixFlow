
import api from "./api";

export interface DashboardStats {
  totalBugs: number;
  statusCounts: {
    open: number;
    inProgress: number;
    inReview: number;
    resolved: number;
    closed: number;
    reopened: number;
  };
  priorityStats: {
    _id: string;
    count: number;
  }[];
  statusStats: {
    _id: string;
    count: number;
  }[];
}

export const getDashboardStats = async (): Promise<DashboardStats> => {
  const response = await api.get("/dashboard/stats");

  return response.data.data;
};
