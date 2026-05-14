export type CustomBouquetStatus = "pending" | "approved" | "rejected" | "canceled" | "processing" | "out_for_delivery" | "delivered" | "failed";

export interface CustomBouquetImage {
  path?: string | null;
  url?: string | null;
  name?: string | null;
}

export interface CustomBouquetOrder {
  id: number;
  request_id: string;
  delivery_type?: "instant" | "scheduled" | null;
  delivery_date?: string | null;
  delivery_time?: string | null;
  recipient_name?: string | null;
  recipient_phone?: string | null;
  recipient_email?: string | null;
  recipient_address?: string | null;
  personal_message?: string | null;
  status: CustomBouquetStatus;
  reason?: string | null;
  image_urls: CustomBouquetImage[] | string | null;
  created_at: string;
  updated_at: string;
}

export interface CustomBouquetPagination {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

export interface CustomBouquetListResponse {
  success: boolean;
  data: {
    data: CustomBouquetOrder[];
    current_page: number;
    per_page: number;
    last_page: number;
    total: number;
  };
}

export interface CustomBouquetDetailResponse {
  success: boolean;
  data: CustomBouquetOrder;
}

export interface CustomBouquetStatusResponse {
  success: boolean;
  message: string;
  data: CustomBouquetOrder;
}

export interface CustomBouquetQuery {
  page?: number;
  per_page?: number;
  search?: string;
  status?: CustomBouquetStatus;
}
