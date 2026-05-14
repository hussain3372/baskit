import { apiClient } from "../core/apiClient";
import { NotificationDeleteResponse, NotificationsListResponse } from "./types";

export class NotificationsApi {
  private baseEndpoint = "/api/notifications";

  async getNotifications(params?: Record<string, string | number | boolean>): Promise<NotificationsListResponse> {
    return apiClient.get<NotificationsListResponse>(this.baseEndpoint, params as Record<string, any>);
  }

  async deleteNotification(id: string): Promise<NotificationDeleteResponse> {
    return apiClient.delete<NotificationDeleteResponse>(`${this.baseEndpoint}/${id}`);
  }
}

export const notificationsApi = new NotificationsApi();

export * from "./types";
