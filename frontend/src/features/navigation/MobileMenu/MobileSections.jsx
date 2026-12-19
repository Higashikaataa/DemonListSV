import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import ChevronDown from '@boxicons/react/ChevronDown';
import { Accordion } from '../../../shared/ui/Accordion/Accordion.jsx';
import { PixelButton } from '../../../shared/ui/PixelButton/PixelButton.jsx';
import { PixelOptions } from '../../../shared/ui/PixelOptions/PixelOptions.jsx';
import { useMenuSections } from '../useMenuSections.js';
import { useMenuCooldown } from './useMenuCooldown.js';

export function MobileSections({ sections, onNavigate }) {
    const { t } = useTranslation();
    const entries = useMenuSections(sections, onNavigate);
    const [expanded, setExpanded] = useState(
        () => entries.find((entry) => entry.selected && entry.options)?.id,
    );
    const [pulse, setPulse] = useState(null);
    const cooldown = useMenuCooldown();

    // Una apertura reproduce la ruptura y un ciclo de flotacion
    useEffect(() => {
        if (!pulse) return;
        const timer = setTimeout(() => setPulse(null), 1130);
        return () => clearTimeout(timer);
    }, [pulse]);

    function toggle(id) {
        if (cooldown.isWaiting()) return;
        cooldown.pause();
        const next = expanded === id ? null : id;
        setExpanded(next);
        setPulse(next);
    }

    return (
        <nav className="mobile-menu__nav" aria-label={t('menu.label')}>
            {entries.map(({ id, path, shape, label, selected, options }) => {
                const button = {
                    className: 'mobile-menu__button',
                    shape,
                    animated: selected || pulse === id,
                };

                if (!options) {
                    return (
                        <PixelButton
                            key={id}
                            {...button}
                            as={NavLink}
                            to={path}
                            onClick={onNavigate}
                        >
                            {label}
                        </PixelButton>
                    );
                }

                const open = expanded === id;
                return (
                    <Accordion
                        key={id}
                        expanded={open}
                        revealOnExpand
                        onToggle={() => toggle(id)}
                        renderTrigger={(props) => (
                            <PixelButton
                                {...button}
                                {...props}
                                aria-current={selected ? 'true' : undefined}
                            >
                                <span className="mobile-menu__label">
                                    {label}
                                    <ChevronDown
                                        className="mobile-menu__chevron"
                                        width={22}
                                        height={22}
                                        aria-hidden="true"
                                    />
                                </span>
                            </PixelButton>
                        )}
                    >
                        <PixelOptions
                            options={options}
                            animated={open}
                            highlightCurrent
                        />
                    </Accordion>
                );
            })}
        </nav>
    );
}
