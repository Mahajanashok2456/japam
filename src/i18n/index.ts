import * as Localization from 'expo-localization';
import i18n, { changeLanguage, use as applyI18nPlugin } from 'i18next';
import { initReactI18next } from 'react-i18next';
import en from './en.json';
import hi from './hi.json';
import te from './te.json';

const resources = {
  en: { translation: en },
  te: { translation: te },
  hi: { translation: hi },
};

// Detect primary system language if it matches supported languages
const locales = Localization.getLocales();
const deviceLanguage = locales?.[0]?.languageCode;
let initialLanguage = 'en';

if (deviceLanguage === 'te') {
  initialLanguage = 'te';
} else if (deviceLanguage === 'hi') {
  initialLanguage = 'hi';
}

applyI18nPlugin(initReactI18next).init({
  compatibilityJSON: 'v4',
  resources,
  lng: initialLanguage,
  fallbackLng: 'en',
  interpolation: {
    escapeValue: false,
  },
});

export const changeAppLanguage = async (language: 'en' | 'te' | 'hi') => {
  await changeLanguage(language);
};

export default i18n;
