import { I18n } from 'i18n-js';
import { getLocales } from 'expo-localization';
import AsyncStorage from '@react-native-async-storage/async-storage';

import en from '@/locales/en.json';
import rw from '@/locales/rw.json';
import fr from '@/locales/fr.json';
import ar from '@/locales/ar.json';

const i18n = new I18n({
  en,
  rw,
  fr,
  ar,
});

i18n.enableFallback = true;
i18n.defaultLocale = 'en';

const LANGUAGE_KEY = '@agrosphere:language';

export const initializeLanguage = async () => {
  try {
    const savedLanguage = await AsyncStorage.getItem(LANGUAGE_KEY);
    if (savedLanguage) {
      i18n.locale = savedLanguage;
    } else {
      const deviceLocale = getLocales()[0];
      const deviceLanguage = deviceLocale?.languageCode || 'en';
      i18n.locale = ['en', 'rw', 'fr', 'ar'].includes(deviceLanguage) ? deviceLanguage : 'en';
    }
  } catch (error) {
    i18n.locale = 'en';
  }
};

export const changeLanguage = async (language: string) => {
  try {
    i18n.locale = language;
    await AsyncStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    console.error('Failed to save language preference:', error);
  }
};

export const getCurrentLanguage = () => i18n.locale;

export const isRTL = () => i18n.locale === 'ar';

export default i18n;
