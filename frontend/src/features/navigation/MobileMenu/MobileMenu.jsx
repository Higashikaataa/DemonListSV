import { useId, useLayoutEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Menu from '@boxicons/react/Menu';
import X from '@boxicons/react/X';
import ChevronsRight from '@boxicons/react/ChevronsRight';
import UserCircle from '@boxicons/react/UserCircle';
import { useElasticSwipe } from '../../../shared/hooks/elasticSwipe/useElasticSwipe.js';
import { PixelButton } from '../../../shared/ui/PixelButton/PixelButton.jsx';
import { MobileSections } from './MobileSections.jsx';
import { useMenuCooldown } from './useMenuCooldown.js';
import './MobileMenu.css';

const dragLimit = 12;

function MenuDialog({ sections, isWaiting, onDismiss }) {
    const { t } = useTranslation();
    const titleId = useId();
    const dialogRef = useRef(null);
    const [exitOffset, setExitOffset] = useState(null);
    const closing = exitOffset !== null;
    const { dragging, resisting, handlers } = useElasticSwipe({
        limit: dragLimit,
        onSwipe: close,
    });

    useLayoutEffect(() => {
        const dialog = dialogRef.current;
        dialog.showModal();
        return () => dialog.close();
    }, []);

    function close(offset = 0) {
        if (closing || isWaiting()) return;
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            onDismiss();
            return;
        }
        setExitOffset(offset);
    }

    return (
        <dialog
            className="mobile-menu__dialog"
            ref={dialogRef}
            aria-labelledby={titleId}
            data-closing={closing}
            onPointerDownCapture={(event) => {
                if (closing || isWaiting()) event.stopPropagation();
            }}
            onClickCapture={(event) => {
                if (closing || isWaiting()) {
                    event.preventDefault();
                    event.stopPropagation();
                }
            }}
            onCancel={(event) => {
                event.preventDefault();
                close();
            }}
            onClick={(event) => {
                if (event.target === event.currentTarget) close();
            }}
        >
            <div
                className="mobile-menu__sheet"
                data-dragging={dragging ? '' : undefined}
                data-resisting={resisting ? '' : undefined}
                style={{
                    '--drag-limit': `${dragLimit}px`,
                    '--exit-x': `${exitOffset ?? 0}px`,
                }}
                {...handlers}
                onAnimationEnd={(event) => {
                    if (
                        event.animationName === 'menu-exit' &&
                        event.target === event.currentTarget
                    )
                        onDismiss();
                }}
            >
                <div className="mobile-menu__content">
                    <div className="mobile-menu__heading">
                        <h1 id={titleId} className="mobile-menu__brand">
                            DemonListSV
                        </h1>
                        <PixelButton
                            className="mobile-menu__icon"
                            aria-label={t('menu.close')}
                            onClick={() => close()}
                        >
                            <X width={30} height={30} aria-hidden="true" />
                        </PixelButton>
                    </div>
                    <MobileSections
                        sections={sections}
                        onNavigate={() => close()}
                    />
                    <UserCircle
                        className="mobile-menu__profile"
                        role="img"
                        aria-label={t('menu.profile')}
                        width={40}
                        height={40}
                    />
                </div>
                <PixelButton
                    className="mobile-menu__icon mobile-menu__handle"
                    color="pizarra"
                    animated={dragging || exitOffset > 0}
                    aria-label={t('menu.slide')}
                    onClick={() => close()}
                >
                    <ChevronsRight width={32} height={32} aria-hidden="true" />
                </PixelButton>
            </div>
        </dialog>
    );
}

export function MobileMenu({ sections }) {
    const { t } = useTranslation();
    const [open, setOpen] = useState(false);
    const cooldown = useMenuCooldown();

    function showMenu() {
        if (cooldown.isWaiting()) return;
        cooldown.pause();
        setOpen(true);
    }

    function dismissMenu() {
        cooldown.pause();
        setOpen(false);
    }

    return (
        <header className="mobile-menu">
            <PixelButton
                className="mobile-menu__icon"
                aria-label={t('menu.open')}
                aria-expanded={open}
                aria-haspopup="dialog"
                onClick={showMenu}
            >
                <Menu width={30} height={30} aria-hidden="true" />
            </PixelButton>
            {open && (
                <MenuDialog
                    sections={sections}
                    isWaiting={cooldown.isWaiting}
                    onDismiss={dismissMenu}
                />
            )}
        </header>
    );
}
