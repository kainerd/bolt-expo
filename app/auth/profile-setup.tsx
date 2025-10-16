import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from '@/contexts/AuthContext';
import { useI18n } from '@/contexts/I18nContext';

const RWANDA_DISTRICTS = [
  'Kigali', 'Nyarugenge', 'Gasabo', 'Kicukiro', 'Nyanza', 'Gisagara', 'Nyaruguru',
  'Huye', 'Nyamagabe', 'Ruhango', 'Muhanga', 'Kamonyi', 'Karongi', 'Rutsiro',
  'Rubavu', 'Nyabihu', 'Ngororero', 'Rusizi', 'Nyamasheke', 'Rulindo', 'Gakenke',
  'Musanze', 'Burera', 'Gicumbi', 'Rwamagana', 'Nyagatare', 'Gatsibo', 'Kayonza',
  'Kirehe', 'Ngoma', 'Bugesera',
];

export default function ProfileSetup() {
  const router = useRouter();
  const { profile, updateProfile } = useAuth();
  const { t, changeLanguage, language } = useI18n();

  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [whatsappNumber, setWhatsappNumber] = useState(profile?.whatsapp_number || '');
  const [district, setDistrict] = useState(profile?.location_district || '');
  const [sector, setSector] = useState(profile?.location_sector || '');
  const [selectedLanguage, setSelectedLanguage] = useState(language);
  const [whatsappConsent, setWhatsappConsent] = useState(profile?.whatsapp_sharing_consent || false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!fullName.trim()) {
      Alert.alert(t('common.error'), 'Please enter your full name');
      return;
    }

    try {
      setLoading(true);

      await updateProfile({
        full_name: fullName,
        phone,
        whatsapp_number: whatsappNumber,
        location_district: district,
        location_sector: sector,
        language_preference: selectedLanguage as any,
        whatsapp_sharing_consent: whatsappConsent,
      });

      await changeLanguage(selectedLanguage);

      Alert.alert(t('common.success'), t('profile.profileUpdated'));
      router.replace('/(tabs)');
    } catch (error: any) {
      Alert.alert(t('common.error'), error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('profile.editProfile')}</Text>
      </View>

      <View style={styles.form}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('profile.fullName')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('profile.fullName')}
            value={fullName}
            onChangeText={setFullName}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('profile.phoneNumber')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('profile.phoneNumber')}
            value={phone}
            onChangeText={setPhone}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('profile.whatsappNumber')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('profile.whatsappNumber')}
            value={whatsappNumber}
            onChangeText={setWhatsappNumber}
            keyboardType="phone-pad"
          />
        </View>

        <View style={styles.switchGroup}>
          <Text style={styles.label}>{t('profile.whatsappConsent')}</Text>
          <Switch
            value={whatsappConsent}
            onValueChange={setWhatsappConsent}
            trackColor={{ false: '#d1d5db', true: '#10b981' }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('profile.district')}</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={district}
              onValueChange={setDistrict}
              style={styles.picker}
            >
              <Picker.Item label="Select District" value="" />
              {RWANDA_DISTRICTS.map((d) => (
                <Picker.Item key={d} label={d} value={d} />
              ))}
            </Picker>
          </View>
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('profile.sector')}</Text>
          <TextInput
            style={styles.input}
            placeholder={t('profile.sector')}
            value={sector}
            onChangeText={setSector}
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>{t('profile.language')}</Text>
          <View style={styles.pickerContainer}>
            <Picker
              selectedValue={selectedLanguage}
              onValueChange={setSelectedLanguage}
              style={styles.picker}
            >
              <Picker.Item label="English" value="en" />
              <Picker.Item label="Kinyarwanda" value="rw" />
              <Picker.Item label="Français" value="fr" />
              <Picker.Item label="العربية" value="ar" />
            </Picker>
          </View>
        </View>

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#ffffff" />
          ) : (
            <Text style={styles.submitButtonText}>{t('common.save')}</Text>
          )}
        </TouchableOpacity>
      </View>
    </ScrollView>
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
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#111827',
  },
  form: {
    gap: 20,
  },
  inputGroup: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 12,
    overflow: 'hidden',
  },
  picker: {
    height: 50,
  },
  switchGroup: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  submitButton: {
    backgroundColor: '#10b981',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 16,
  },
  submitButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
