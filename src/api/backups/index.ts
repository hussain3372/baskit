import { apiClient } from "../core/apiClient";
import type {
  BackupActionResponse,
  BackupListResponse,
  BackupStatsResponse,
} from "./types";

export class BackupsApi {
  private baseEndpoint = "/api/admin/backups";

  async getBackups(params?: Record<string, any>): Promise<BackupListResponse> {
    const cacheKey = `GET:${this.baseEndpoint}:${JSON.stringify(params ?? {})}`;
    return apiClient.get<BackupListResponse>(this.baseEndpoint, params, { cache: { enabled: false, key: cacheKey } });
  }

  async getStats(): Promise<BackupStatsResponse> {
    return apiClient.get<BackupStatsResponse>(`${this.baseEndpoint}/stats`);
  }

  async createBackup(): Promise<BackupActionResponse> {
    return apiClient.post<BackupActionResponse>(`${this.baseEndpoint}/create`, {});
  }

  async restoreBackup(backupId: string): Promise<BackupActionResponse> {
    return apiClient.post<BackupActionResponse>(`${this.baseEndpoint}/${backupId}/restore`, {});
  }

  async deleteBackup(backupId: string): Promise<BackupActionResponse> {
    return apiClient.delete<BackupActionResponse>(`${this.baseEndpoint}/${backupId}`);
  }
}

export const backupsApi = new BackupsApi();

export * from "./types";