import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './app/App.jsx';
import { useLanguageStore } from './features/language/languageStore.js';
import { initTranslations } from './i18n/config.js';
import './shared/styles/palette.css';
import './shared/styles/typography.css';
import './shared/styles/effects.css';
import './app/global.css';

initTranslations(useLanguageStore);

createRoot(document.getElementById('root')).render(
    <StrictMode>
        <App />
    </StrictMode>,
);
