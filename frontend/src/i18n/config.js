import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './locales/es.json';
import en from './locales/en.json';

export function initTranslations(languageStore) {
    const i18n = createInstance();
    i18n.on('languageChanged', (locale) => {
        document.documentElement.lang = locale;
    });
    i18n.use(initReactI18next).init({
        resources: { es: { translation: es }, en: { translation: en } },
        lng: languageStore.getState().language,
        fallbackLng: 'es',
        supportedLngs: ['es', 'en'],
        initAsync: false,
        interpolation: { escapeValue: false },
    });
    const unsubscribe = languageStore.subscribe(({ language }) => {
        if (language !== i18n.language) i18n.changeLanguage(language);
    });
    if (import.meta.hot) import.meta.hot.dispose(unsubscribe);
    return i18n;
}
