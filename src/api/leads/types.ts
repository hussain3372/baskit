export interface Lead {
  id: string;
  name: string;
  email: string;
  user_id?: string;
  notes?: string;
  is_active: boolean;
  subscribed_at: string;
  created_at: string;
  updated_at: string;
}

export interface LeadsListResponse {
  success?: boolean;
  data?: Lead[];
  total?: number;
  per_page?: number;
}

export interface LeadResponse {
  success: boolean;
  data: Lead;
}

export interface LeadStatsResponse {
  success: boolean;
  data: {
    total_leads: number;
    active_leads: number;
    inactive_leads: number;
  };
}

export interface BulkUploadResponse {
  success: boolean;
  message: string;
  created: number;
  skipped: number;
}
