export interface BackupItem {
  id?: string | null;
  filename: string;
  path: string;
  size: number;
  size_formatted: string;
  created_at?: string | null;
  timestamp?: number | null;
}

export interface BackupPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

export interface BackupListResponse {
  success: boolean;
  message?: string;
  data: BackupItem[];
  pagination?: BackupPagination;
}

export interface BackupStatsData {
  total_backups: number;
  total_size: number;
  total_size_formatted: string;
  latest_backup: string | null;
  latest_backup_created_at: string | null;
}

export interface BackupStatsResponse {
  success: boolean;
  data: BackupStatsData;
}

export interface BackupActionData {
  filename: string;
  path?: string;
  size?: number;
  created_at?: string;
  restored_at?: string;
  size_deleted?: number;
  size_formatted?: string;
}

export interface BackupActionResponse {
  success: boolean;
  message: string;
  data?: BackupActionData;
}