import React, { createContext, useContext, useEffect, useState } from 'react';
import { I18nManager } from 'react-native';
import i18n, { initializeLanguage, changeLanguage as changeI18nLanguage, isRTL as checkIsRTL } from '@/lib/i18n';

interface I18nContextType {
  t: (key: string, options?: any) => string;
  language: string;
  changeLanguage: (lang: string) => Promise<void>;
  isRTL: boolean;
}

const I18nContext = createContext<I18nContextType>({
  t: () => '',
  language: 'en',
  changeLanguage: async () => {},
  isRTL: false,
});

export const useI18n = () => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useI18n must be used within I18nProvider');
  }
  return context;
};

export const I18nProvider = ({ children }: { children: React.ReactNode }) => {
  const [language, setLanguage] = useState('en');
  const [isRTL, setIsRTL] = useState(false);

  useEffect(() => {
    initializeLanguage().then(() => {
      setLanguage(i18n.locale);
      setIsRTL(checkIsRTL());
      I18nManager.forceRTL(checkIsRTL());
    });
  }, []);

  const changeLanguage = async (lang: string) => {
    await changeI18nLanguage(lang);
    setLanguage(lang);
    const rtl = lang === 'ar';
    setIsRTL(rtl);
    I18nManager.forceRTL(rtl);
  };

  const t = (key: string, options?: any) => {
    return i18n.t(key, options);
  };

  const value = {
    t,
    language,
    changeLanguage,
    isRTL,
  };

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};
