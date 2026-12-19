import { useEffect, useRef } from 'react';
import { mountPixelButton } from './animation.js';
import './PixelButton.css';

export function PixelButton({
    children,
    color = 'zafiro',
    shape = 'diagonal',
    animated = false,
    type = 'button',
    className = '',
    ...props
}) {
    const buttonRef = useRef(null);

    useEffect(() => mountPixelButton(buttonRef.current), []);

    return (
        <button
            {...props}
            ref={buttonRef}
            type={type}
            className={`dsv ${className}`}
            data-color={color}
            data-forma={shape}
            data-animar={animated ? '' : undefined}
        >
            <canvas className="dsv__marco" aria-hidden="true" />
            <span className="dsv__texto">{children}</span>
        </button>
    );
}
