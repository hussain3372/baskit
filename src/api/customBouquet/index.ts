import { apiClient } from "../core/apiClient";
import type {
  CustomBouquetDetailResponse,
  CustomBouquetListResponse,
  CustomBouquetQuery,
  CustomBouquetStatus,
  CustomBouquetStatusResponse,
} from "./types";

export class CustomBouquetApi {
  private baseEndpoint = "/api/admin/custom-bouquet-orders";

  async getCustomBouquets(params?: CustomBouquetQuery): Promise<CustomBouquetListResponse> {
    return apiClient.get<CustomBouquetListResponse>(this.baseEndpoint, params);
  }

  async getCustomBouquet(id: string): Promise<CustomBouquetDetailResponse> {
    return apiClient.get<CustomBouquetDetailResponse>(`${this.baseEndpoint}/${id}`);
  }

  async approveCustomBouquet(id: string): Promise<CustomBouquetStatusResponse> {
    return apiClient.post<CustomBouquetStatusResponse>(`${this.baseEndpoint}/${id}/approve`, {});
  }

  async rejectCustomBouquet(id: string): Promise<CustomBouquetStatusResponse> {
    return apiClient.post<CustomBouquetStatusResponse>(`${this.baseEndpoint}/${id}/reject`, {});
  }

  async updateCustomBouquetStatus(
    id: string,
    status: CustomBouquetStatus,
    reason?: string
  ): Promise<CustomBouquetStatusResponse> {
    const payload: { status: CustomBouquetStatus; reason?: string } = { status };
    if (reason) {
      payload.reason = reason;
    }
    return apiClient.patch<CustomBouquetStatusResponse>(`${this.baseEndpoint}/${id}/status`, payload);
  }
}

export const customBouquetApi = new CustomBouquetApi();

export * from "./types";
