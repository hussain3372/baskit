export interface DashboardKeyStatistics {
  total_products: number;
  total_orders: number;
  total_users: number;
  current_week_orders: number;
  last_week_orders: number;
}

export interface DashboardProductStats {
  total: number;
  active: number;
  inactive: number;
  featured: number;
  total_sold: number;
}

export interface DashboardOrderStatusBreakdownItem {
  status: string;
  count: number;
}

export interface DashboardOrderTimeStats {
  today: number;
  this_month: number;
  this_year: number;
  total_revenue_today: string;
  total_revenue_month: string;
  total_revenue_year: string;
}
export interface ProductImage {
  media_url: string;
  alt_text: string | null;
  is_primary: boolean;
  sort_order: number;
}

export interface DashboardTopSellingProduct {
  id: string;
  sku: string;
  name: string;
  slug: string;
  price: string;
  compare_at_price?: string;
  sold_count: number | null;
    base_image_url: string | null; // optional now (can remove later)
  images: ProductImage[]; // ✅ NEW
  product_type: string | null;
  product_sub_type: string | null;
  status: string;
}

export interface DashboardRecentOrder {
  id: string;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  status: string;
  total_amount: string;
  currency: string;
  payment_status: string;
  items_count: number;
  created_at: string;
  updated_at: string;
}

export interface DashboardData {
  key_statistics: DashboardKeyStatistics;
  product_stats: DashboardProductStats;
  order_status_breakdown: DashboardOrderStatusBreakdownItem[];
  order_time_stats: DashboardOrderTimeStats;
  top_selling_products: DashboardTopSellingProduct[];
  recent_orders: DashboardRecentOrder[];
}

export interface DashboardResponse {
  success: boolean;
  data: DashboardData;
}

export type DashboardTimelineTimeframe = "today" | "week" | "month" | "year";

export interface DashboardOrderTimelinePoint {
  label: string;
  orders: number;
  revenue: number;
}

export interface DashboardOrderTimelineResponse {
  success: boolean;
  data: DashboardOrderTimelinePoint[];
  timeframe: DashboardTimelineTimeframe;
}
