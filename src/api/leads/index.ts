import { apiClient } from "../core/apiClient";
import {
  Lead,
  LeadsListResponse,
  LeadResponse,
  LeadStatsResponse,
  BulkUploadResponse,
} from "./types";

export class LeadsApi {
  private baseEndpoint = "/api/admin/leads";

  async getLeads(params?: Record<string, any>): Promise<LeadsListResponse> {
    return apiClient.get<LeadsListResponse>(this.baseEndpoint, params);
  }

  async getLead(id: string): Promise<LeadResponse> {
    return apiClient.get<LeadResponse>(`${this.baseEndpoint}/${id}`);
  }

  async createLead(data: {
    name: string;
    email: string;
    notes?: string;
  }): Promise<LeadResponse> {
    return apiClient.post<LeadResponse>(this.baseEndpoint, data);
  }

  async updateLead(
    id: string,
    data: Partial<{
      name: string;
      email: string;
      notes?: string;
      is_active: boolean;
    }>
  ): Promise<LeadResponse> {
    return apiClient.put<LeadResponse>(`${this.baseEndpoint}/${id}`, data);
  }

  async deleteLead(id: string): Promise<{ success: boolean }> {
    return apiClient.delete<{ success: boolean }>(`${this.baseEndpoint}/${id}`);
  }

  async bulkUpload(leads: Array<{
    name: string;
    email: string;
  }>): Promise<BulkUploadResponse> {
    return apiClient.post<BulkUploadResponse>(`${this.baseEndpoint}/bulk-upload`, { leads });
  }

  async getStats(): Promise<LeadStatsResponse> {
    return apiClient.get<LeadStatsResponse>(`/api/admin/leads-stats`);
  }
}

export const leadsApi = new LeadsApi();

export * from "./types";
