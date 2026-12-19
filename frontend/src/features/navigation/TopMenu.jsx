import { useRef, useSyncExternalStore } from 'react';
import { NavLink } from 'react-router-dom';
import UserCircle from '@boxicons/react/UserCircle';
import { useTranslation } from 'react-i18next';
import { PixelButton } from '../../shared/ui/PixelButton/PixelButton.jsx';
import { Dropdown } from '../../shared/ui/Dropdown/Dropdown.jsx';
import { useDropdown } from '../../shared/ui/Dropdown/useDropdown.js';
import { MobileMenu } from './MobileMenu/MobileMenu.jsx';
import { useMenuSections } from './useMenuSections.js';
import './TopMenu.css';

const compactMenu = window.matchMedia(
    '(max-width: 960px), (orientation: portrait) and (max-width: 1280px), (pointer: coarse) and (max-height: 540px)',
);

function subscribe(listener) {
    compactMenu.addEventListener('change', listener);
    return () => compactMenu.removeEventListener('change', listener);
}

function isCompact() {
    return compactMenu.matches;
}

function MenuSection({ section, dropdown, anchorRef }) {
    const { id, path, options, shape, selected, label } = section;

    if (!options) {
        return (
            <PixelButton
                className="top-menu__button"
                as={NavLink}
                to={path}
                onClick={dropdown.close}
            >
                {label}
            </PixelButton>
        );
    }

    return (
        <Dropdown
            variant="attached"
            anchorRef={anchorRef}
            controls={dropdown.bind(id)}
            options={options}
            renderTrigger={(props) => (
                <PixelButton
                    {...props}
                    className="top-menu__button"
                    shape={shape}
                    aria-current={selected ? 'true' : undefined}
                >
                    {label}
                </PixelButton>
            )}
        />
    );
}

function DesktopMenu({ sections }) {
    const headerRef = useRef(null);
    const { t } = useTranslation();
    const dropdown = useDropdown();
    const entries = useMenuSections(sections, dropdown.close);

    return (
        <header ref={headerRef} className="top-menu">
            <h1 className="top-menu__brand">DemonListSV</h1>
            <nav className="top-menu__nav" aria-label={t('menu.label')}>
                {entries.map((section) => (
                    <MenuSection
                        key={section.id}
                        section={section}
                        dropdown={dropdown}
                        anchorRef={headerRef}
                    />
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

export function TopMenu({ sections }) {
    const compact = useSyncExternalStore(subscribe, isCompact);
    return compact ? (
        <MobileMenu sections={sections} />
    ) : (
        <DesktopMenu sections={sections} />
    );
}
