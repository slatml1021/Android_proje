import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
import AsyncStorage from '@react-native-async-storage/async-storage';
import tr from './translations/tr.json';
import en from './translations/en.json';

export const LANGUAGE_STORAGE_KEY = '@app_language';

const resources = {
  tr: {translation: tr},
  en: {translation: en},
};

i18n.use(initReactI18next).init({
  resources,
  lng: 'tr',
  fallbackLng: 'tr',
  compatibilityJSON: 'v4',
  interpolation: {
    escapeValue: false,
  },
});

export const initLanguage = async () => {
  try {
    const storedLanguage = await AsyncStorage.getItem(LANGUAGE_STORAGE_KEY);

    if (storedLanguage && storedLanguage in resources) {
      await i18n.changeLanguage(storedLanguage);
    }
  } catch {
    // Varsayılan dil kullanılır.
  }
};

export const changeAppLanguage = async (language) => {
  await AsyncStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  await i18n.changeLanguage(language);
};

export default i18n;
