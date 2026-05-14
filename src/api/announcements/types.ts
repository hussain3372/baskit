export interface Announcement {
  id: string;
  title: string;
  body: string;
  image_url?: string;
  is_active: boolean;
  is_pinned: boolean;
  expires_at?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  creator?: {
    id: string;
    email: string;
  };
}

export interface AnnouncementStats {
  total_sent: number;
  total_opened: number;
  open_rate: number;
}

export interface AnnouncementsListResponse {
  success: boolean;
  data: Announcement[];
  total?: number;
  per_page?: number;
}

export interface AnnouncementResponse {
  success: boolean;
  data: Announcement;
}

export interface AnnouncementSendResponse {
  success: boolean;
  message: string;
}

export interface AnnouncementStatsResponse {
  success: boolean;
  data: {
    total_announcements: number;
    active_announcements: number;
    total_active_leads: number;
  };
}
