import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './locales/es.json';
import en from './locales/en.json';

export function initTranslations(language) {
    const i18n = createInstance();
    i18n.on('languageChanged', (locale) => {
        document.documentElement.lang = locale;
    });
    i18n.use(initReactI18next).init({
        resources: { es: { translation: es }, en: { translation: en } },
        lng: language,
        fallbackLng: 'es',
        supportedLngs: ['es', 'en'],
        initAsync: false,
        interpolation: { escapeValue: false },
    });
    return i18n;
}
