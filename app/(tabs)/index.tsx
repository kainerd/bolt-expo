import { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,

  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { supabase } from '@/lib/supabase';
import { Order, MarketPrice, WeatherData } from '@/types/database.types';
import { Package, ShoppingCart, TrendingUp, CloudRain, BadgeCheck } from 'lucide-react-native';

export default function Dashboard() {
  const { profile } = useAuth();
  const { t } = useI18n();

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState({
    productCount: 0,
    orderCount: 0,
    recentOrders: [] as Order[],
  });
  const [marketPrices, setMarketPrices] = useState<MarketPrice[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);

  const fetchDashboardData = useCallback(async () => {
    try {
      if (profile?.role === 'farmer') {
        const { count: productCount } = await supabase
          .from('products')
          .select('*', { count: 'exact', head: true })
          .eq('farmer_id', profile.id);

        const { count: orderCount, data: recentOrders } = await supabase
          .from('orders')
          .select('*, product:products(title), buyer:profiles(full_name)', { count: 'exact' })
          .eq('farmer_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(5);

        setStats({
          productCount: productCount || 0,
          orderCount: orderCount || 0,
          recentOrders: recentOrders || [],
        });
      } else if (profile?.role === 'buyer') {
        const { count: orderCount, data: recentOrders } = await supabase
          .from('orders')
          .select('*, product:products(title), farmer:profiles(full_name)', { count: 'exact' })
          .eq('buyer_id', profile.id)
          .order('created_at', { ascending: false })
          .limit(5);

        setStats({
          productCount: 0,
          orderCount: orderCount || 0,
          recentOrders: recentOrders || [],
        });
      }

      const { data: prices } = await supabase
        .from('market_prices')
        .select('*')
        .order('updated_at', { ascending: false })
        .limit(5);

      setMarketPrices(prices || []);

      if (profile?.location_district) {
        const { data: weatherData } = await supabase
          .from('weather_data')
          .select('*')
          .eq('district', profile.location_district)
          .gte('forecast_date', new Date().toISOString().split('T')[0])
          .order('forecast_date', { ascending: true })
          .limit(1)
          .maybeSingle();

        setWeather(weatherData);
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchDashboardData();
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#10b981" />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
    >
      <View style={styles.header}>
        <Text style={styles.greeting}>{t('dashboard.welcome')}</Text>
        <View style={styles.userInfo}>
          <Text style={styles.userName}>{profile?.full_name}</Text>
          {profile?.is_verified_farmer && (
            <BadgeCheck size={20} color="#10b981" />
          )}
        </View>
      </View>

      {profile?.role === 'farmer' && (
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Package size={24} color="#10b981" />
            <Text style={styles.statValue}>{stats.productCount}</Text>
            <Text style={styles.statLabel}>{t('products.myProducts')}</Text>
          </View>
          <View style={styles.statCard}>
            <ShoppingCart size={24} color="#10b981" />
            <Text style={styles.statValue}>{stats.orderCount}</Text>
            <Text style={styles.statLabel}>{t('orders.orders')}</Text>
          </View>
        </View>
      )}

      {profile?.role === 'buyer' && (
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <ShoppingCart size={24} color="#10b981" />
            <Text style={styles.statValue}>{stats.orderCount}</Text>
            <Text style={styles.statLabel}>{t('orders.myOrders')}</Text>
          </View>
        </View>
      )}

      {weather && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <CloudRain size={20} color="#111827" />
            <Text style={styles.sectionTitle}>{t('weather.weather')}</Text>
          </View>
          <View style={styles.weatherCard}>
            <Text style={styles.weatherTemp}>{weather.temperature}°C</Text>
            <Text style={styles.weatherCondition}>{weather.condition}</Text>
            <View style={styles.weatherDetails}>
              <Text style={styles.weatherDetail}>
                {t('weather.humidity')}: {weather.humidity}%
              </Text>
              <Text style={styles.weatherDetail}>
                {t('weather.rainfall')}: {weather.rainfall_probability}%
              </Text>
            </View>
          </View>
        </View>
      )}

      {marketPrices.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <TrendingUp size={20} color="#111827" />
            <Text style={styles.sectionTitle}>{t('marketPrices.marketPrices')}</Text>
          </View>
          {marketPrices.map((price) => (
            <View key={price.id} style={styles.priceCard}>
              <Text style={styles.priceCrop}>{price.crop_name}</Text>
              <Text style={styles.priceValue}>{price.price_per_kg} RWF/kg</Text>
            </View>
          ))}
        </View>
      )}

      {stats.recentOrders.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{t('dashboard.recentActivity')}</Text>
          {stats.recentOrders.map((order: any) => (
            <View key={order.id} style={styles.orderCard}>
              <Text style={styles.orderProduct}>{order.product?.title}</Text>
              <Text style={styles.orderDetail}>
                {profile?.role === 'farmer'
                  ? `Buyer: ${order.buyer?.full_name}`
                  : `Farmer: ${order.farmer?.full_name}`}
              </Text>
              <View style={styles.orderFooter}>
                <Text style={styles.orderPrice}>{order.total_price} RWF</Text>
                <View
                  style={[
                    styles.statusBadge,
                    order.status === 'confirmed' && styles.statusConfirmed,
                    order.status === 'delivered' && styles.statusDelivered,
                  ]}
                >
                  <Text style={styles.statusText}>{order.status}</Text>
                </View>
              </View>
            </View>
          ))}
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  greeting: {
    fontSize: 16,
    color: '#6b7280',
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  statLabel: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  section: {
    padding: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  weatherCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    gap: 8,
  },
  weatherTemp: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#10b981',
  },
  weatherCondition: {
    fontSize: 18,
    color: '#6b7280',
  },
  weatherDetails: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  weatherDetail: {
    fontSize: 14,
    color: '#6b7280',
  },
  priceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceCrop: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111827',
  },
  priceValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    gap: 8,
  },
  orderProduct: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  orderDetail: {
    fontSize: 14,
    color: '#6b7280',
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 8,
  },
  orderPrice: {
    fontSize: 16,
    fontWeight: '600',
    color: '#10b981',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    backgroundColor: '#fef3c7',
  },
  statusConfirmed: {
    backgroundColor: '#dbeafe',
  },
  statusDelivered: {
    backgroundColor: '#dcfce7',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
    textTransform: 'capitalize',
  },
});
