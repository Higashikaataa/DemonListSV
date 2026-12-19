import { NavLink } from 'react-router-dom';
import UserCircle from '@boxicons/react/UserCircle';
import { useTranslation } from 'react-i18next';
import { PixelButton } from '../../shared/ui/PixelButton/PixelButton.jsx';
import './TopMenu.css';

export function TopMenu({ sections }) {
    const { t } = useTranslation();

    return (
        <header className="top-menu">
            <h1 className="top-menu__brand">DemonListSV</h1>
            <nav className="top-menu__nav" aria-label={t('menu.label')}>
                {sections.map(({ id, path, shape }) => (
                    <PixelButton
                        key={id}
                        className="top-menu__button"
                        as={NavLink}
                        to={path}
                        shape={shape}
                    >
                        {t(`menu.${id}`)}
                    </PixelButton>
                ))}
            </nav>
            <UserCircle
                className="top-menu__profile"
                role="img"
                aria-label={t('menu.profile')}
                width={40}
                height={40}
            />
        </header>
    );
}
