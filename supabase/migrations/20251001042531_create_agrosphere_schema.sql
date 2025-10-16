/*
  # AgroSphere Database Schema - Rwanda Smart Agriculture Platform

  ## Overview
  This migration creates the complete database schema for AgroSphere, a platform connecting
  farmers and buyers in Rwanda with real-time updates, multilingual support, and offline-first capabilities.

  ## 1. New Tables

  ### `profiles`
  User profile information extending Supabase auth.users
  - `id` (uuid, primary key) - References auth.users(id)
  - `role` (text) - User role: 'farmer', 'buyer', or 'admin'
  - `full_name` (text) - User's full name
  - `phone` (text) - Phone number (encrypted at application layer)
  - `whatsapp_number` (text, optional) - WhatsApp contact (encrypted at application layer)
  - `location_district` (text) - District in Rwanda
  - `location_sector` (text) - Sector within district
  - `language_preference` (text) - UI language: 'en', 'rw', 'fr', 'ar'
  - `is_verified_farmer` (boolean) - Admin-controlled verification badge
  - `whatsapp_sharing_consent` (boolean) - User consent for sharing WhatsApp number
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last profile update timestamp

  ### `products`
  Agricultural products listed by farmers
  - `id` (uuid, primary key)
  - `farmer_id` (uuid) - References profiles(id)
  - `title` (text) - Product name
  - `description` (text) - Detailed description
  - `price` (decimal) - Price per unit in RWF
  - `unit` (text) - Unit of measurement (kg, bag, etc.)
  - `quantity_available` (decimal) - Available quantity
  - `location_district` (text) - Product location district
  - `location_sector` (text) - Product location sector
  - `is_sold_out` (boolean) - Availability status
  - `image_urls` (text[]) - Array of product image URLs
  - `created_at` (timestamptz) - Listing creation time
  - `updated_at` (timestamptz) - Last update time
  - `sync_status` (text) - Offline sync status: 'synced', 'pending', 'conflict'

  ### `orders`
  Purchase orders from buyers to farmers
  - `id` (uuid, primary key)
  - `buyer_id` (uuid) - References profiles(id)
  - `farmer_id` (uuid) - References profiles(id)
  - `product_id` (uuid) - References products(id)
  - `quantity` (decimal) - Ordered quantity
  - `total_price` (decimal) - Total order price in RWF
  - `status` (text) - Order status: 'pending', 'confirmed', 'delivered', 'cancelled'
  - `delivery_location` (text) - Delivery address
  - `notes` (text, optional) - Order notes
  - `created_at` (timestamptz) - Order placement time
  - `updated_at` (timestamptz) - Last status update time

  ### `chats`
  Chat rooms between buyers and farmers
  - `id` (uuid, primary key)
  - `buyer_id` (uuid) - References profiles(id)
  - `farmer_id` (uuid) - References profiles(id)
  - `product_id` (uuid, optional) - References products(id) if chat is about specific product
  - `last_message_at` (timestamptz) - Timestamp of last message
  - `created_at` (timestamptz) - Chat creation time

  ### `messages`
  Individual chat messages
  - `id` (uuid, primary key)
  - `chat_id` (uuid) - References chats(id)
  - `sender_id` (uuid) - References profiles(id)
  - `content` (text) - Message text
  - `is_read` (boolean) - Read status
  - `created_at` (timestamptz) - Message timestamp

  ### `market_prices`
  Current market prices for various crops
  - `id` (uuid, primary key)
  - `crop_name` (text) - Name of crop (in English)
  - `crop_name_rw` (text) - Name in Kinyarwanda
  - `crop_name_fr` (text) - Name in French
  - `crop_name_ar` (text) - Name in Arabic
  - `price_per_kg` (decimal) - Current price per kg in RWF
  - `source` (text) - Data source: 'NAEB', 'MINAGRI', 'manual', etc.
  - `district` (text, optional) - Specific district (null for national average)
  - `updated_by` (uuid, optional) - References profiles(id) for manual updates
  - `updated_at` (timestamptz) - Last price update time
  - `created_at` (timestamptz) - Price entry creation time

  ### `weather_data`
  Cached weather information
  - `id` (uuid, primary key)
  - `district` (text) - District name
  - `temperature` (decimal) - Temperature in Celsius
  - `condition` (text) - Weather condition description
  - `humidity` (decimal) - Humidity percentage
  - `rainfall_probability` (decimal) - Rain probability percentage
  - `wind_speed` (decimal) - Wind speed in km/h
  - `forecast_date` (date) - Date of forecast
  - `source` (text) - API source: 'rwanda_met', 'openweather'
  - `fetched_at` (timestamptz) - When data was fetched
  - `created_at` (timestamptz) - Record creation time

  ### `notifications`
  Push notifications sent to users
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles(id)
  - `type` (text) - Notification type: 'new_product', 'order_update', 'price_alert', 'weather_alert'
  - `title` (text) - Notification title
  - `message` (text) - Notification body
  - `data` (jsonb, optional) - Additional structured data
  - `is_read` (boolean) - Read status
  - `created_at` (timestamptz) - Notification creation time

  ### `sync_queue`
  Offline actions waiting to be synchronized
  - `id` (uuid, primary key)
  - `user_id` (uuid) - References profiles(id)
  - `action_type` (text) - Type of action: 'create_product', 'update_product', 'delete_product'
  - `entity_type` (text) - Entity affected: 'product', 'order', etc.
  - `entity_id` (uuid, optional) - ID of affected entity
  - `payload` (jsonb) - Action payload data
  - `status` (text) - Sync status: 'pending', 'processing', 'completed', 'failed'
  - `error_message` (text, optional) - Error details if sync failed
  - `attempts` (integer) - Number of sync attempts
  - `created_at` (timestamptz) - Queue entry creation time
  - `processed_at` (timestamptz, optional) - When sync was processed

  ### `admin_logs`
  Audit trail for admin actions
  - `id` (uuid, primary key)
  - `admin_id` (uuid) - References profiles(id)
  - `action` (text) - Action performed
  - `target_type` (text) - Type of entity acted upon
  - `target_id` (uuid, optional) - ID of affected entity
  - `details` (jsonb) - Additional action details
  - `ip_address` (text) - IP address of admin
  - `created_at` (timestamptz) - Action timestamp

  ## 2. Security - Row Level Security (RLS)

  All tables have RLS enabled with restrictive policies:
  - Users can only access their own data
  - Farmers can manage their own products
  - Buyers can view all products but only manage their own orders
  - Chat participants can only see their own conversations
  - Admin role has elevated privileges for moderation
  - Market prices and weather data are publicly readable
  - Only admins can modify market prices

  ## 3. Indexes

  Performance indexes on frequently queried columns:
  - Product searches (title, district, is_sold_out)
  - Order lookups (buyer_id, farmer_id, status)
  - Chat queries (buyer_id, farmer_id, last_message_at)
  - Real-time updates (updated_at columns)
  - Weather data (district, forecast_date)

  ## 4. Functions & Triggers

  - `update_updated_at_column()` - Automatically updates updated_at timestamp
  - Applied to: profiles, products, orders, market_prices

  ## 5. Important Notes

  - All sensitive fields (phone, whatsapp_number) should be encrypted at application layer
  - Google OAuth is primary authentication method
  - Admin accounts require Google login only
  - Offline sync queue ensures data integrity during low connectivity
  - Real-time subscriptions enabled for products, orders, chats, messages, market_prices
  - Translation data stored in market_prices for multilingual support
*/

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================================================
-- PROFILES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS profiles (
    id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role text NOT NULL CHECK (role IN ('farmer', 'buyer', 'admin')),
    full_name text NOT NULL,
    phone text,
    whatsapp_number text,
    location_district text,
    location_sector text,
    language_preference text NOT NULL DEFAULT 'en' CHECK (language_preference IN ('en', 'rw', 'fr', 'ar')),
    is_verified_farmer boolean DEFAULT false,
    whatsapp_sharing_consent boolean DEFAULT false,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own profile"
    ON profiles FOR SELECT
    TO authenticated
    USING (auth.uid() = id);

CREATE POLICY "Users can update own profile"
    ON profiles FOR UPDATE
    TO authenticated
    USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
    ON profiles FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
    ON profiles FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

CREATE POLICY "Admins can update all profiles"
    ON profiles FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

CREATE TRIGGER update_profiles_updated_at
    BEFORE UPDATE ON profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- PRODUCTS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS products (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    farmer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    title text NOT NULL,
    description text,
    price decimal(10, 2) NOT NULL CHECK (price >= 0),
    unit text NOT NULL,
    quantity_available decimal(10, 2) NOT NULL DEFAULT 0 CHECK (quantity_available >= 0),
    location_district text,
    location_sector text,
    is_sold_out boolean DEFAULT false,
    image_urls text[] DEFAULT '{}',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    sync_status text DEFAULT 'synced' CHECK (sync_status IN ('synced', 'pending', 'conflict'))
);

ALTER TABLE products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view available products"
    ON products FOR SELECT
    TO authenticated
    USING (NOT is_sold_out OR farmer_id = auth.uid());

CREATE POLICY "Farmers can insert own products"
    ON products FOR INSERT
    TO authenticated
    WITH CHECK (
        farmer_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'farmer'
        )
    );

CREATE POLICY "Farmers can update own products"
    ON products FOR UPDATE
    TO authenticated
    USING (farmer_id = auth.uid())
    WITH CHECK (farmer_id = auth.uid());

CREATE POLICY "Farmers can delete own products"
    ON products FOR DELETE
    TO authenticated
    USING (farmer_id = auth.uid());

CREATE INDEX idx_products_farmer_id ON products(farmer_id);
CREATE INDEX idx_products_title ON products USING gin(to_tsvector('english', title));
CREATE INDEX idx_products_district ON products(location_district);
CREATE INDEX idx_products_sold_out ON products(is_sold_out);
CREATE INDEX idx_products_updated_at ON products(updated_at DESC);

CREATE TRIGGER update_products_updated_at
    BEFORE UPDATE ON products
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- ORDERS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS orders (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    farmer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    product_id uuid NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    quantity decimal(10, 2) NOT NULL CHECK (quantity > 0),
    total_price decimal(10, 2) NOT NULL CHECK (total_price >= 0),
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'confirmed', 'delivered', 'cancelled')),
    delivery_location text,
    notes text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
);

ALTER TABLE orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Buyers can view own orders"
    ON orders FOR SELECT
    TO authenticated
    USING (buyer_id = auth.uid());

CREATE POLICY "Farmers can view orders for their products"
    ON orders FOR SELECT
    TO authenticated
    USING (farmer_id = auth.uid());

CREATE POLICY "Buyers can create orders"
    ON orders FOR INSERT
    TO authenticated
    WITH CHECK (
        buyer_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'buyer'
        )
    );

CREATE POLICY "Farmers can update order status"
    ON orders FOR UPDATE
    TO authenticated
    USING (farmer_id = auth.uid())
    WITH CHECK (farmer_id = auth.uid());

CREATE POLICY "Buyers can cancel own orders"
    ON orders FOR UPDATE
    TO authenticated
    USING (buyer_id = auth.uid() AND status = 'pending')
    WITH CHECK (buyer_id = auth.uid() AND status = 'cancelled');

CREATE INDEX idx_orders_buyer_id ON orders(buyer_id);
CREATE INDEX idx_orders_farmer_id ON orders(farmer_id);
CREATE INDEX idx_orders_product_id ON orders(product_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_orders_created_at ON orders(created_at DESC);

CREATE TRIGGER update_orders_updated_at
    BEFORE UPDATE ON orders
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- CHATS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS chats (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    buyer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    farmer_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    product_id uuid REFERENCES products(id) ON DELETE SET NULL,
    last_message_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    UNIQUE(buyer_id, farmer_id, product_id)
);

ALTER TABLE chats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chat participants can view chat"
    ON chats FOR SELECT
    TO authenticated
    USING (buyer_id = auth.uid() OR farmer_id = auth.uid());

CREATE POLICY "Buyers can create chats"
    ON chats FOR INSERT
    TO authenticated
    WITH CHECK (buyer_id = auth.uid());

CREATE INDEX idx_chats_buyer_id ON chats(buyer_id);
CREATE INDEX idx_chats_farmer_id ON chats(farmer_id);
CREATE INDEX idx_chats_last_message_at ON chats(last_message_at DESC);

-- ============================================================================
-- MESSAGES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS messages (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id uuid NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    sender_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    content text NOT NULL,
    is_read boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Chat participants can view messages"
    ON messages FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM chats
            WHERE chats.id = messages.chat_id
            AND (chats.buyer_id = auth.uid() OR chats.farmer_id = auth.uid())
        )
    );

CREATE POLICY "Chat participants can send messages"
    ON messages FOR INSERT
    TO authenticated
    WITH CHECK (
        sender_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM chats
            WHERE chats.id = messages.chat_id
            AND (chats.buyer_id = auth.uid() OR chats.farmer_id = auth.uid())
        )
    );

CREATE POLICY "Message recipients can mark as read"
    ON messages FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM chats
            WHERE chats.id = messages.chat_id
            AND (chats.buyer_id = auth.uid() OR chats.farmer_id = auth.uid())
            AND sender_id != auth.uid()
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM chats
            WHERE chats.id = messages.chat_id
            AND (chats.buyer_id = auth.uid() OR chats.farmer_id = auth.uid())
        )
    );

CREATE INDEX idx_messages_chat_id ON messages(chat_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);

-- ============================================================================
-- MARKET_PRICES TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS market_prices (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    crop_name text NOT NULL,
    crop_name_rw text,
    crop_name_fr text,
    crop_name_ar text,
    price_per_kg decimal(10, 2) NOT NULL CHECK (price_per_kg >= 0),
    source text NOT NULL,
    district text,
    updated_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
    updated_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now()
);

ALTER TABLE market_prices ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view market prices"
    ON market_prices FOR SELECT
    TO authenticated
    USING (true);

CREATE POLICY "Admins can insert market prices"
    ON market_prices FOR INSERT
    TO authenticated
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

CREATE POLICY "Admins can update market prices"
    ON market_prices FOR UPDATE
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

CREATE INDEX idx_market_prices_crop_name ON market_prices(crop_name);
CREATE INDEX idx_market_prices_district ON market_prices(district);
CREATE INDEX idx_market_prices_updated_at ON market_prices(updated_at DESC);

CREATE TRIGGER update_market_prices_updated_at
    BEFORE UPDATE ON market_prices
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ============================================================================
-- WEATHER_DATA TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS weather_data (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    district text NOT NULL,
    temperature decimal(5, 2),
    condition text,
    humidity decimal(5, 2),
    rainfall_probability decimal(5, 2),
    wind_speed decimal(5, 2),
    forecast_date date NOT NULL,
    source text NOT NULL,
    fetched_at timestamptz DEFAULT now(),
    created_at timestamptz DEFAULT now(),
    UNIQUE(district, forecast_date, source)
);

ALTER TABLE weather_data ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view weather data"
    ON weather_data FOR SELECT
    TO authenticated
    USING (true);

CREATE INDEX idx_weather_data_district ON weather_data(district);
CREATE INDEX idx_weather_data_forecast_date ON weather_data(forecast_date);
CREATE INDEX idx_weather_data_fetched_at ON weather_data(fetched_at DESC);

-- ============================================================================
-- NOTIFICATIONS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS notifications (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    type text NOT NULL CHECK (type IN ('new_product', 'order_update', 'price_alert', 'weather_alert')),
    title text NOT NULL,
    message text NOT NULL,
    data jsonb,
    is_read boolean DEFAULT false,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
    ON notifications FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
    ON notifications FOR UPDATE
    TO authenticated
    USING (user_id = auth.uid())
    WITH CHECK (user_id = auth.uid());

CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_notifications_created_at ON notifications(created_at DESC);

-- ============================================================================
-- SYNC_QUEUE TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS sync_queue (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action_type text NOT NULL CHECK (action_type IN ('create_product', 'update_product', 'delete_product')),
    entity_type text NOT NULL,
    entity_id uuid,
    payload jsonb NOT NULL,
    status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    error_message text,
    attempts integer DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    processed_at timestamptz
);

ALTER TABLE sync_queue ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own sync queue"
    ON sync_queue FOR SELECT
    TO authenticated
    USING (user_id = auth.uid());

CREATE POLICY "Users can insert into sync queue"
    ON sync_queue FOR INSERT
    TO authenticated
    WITH CHECK (user_id = auth.uid());

CREATE INDEX idx_sync_queue_user_id ON sync_queue(user_id);
CREATE INDEX idx_sync_queue_status ON sync_queue(status);
CREATE INDEX idx_sync_queue_created_at ON sync_queue(created_at);

-- ============================================================================
-- ADMIN_LOGS TABLE
-- ============================================================================

CREATE TABLE IF NOT EXISTS admin_logs (
    id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
    action text NOT NULL,
    target_type text,
    target_id uuid,
    details jsonb,
    ip_address text,
    created_at timestamptz DEFAULT now()
);

ALTER TABLE admin_logs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can view all logs"
    ON admin_logs FOR SELECT
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

CREATE POLICY "Admins can insert logs"
    ON admin_logs FOR INSERT
    TO authenticated
    WITH CHECK (
        admin_id = auth.uid() AND
        EXISTS (
            SELECT 1 FROM profiles
            WHERE profiles.id = auth.uid() AND profiles.role = 'admin'
        )
    );

CREATE INDEX idx_admin_logs_admin_id ON admin_logs(admin_id);
CREATE INDEX idx_admin_logs_created_at ON admin_logs(created_at DESC);
CREATE INDEX idx_admin_logs_action ON admin_logs(action);