import { apiClient } from "../core/apiClient";
import type {
  DashboardOrderTimelineResponse,
  DashboardTimelineTimeframe,
  DashboardResponse,
} from "./types";

export class DashboardApi {
  private adminBaseEndpoint = "/api/admin";

  async getDashboard(): Promise<DashboardResponse> {
    return apiClient.get<DashboardResponse>(`${this.adminBaseEndpoint}/dashboard`);
  }

  async getOrderTimeline(
    timeframe: DashboardTimelineTimeframe = "today"
  ): Promise<DashboardOrderTimelineResponse> {
    return apiClient.get<DashboardOrderTimelineResponse>(
      `${this.adminBaseEndpoint}/dashboard/order-timeline`,
      { timeframe }
    );
  }
}

export const dashboardApi = new DashboardApi();

export * from "./types";
