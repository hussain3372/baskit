/**
 * Orders API Types
 */

export type OrderStatus = 
  | "PENDING" 
  | "REJECTED" 
  | "CONFIRMED" 
  | "IN_PREPARATION" 
  | "OUT_FOR_DELIVERY" 
  | "FAILED" 
  | "DELIVERED" 
  | "CANCELLED";

export type PaymentStatus = "Paid" | "Unpaid" | "Refunded" | "Partial";
export type PaymentMethod = "Online Payment" | "Credit Card" | "PayPal" | "Bank Transfer" | "Cash on Delivery";

export interface GreetingCard {
  greeting_type: string;
  greeting_to: string;
  greeting_from: string;
  custom_text: string;
}

export interface OrderItem {
  id: string;
  name: string;
  sku: string | null;
  qty: number;
  unitPrice: number;
  greeting_card?: GreetingCard | null;
  size?: {
    code?: string;
    size_code?: string;
    label: string;
  };
  product_items?: {
    id: string;
    name: string;
    quantity: number;
    image_url?: string;
  }[];
  catalog_items?: any[];
  selected_colors?: Record<string, string>;
}

export interface OrderCustomer {
  name: string;
  email: string;
  phone: string;
  avatar: string;
}

export interface OrderShipping {
  address: string;
  city: string;
  country: string;
  zip: string;
  method: string | null;
  delivery_type?: string | null;
  preferred_delivery_date?: string | null;
  preferred_delivery_time?: string | null;
  trackingNumber?: string | null;
}

export interface Order {
  id: string;
  uuid: string;
  customer: OrderCustomer;
  date: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  total: number;
}

export interface OrderItemComplete {
  id: string;
  order_id: string;
  product_id: string | null;
  type: string;
  product_size_id: string;
  product_name: string;
  product_type_code: string;
  size_code: string;
  mode: string;
  quantity: number;
  unit_price: number;
  customization_price: number;
  total_price: number;
  is_customized: boolean;
  requires_admin_approval: boolean;
  snapshot: {
    size: { code: string; label: string };
    product_type: { id: string; code: string; name: string };
    product_style: { id: string; name: string; slug: string };
    selected_colors: Record<string, string>;
    selected_fillers: string[];
    available_styling: Record<string, string>;
    product_container: {
      id: string;
      name: string;
      price: string | null;
      image_url: string;
    };
    selected_catalog_items: {
      id: string;
      name: string;
      type: string;
      quantity: number;
      image_url: string;
      unit_price: string;
      description: string | null;
    }[];
    product_type_data: { id: string; code: string; name: string; description: string; is_active: boolean };
    product_style_data: { id: string; slug: string; name: string; description: string; is_active: boolean; sort_order: number; image_url: string | null };
  };
  created_at: string;
  updated_at: string;
}

export interface OrderDetail {
  id: string;
  uuid: string;
  order_number: string;
  statusValue: OrderStatus;
  status: string;
  paymentStatus: PaymentStatus;
  paymentMethod: PaymentMethod;
  date: string;
  subtotal: number;
  shippingCost: number;
  tax: number;
  total: number;
  notes: string | null;
  customer: OrderCustomer;
  shipping: OrderShipping;
  items: OrderItem[];
  order_items_complete?: OrderItemComplete[];
  order_item_customizations?: any[];
}

export interface PaginationInfo {
  total: number;
  per_page: number;
  current_page: number;
  last_page: number;
}

export interface OrdersResponse {
  success: boolean;
  data: {
    data: Order[];
    pagination: PaginationInfo;
  };
}

export interface OrderDetailResponse {
  success: boolean;
  data: OrderDetail;
}

export interface GetOrdersQuery {
  page?: number;
  per_page?: number;
  status?: OrderStatus;
  search?: string;
}
