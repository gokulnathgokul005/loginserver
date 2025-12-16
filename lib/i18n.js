import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enTranslation from '../public/locales/en/translation.json';
import frTranslation from '../public/locales/fr/translation.json';
import hi from '../public/locales/hi/translation.json';
import nl from '../public/locales/nl/translation.json';
import de from  '../public/locales/de/translation.json';


const resources = {
  en: { translation: enTranslation },
  fr: { translation: frTranslation },
  hi: { translation: hi },
  nl: {translation: nl},
  de: {translation: de}
};

if (!i18n.isInitialized) {
  i18n
    .use(initReactI18next)
    .init({
      resources,
      lng: 'en',
      fallbackLng: 'en',
      supportedLngs: ['en', 'fr', 'hi', 'nl', 'de'],
      ns: ['translation'],
      defaultNS: 'translation',
      interpolation: { escapeValue: false },
      react: { useSuspense: false },
    });
}

export default i18n;