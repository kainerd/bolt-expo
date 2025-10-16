import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { UserCheck, ShoppingBag } from 'lucide-react-native';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { UserRole } from '@/types/database.types';
import { supabase } from '@/lib/supabase';

export default function RoleSelection() {
  const router = useRouter();
  const { user, refreshProfile } = useAuth();
  const { t } = useI18n();
  const [loading, setLoading] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole | null>(null);

  const handleRoleSelection = async (role: UserRole) => {
    if (!user) return;

    try {
      setLoading(true);
      setSelectedRole(role);

      const { error } = await supabase.from('profiles').insert({
        id: user.id,
        role,
        full_name: user.user_metadata?.full_name || user.email || '',
        language_preference: 'en',
      });

      if (error) throw error;

      await refreshProfile();
      router.replace('/auth/profile-setup');
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message);
      setSelectedRole(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('auth.selectRole')}</Text>
      </View>

      <View style={styles.roles}>
        <TouchableOpacity
          style={[
            styles.roleCard,
            selectedRole === 'farmer' && styles.roleCardSelected,
          ]}
          onPress={() => handleRoleSelection('farmer')}
          disabled={loading}
        >
          {loading && selectedRole === 'farmer' ? (
            <ActivityIndicator size="large" color="#10b981" />
          ) : (
            <>
              <View style={styles.roleIcon}>
                <UserCheck size={48} color="#10b981" />
              </View>
              <Text style={styles.roleName}>{t('auth.farmer')}</Text>
              <Text style={styles.roleDesc}>{t('auth.farmerDesc')}</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.roleCard,
            selectedRole === 'buyer' && styles.roleCardSelected,
          ]}
          onPress={() => handleRoleSelection('buyer')}
          disabled={loading}
        >
          {loading && selectedRole === 'buyer' ? (
            <ActivityIndicator size="large" color="#10b981" />
          ) : (
            <>
              <View style={styles.roleIcon}>
                <ShoppingBag size={48} color="#10b981" />
              </View>
              <Text style={styles.roleName}>{t('auth.buyer')}</Text>
              <Text style={styles.roleDesc}>{t('auth.buyerDesc')}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
    padding: 24,
    paddingTop: 60,
  },
  header: {
    marginBottom: 40,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
    textAlign: 'center',
  },
  roles: {
    gap: 20,
  },
  roleCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  roleCardSelected: {
    borderColor: '#10b981',
    backgroundColor: '#f0fdf4',
  },
  roleIcon: {
    marginBottom: 16,
  },
  roleName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  roleDesc: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
});
