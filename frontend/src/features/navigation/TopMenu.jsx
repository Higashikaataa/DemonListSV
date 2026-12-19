import { useState } from 'react';
import UserCircle from '@boxicons/react/UserCircle';
import { useTranslation } from 'react-i18next';
import { PixelButton } from '../../shared/ui/PixelButton/PixelButton.jsx';
import './TopMenu.css';

const sections = [
    ['list', 'diagonal'],
    ['leaderboard', 'inversa'],
    ['creations', 'doble'],
    ['hallOfFame', 'diagonal'],
    ['activities', 'inversa'],
];

export function TopMenu() {
    const { t } = useTranslation();
    const [current, setCurrent] = useState('list');

    return (
        <header className="top-menu">
            <h1 className="top-menu__brand">DemonListSV</h1>
            <nav className="dsv-menu" aria-label={t('menu.label')}>
                {sections.map(([id, shape]) => (
                    <PixelButton
                        key={id}
                        shape={shape}
                        aria-current={current === id ? 'page' : undefined}
                        onClick={() => setCurrent(id)}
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
