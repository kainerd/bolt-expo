# AgroSphere - Rwanda's Smart Agriculture Platform

A comprehensive mobile and web application connecting farmers and buyers in Rwanda, built with Expo, React Native, and Supabase.

## Features Implemented

### ✅ Core Infrastructure

1. **Database Schema (Supabase)**
   - Complete PostgreSQL schema with 10+ tables
   - Row Level Security (RLS) policies for all tables
   - Real-time subscriptions enabled
   - Tables: profiles, products, orders, chats, messages, market_prices, weather_data, notifications, sync_queue, admin_logs

2. **Authentication System**
   - Google OAuth2 integration (primary method)
   - Phone/OTP fallback authentication
   - Role-based access control (Farmer, Buyer, Admin)
   - Secure token storage with expo-secure-store
   - Session management with auto-refresh

3. **Multilingual Support**
   - 4 languages: English, Kinyarwanda, French, Arabic
   - RTL (Right-to-Left) support for Arabic
   - i18n-js integration with context provider
   - Complete translations for all UI text

4. **Navigation**
   - Tab-based navigation structure
   - Role-specific tab visibility
   - Protected routes
   - Deep linking support

5. **User Management**
   - Profile creation and editing
   - Role selection (Farmer/Buyer)
   - Location settings (District/Sector)
   - Language preference
   - WhatsApp contact consent

6. **Dashboard**
   - Role-specific dashboards
   - Real-time statistics
   - Weather information display
   - Market prices display
   - Recent activity feed

## Architecture

```
project/
├── app/                    # Expo Router app directory
│   ├── _layout.tsx        # Root layout with providers
│   ├── index.tsx          # Initial route/splash
│   ├── auth/              # Authentication screens
│   │   ├── signin.tsx     # Google + Phone/OTP login
│   │   ├── role-selection.tsx
│   │   └── profile-setup.tsx
│   └── (tabs)/            # Main app tabs
│       ├── index.tsx      # Dashboard
│       ├── products.tsx   # Farmer products (placeholder)
│       ├── browse.tsx     # Buyer browsing (placeholder)
│       ├── orders.tsx     # Order management (placeholder)
│       ├── chat.tsx       # Messaging (placeholder)
│       ├── admin.tsx      # Admin panel (placeholder)
│       └── profile.tsx    # User profile
├── contexts/
│   ├── AuthContext.tsx    # Authentication state
│   └── I18nContext.tsx    # Internationalization
├── lib/
│   ├── supabase.ts        # Supabase client
│   └── i18n.ts            # i18n configuration
├── locales/               # Translation files
│   ├── en.json
│   ├── rw.json
│   ├── fr.json
│   └── ar.json
└── types/
    └── database.types.ts  # TypeScript types
```

## Environment Variables

```env
EXPO_PUBLIC_SUPABASE_URL=your_supabase_url
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## Database Security

All tables have Row Level Security (RLS) enabled:

- **Profiles**: Users can view/edit own profile, admins can view all
- **Products**: Public read for available products, farmers manage own
- **Orders**: Buyers see own orders, farmers see orders for their products
- **Chats/Messages**: Only participants can access
- **Market Prices**: Public read, admin-only write
- **Weather Data**: Public read

## Features To Implement

### High Priority

1. **Product Management (Farmer)**
   - Add/edit/delete products with images
   - Image upload to Supabase Storage
   - Product stock management
   - Mark products as sold out
   - Offline queue for product edits

2. **Product Browsing (Buyer)**
   - Product listing with search
   - Filters (crop type, location, price range)
   - Real-time product updates
   - Product detail view
   - WhatsApp contact integration

3. **Order Management**
   - Place orders (buyer)
   - Order status tracking
   - Confirm/deliver orders (farmer)
   - Order history
   - Real-time order updates

4. **Chat System**
   - Real-time messaging
   - Chat list
   - Product-specific chats
   - Message notifications
   - Read receipts

5. **WhatsApp Integration**
   - "Message on WhatsApp" buttons
   - Pre-filled messages with product details
   - Optional WhatsApp sharing

### Medium Priority

6. **Weather Integration**
   - Rwanda Meteorology API integration
   - OpenWeather fallback
   - District-specific forecasts
   - Weather alerts
   - Caching strategy

7. **Market Prices**
   - NAEB/MINAGRI data integration
   - Admin price management UI
   - Real-time price updates
   - Price history
   - Price alerts for users

8. **Offline Support**
   - Offline product editing (farmers)
   - Sync queue processing
   - Conflict resolution
   - Network status detection
   - Background sync

9. **Notifications**
   - Push notification setup (expo-notifications)
   - New product notifications
   - Order status updates
   - Price alerts
   - Weather alerts
   - SMS fallback (Africa's Talking/Twilio)

10. **Admin Dashboard**
    - User management
    - Farmer verification
    - Account suspension
    - Listing moderation
    - Analytics dashboard
    - Emergency alerts

### Lower Priority

11. **Advanced Features**
    - User ratings/reviews
    - Product favorites
    - Search history
    - Price trends
    - Sales analytics
    - Payment integration (M-Pesa Phase 2)

## Security Features

- HTTPS enforced
- OAuth2 authentication
- Role-based access control
- RLS at database level
- Secure token storage
- Input validation
- Parameterized queries
- Rate limiting (to be implemented)

## Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Type check
npm run typecheck

# Build for web
npm run build:web
```

## Next Steps

1. **Image Upload**: Implement Supabase Storage for product images
2. **Real-time Subscriptions**: Add product/order/message subscriptions
3. **Weather API**: Integrate Rwanda Meteorology API
4. **Market Prices**: Implement data ingestion from NAEB/MINAGRI
5. **Push Notifications**: Set up expo-notifications
6. **Offline Sync**: Implement sync queue processing
7. **Admin Features**: Build out admin dashboard
8. **Testing**: Add unit, integration, and E2E tests
9. **CI/CD**: Set up automated testing and deployment
10. **Monitoring**: Integrate Sentry for error tracking

## Important Notes

- Google OAuth must be configured in Supabase dashboard
- Phone OTP requires SMS provider configuration (Twilio/Africa's Talking)
- Rwanda Meteorology API access needs to be arranged
- NAEB/MINAGRI data sources need to be identified
- Production deployment requires SSL certificates
- Admin IP allowlist should be configured for production

## Contributing

This is a production-grade platform with comprehensive security and maintainability requirements. All contributions should follow:

- Clean code principles
- TypeScript strict mode
- RLS policies for all database access
- Comprehensive error handling
- Proper translation coverage
- Mobile-first responsive design

## License

Proprietary - AgroSphere Rwanda 2025
