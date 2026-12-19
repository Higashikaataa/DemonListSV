import { useEffect, useId, useRef } from 'react';
import './Accordion.css';

export function Accordion({
    expanded,
    onToggle,
    renderTrigger,
    revealOnExpand = false,
    children,
}) {
    const id = useId();
    const groupRef = useRef(null);

    useEffect(() => {
        if (!expanded || !revealOnExpand) return;
        const group = groupRef.current;
        const reveal = () =>
            group.scrollIntoView({
                block: 'nearest',
                inline: 'nearest',
                container: 'nearest',
                behavior: 'instant',
            });

        // Acompana el crecimiento sin iniciar otro movimiento al terminar
        const observer = new ResizeObserver(reveal);
        observer.observe(group);
        window.addEventListener('resize', reveal);
        return () => {
            observer.disconnect();
            window.removeEventListener('resize', reveal);
        };
    }, [expanded, revealOnExpand]);

    return (
        <div className="accordion" ref={groupRef}>
            {renderTrigger({
                'aria-expanded': expanded,
                'aria-controls': id,
                onClick: onToggle,
            })}
            <div id={id} className="accordion__panel" inert={!expanded}>
                <div className="accordion__content">{children}</div>
            </div>
        </div>
    );
}
