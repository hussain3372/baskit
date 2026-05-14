export interface NotificationMeta {
  order_id?: string;
  order_number?: string;
  buyer_name?: string;
  buyer_email?: string;
  buyer_phone?: string;
  total_amount?: string;
  currency?: string;
  payment_method?: string;
  payment_status?: string;
  items_count?: number;
  requires_approval?: boolean;
  source?: string;
  placed_at?: string;
  [key: string]: unknown;
}

export interface AdminNotification {
  id: string;
  user_id: string | null;
  type: string;
  status: string;
  title: string;
  message: string;
  data?: NotificationMeta | null;
  read: boolean;
  read_at: string | null;
  sent_at: string | null;
  failure_reason: string | null;
  created_at: string;
  updated_at: string;
}

export interface NotificationsListResponse {
  success: boolean;
  data: AdminNotification[];
  message?: string;
}

export interface NotificationDeleteResponse {
  success: boolean;
  message?: string;
}
