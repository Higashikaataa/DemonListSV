import { useTranslation } from 'react-i18next';
import { PixelButton } from '../../shared/ui/PixelButton/PixelButton.jsx';
import { useLanguageStore } from './languageStore.js';

export function LanguageSwitch() {
    const { t } = useTranslation();
    const language = useLanguageStore((state) => state.language);
    const setLanguage = useLanguageStore((state) => state.setLanguage);
    const target = language === 'es' ? 'en' : 'es';

    return (
        <PixelButton onClick={() => setLanguage(target)}>
            {t('language.switch')}
        </PixelButton>
    );
}
