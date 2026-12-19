import { useRef } from 'react';
import { NavLink, useMatch } from 'react-router-dom';
import UserCircle from '@boxicons/react/UserCircle';
import { useTranslation } from 'react-i18next';
import { PixelButton } from '../../shared/ui/PixelButton/PixelButton.jsx';
import { Dropdown } from '../../shared/ui/Dropdown/Dropdown.jsx';
import { useDropdown } from '../../shared/ui/Dropdown/useDropdown.js';
import './TopMenu.css';

function MenuSection({ section, dropdown, anchorRef }) {
    const { t } = useTranslation();
    const { id, path, items, shape } = section;
    const selected = useMatch({ path, end: false });
    const label = t(`menu.${id}`);

    if (!items) {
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
            options={items.map((item) => ({
                id: item.id,
                as: NavLink,
                label: t(`menu.${item.id}`),
                to: item.path,
                onClick: dropdown.close,
            }))}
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

export function TopMenu({ sections }) {
    const headerRef = useRef(null);
    const { t } = useTranslation();
    const dropdown = useDropdown();

    return (
        <header ref={headerRef} className="top-menu">
            <h1 className="top-menu__brand">DemonListSV</h1>
            <nav className="top-menu__nav" aria-label={t('menu.label')}>
                {sections.map((section) => (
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
