import { Tabs } from 'expo-router';
import { Hop as Home, ShoppingBag, MessageCircle, User, Package, Settings } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';

export default function TabLayout() {
  const { profile } = useAuth();
  const { t } = useI18n();

  const isFarmer = profile?.role === 'farmer';
  const isBuyer = profile?.role === 'buyer';
  const isAdmin = profile?.role === 'admin';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#10b981',
        tabBarInactiveTintColor: '#9ca3af',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#e5e7eb',
          paddingTop: 8,
          paddingBottom: 8,
          height: 60,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('dashboard.dashboard'),
          tabBarIcon: ({ color, size }) => <Home size={size} color={color} />,
        }}
      />

      {isFarmer && (
        <Tabs.Screen
          name="products"
          options={{
            title: t('products.myProducts'),
            tabBarIcon: ({ color, size }) => <Package size={size} color={color} />,
          }}
        />
      )}

      {isBuyer && (
        <Tabs.Screen
          name="browse"
          options={{
            title: t('products.products'),
            tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} />,
          }}
        />
      )}

      {(isFarmer || isBuyer) && (
        <Tabs.Screen
          name="orders"
          options={{
            title: t('orders.orders'),
            tabBarIcon: ({ color, size }) => <ShoppingBag size={size} color={color} />,
          }}
        />
      )}

      <Tabs.Screen
        name="chat"
        options={{
          title: t('chat.chat'),
          tabBarIcon: ({ color, size }) => <MessageCircle size={size} color={color} />,
        }}
      />

      {isAdmin && (
        <Tabs.Screen
          name="admin"
          options={{
            title: t('admin.admin'),
            tabBarIcon: ({ color, size }) => <Settings size={size} color={color} />,
          }}
        />
      )}

      <Tabs.Screen
        name="profile"
        options={{
          title: t('profile.profile'),
          tabBarIcon: ({ color, size }) => <User size={size} color={color} />,
        }}
      />
    </Tabs>
  );
}
