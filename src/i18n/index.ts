import i18n from 'i18next';
import LanguageDetector from 'i18next-browser-languagedetector';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
    },
    detection: {
      order: ['querystring', 'navigator'],
      lookupQuerystring: 'lng',
    },
    supportedLngs: ['en'],
    fallbackLng: 'en',
    lng: 'en',
    debug: false,
    // Translations are bundled, so load them synchronously: the static export
    // must render real text, not an empty suspended page
    initAsync: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
