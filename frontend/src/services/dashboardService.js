import api from "../api/axios";

export const dashboardService = {
  summary: () => api.get("/dashboard").then((r) => r.data),
};
