import { View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';
import { User, MapPin, Phone, MessageCircle, LogOut, Globe, BadgeCheck } from 'lucide-react-native';

export default function Profile() {
  const router = useRouter();
  const { profile, signOut } = useAuth();
  const { t } = useI18n();

  const handleSignOut = async () => {
    Alert.alert(
      t('auth.signOut'),
      'Are you sure you want to sign out?',
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('auth.signOut'),
          style: 'destructive',
          onPress: async () => {
            try {
              await signOut();
              router.replace('/auth/signin');
            } catch (error: any) {
              Alert.alert(t('common.error'), error.message);
            }
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.avatarContainer}>
          <User size={48} color="#10b981" />
        </View>
        <View style={styles.headerInfo}>
          <Text style={styles.name}>{profile?.full_name}</Text>
          {profile?.is_verified_farmer && (
            <View style={styles.verifiedBadge}>
              <BadgeCheck size={16} color="#10b981" />
              <Text style={styles.verifiedText}>{t('profile.verifiedFarmer')}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.infoSection}>
        {profile?.location_district && (
          <View style={styles.infoItem}>
            <MapPin size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              {profile.location_district}
              {profile.location_sector ? `, ${profile.location_sector}` : ''}
            </Text>
          </View>
        )}

        {profile?.phone && (
          <View style={styles.infoItem}>
            <Phone size={20} color="#6b7280" />
            <Text style={styles.infoText}>{profile.phone}</Text>
          </View>
        )}

        {profile?.whatsapp_number && profile?.whatsapp_sharing_consent && (
          <View style={styles.infoItem}>
            <MessageCircle size={20} color="#6b7280" />
            <Text style={styles.infoText}>{profile.whatsapp_number}</Text>
          </View>
        )}

        {profile?.language_preference && (
          <View style={styles.infoItem}>
            <Globe size={20} color="#6b7280" />
            <Text style={styles.infoText}>
              {profile.language_preference === 'en' && 'English'}
              {profile.language_preference === 'rw' && 'Kinyarwanda'}
              {profile.language_preference === 'fr' && 'Français'}
              {profile.language_preference === 'ar' && 'العربية'}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={styles.actionButton}
          onPress={() => router.push('/auth/profile-setup')}
        >
          <Text style={styles.actionButtonText}>{t('profile.editProfile')}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.actionButton, styles.signOutButton]}
          onPress={handleSignOut}
        >
          <LogOut size={20} color="#ef4444" />
          <Text style={[styles.actionButtonText, styles.signOutText]}>
            {t('auth.signOut')}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#ffffff',
    padding: 24,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  avatarContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#f0fdf4',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerInfo: {
    flex: 1,
    gap: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  verifiedText: {
    fontSize: 14,
    color: '#10b981',
    fontWeight: '600',
  },
  infoSection: {
    backgroundColor: '#ffffff',
    marginTop: 16,
    padding: 20,
    gap: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  infoText: {
    fontSize: 16,
    color: '#374151',
  },
  actions: {
    padding: 16,
    gap: 12,
  },
  actionButton: {
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  actionButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  signOutButton: {
    borderColor: '#fecaca',
    backgroundColor: '#fef2f2',
  },
  signOutText: {
    color: '#ef4444',
  },
});
