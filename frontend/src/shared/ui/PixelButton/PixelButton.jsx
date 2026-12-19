import { useEffect, useImperativeHandle, useRef } from 'react';
import { mountPixelButton } from './animation.js';
import './PixelButton.css';

export function PixelButton({
    as: Component = 'button',
    ref,
    children,
    color = 'zafiro',
    shape = 'diagonal',
    animated = false,
    type = Component === 'button' ? 'button' : undefined,
    className = '',
    ...props
}) {
    const buttonRef = useRef(null);
    const canvasRef = useRef(null);

    useImperativeHandle(ref, () => buttonRef.current);
    useEffect(
        () => mountPixelButton(buttonRef.current, canvasRef.current),
        [Component],
    );

    return (
        <Component
            {...props}
            ref={buttonRef}
            type={type}
            className={`dsv ${className}`}
            data-color={color}
            data-forma={shape}
            data-animar={animated ? '' : undefined}
        >
            <canvas ref={canvasRef} className="dsv__marco" aria-hidden="true" />
            <span className="dsv__texto">{children}</span>
        </Component>
    );
}
