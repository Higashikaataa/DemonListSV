import { useId, useLayoutEffect, useRef } from 'react';
import './Dropdown.css';

function DropdownOption({ as: Option = 'button', label, ...props }) {
    return (
        <Option type={Option === 'button' ? 'button' : undefined} {...props}>
            <span className="dropdown__label">{label}</span>
        </Option>
    );
}

export function Dropdown({
    controls,
    renderTrigger,
    options,
    variant = 'default',
    anchorRef,
}) {
    const id = useId();
    const rootRef = useRef(null);
    const triggerRef = useRef(null);
    const panelRef = useRef(null);
    const { open, onTrigger, container } = controls;

    useLayoutEffect(() => {
        if (!open) return;
        const node = panelRef.current;
        const root = rootRef.current;
        const anchor = anchorRef?.current ?? root;
        // Centra el panel y deja espacio junto a los extremos de la pantalla
        function position() {
            const rect = root.getBoundingClientRect();
            const origin =
                anchor.getBoundingClientRect().left + anchor.clientLeft;
            const top = node.getBoundingClientRect().top;
            const width = node.offsetWidth;
            const limit = document.documentElement.clientWidth - width - 8;
            const left = Math.min(
                limit,
                Math.max(8, rect.left + (rect.width - width) / 2),
            );
            node.style.left = `${Math.round(left) - origin}px`;
            node.style.setProperty(
                '--available',
                `${Math.max(0, window.innerHeight - top - 8)}px`,
            );
        }
        position();
        const observer = new ResizeObserver(position);
        observer.observe(root);
        observer.observe(node);
        observer.observe(anchor);
        window.addEventListener('resize', position);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', position);
        };
    }, [open, anchorRef]);

    return (
        <div
            ref={rootRef}
            className="dropdown"
            data-variant={variant}
            {...container}
            onPointerEnter={(event) =>
                container.onPointerEnter(event, triggerRef.current)
            }
        >
            {renderTrigger({
                ref: triggerRef,
                'aria-expanded': open,
                'aria-controls': id,
                onClick: (event) => onTrigger(event, rootRef.current),
            })}
            <div
                id={id}
                ref={panelRef}
                className="dropdown__clip"
                inert={!open}
            >
                <div className="dropdown__panel">
                    <div className="dropdown__content">
                        {options.map(({ id, ...option }) => (
                            <DropdownOption key={id} {...option} />
                        ))}
                    </div>
                    <span className="dropdown__fragments" aria-hidden="true" />
                </div>
            </div>
        </div>
    );
}
