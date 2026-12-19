import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';
import { useLanguageStore } from './features/language/languageStore.js';
import { initTranslations } from './i18n/config.js';
import './shared/styles/palette.css';
import './app/global.css';

const i18n = initTranslations(useLanguageStore.getState().language);
const unsubscribe = useLanguageStore.subscribe(({ language }) => {
    i18n.changeLanguage(language);
});

if (import.meta.hot) import.meta.hot.dispose(unsubscribe);

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
