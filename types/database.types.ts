export type UserRole = 'farmer' | 'buyer' | 'admin';
export type Language = 'en' | 'rw' | 'fr' | 'ar';
export type OrderStatus = 'pending' | 'confirmed' | 'delivered' | 'cancelled';
export type SyncStatus = 'synced' | 'pending' | 'conflict';
export type NotificationType = 'new_product' | 'order_update' | 'price_alert' | 'weather_alert';

export interface Profile {
  id: string;
  role: UserRole;
  full_name: string;
  phone?: string;
  whatsapp_number?: string;
  location_district?: string;
  location_sector?: string;
  language_preference: Language;
  is_verified_farmer: boolean;
  whatsapp_sharing_consent: boolean;
  created_at: string;
  updated_at: string;
}

export interface Product {
  id: string;
  farmer_id: string;
  title: string;
  description?: string;
  price: number;
  unit: string;
  quantity_available: number;
  location_district?: string;
  location_sector?: string;
  is_sold_out: boolean;
  image_urls: string[];
  created_at: string;
  updated_at: string;
  sync_status: SyncStatus;
  farmer?: Profile;
}

export interface Order {
  id: string;
  buyer_id: string;
  farmer_id: string;
  product_id: string;
  quantity: number;
  total_price: number;
  status: OrderStatus;
  delivery_location?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
  product?: Product;
  buyer?: Profile;
  farmer?: Profile;
}

export interface Chat {
  id: string;
  buyer_id: string;
  farmer_id: string;
  product_id?: string;
  last_message_at: string;
  created_at: string;
  buyer?: Profile;
  farmer?: Profile;
  product?: Product;
}

export interface Message {
  id: string;
  chat_id: string;
  sender_id: string;
  content: string;
  is_read: boolean;
  created_at: string;
  sender?: Profile;
}

export interface MarketPrice {
  id: string;
  crop_name: string;
  crop_name_rw?: string;
  crop_name_fr?: string;
  crop_name_ar?: string;
  price_per_kg: number;
  source: string;
  district?: string;
  updated_by?: string;
  updated_at: string;
  created_at: string;
}

export interface WeatherData {
  id: string;
  district: string;
  temperature?: number;
  condition?: string;
  humidity?: number;
  rainfall_probability?: number;
  wind_speed?: number;
  forecast_date: string;
  source: string;
  fetched_at: string;
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  type: NotificationType;
  title: string;
  message: string;
  data?: any;
  is_read: boolean;
  created_at: string;
}

export interface SyncQueueItem {
  id: string;
  user_id: string;
  action_type: string;
  entity_type: string;
  entity_id?: string;
  payload: any;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error_message?: string;
  attempts: number;
  created_at: string;
  processed_at?: string;
}

export interface AdminLog {
  id: string;
  admin_id: string;
  action: string;
  target_type?: string;
  target_id?: string;
  details?: any;
  ip_address?: string;
  created_at: string;
}
