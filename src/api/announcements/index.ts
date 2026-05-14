import { apiClient } from "../core/apiClient";
import {
  Announcement,
  AnnouncementsListResponse,
  AnnouncementResponse,
  AnnouncementSendResponse,
  AnnouncementStatsResponse,
} from "./types";

export class AnnouncementsApi {
  private baseEndpoint = "/api/admin/announcements";

  async getAnnouncements(params?: Record<string, any>): Promise<AnnouncementsListResponse> {
    return apiClient.get<AnnouncementsListResponse>(this.baseEndpoint, params);
  }

  async getAnnouncement(id: string): Promise<AnnouncementResponse> {
    return apiClient.get<AnnouncementResponse>(`${this.baseEndpoint}/${id}`);
  }

  async createAnnouncement(data: {
    title: string;
    body: string;
    image_url?: string;
    is_active: boolean;
    is_pinned: boolean;
    expires_at?: string;
  }): Promise<AnnouncementResponse> {
    return apiClient.post<AnnouncementResponse>(this.baseEndpoint, data);
  }

  async updateAnnouncement(
    id: string,
    data: Partial<{
      title: string;
      body: string;
      image_url?: string;
      is_active: boolean;
      is_pinned: boolean;
      expires_at?: string;
    }>
  ): Promise<AnnouncementResponse> {
    return apiClient.put<AnnouncementResponse>(`${this.baseEndpoint}/${id}`, data);
  }

  async deleteAnnouncement(id: string): Promise<{ success: boolean }> {
    return apiClient.delete<{ success: boolean }>(`${this.baseEndpoint}/${id}`);
  }

  async sendAnnouncement(
    id: string,
    data: {
      lead_ids?: string[];
      send_to_all: boolean;
    }
  ): Promise<AnnouncementSendResponse> {
    return apiClient.post<AnnouncementSendResponse>(`${this.baseEndpoint}/${id}/send`, data);
  }

  async getStats(): Promise<AnnouncementStatsResponse> {
    return apiClient.get<AnnouncementStatsResponse>(`/api/admin/announcements-stats`);
  }
}

export const announcementsApi = new AnnouncementsApi();

export * from "./types";
