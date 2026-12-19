import { useEffect, useRef, useState } from 'react';
import { advance, reboundFrames } from './motion.js';

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

export function useElasticSwipe({
    onSwipe,
    direction = 'right',
    limit = 12,
    overshoot = 4,
    duration = 280,
    threshold,
}) {
    const gestureRef = useRef(null);
    const recoveryRef = useRef(null);
    const [phase, setPhase] = useState('idle');
    const sign = direction === 'left' ? -1 : 1;

    useEffect(() => {
        function stop() {
            recoveryRef.current?.cancel();
            recoveryRef.current = null;
        }
        reducedMotion.addEventListener('change', stop);
        return () => {
            reducedMotion.removeEventListener('change', stop);
            stop();
        };
    }, []);

    function start(event) {
        if (!event.isPrimary || event.button !== 0 || gestureRef.current)
            return;
        const panel = event.currentTarget;
        let offset = 0;
        // Congela el retorno donde lo alcanza el dedo, sin saltar al origen
        if (recoveryRef.current) {
            offset = parseFloat(getComputedStyle(panel).translate) || 0;
            recoveryRef.current.cancel();
            recoveryRef.current = null;
            panel.style.translate = `${offset}px`;
        }

        gestureRef.current = {
            id: event.pointerId,
            x: event.clientX,
            y: event.clientY,
            offset: sign * offset,
            phase: 'pending',
        };
    }

    function recover(panel, offset) {
        panel.style.removeProperty('translate');
        if (!offset || reducedMotion.matches) return;

        const resisted = offset < 0;
        const x = sign * offset;
        const frames = resisted
            ? reboundFrames(x, overshoot)
            : [{ translate: `${x}px` }, { translate: '0px' }];
        const animation = panel.animate(frames, {
            duration: resisted ? duration : 240,
            easing: resisted ? 'linear' : 'cubic-bezier(0.22, 0.75, 0.32, 1)',
        });
        recoveryRef.current = animation;
        animation.onfinish = () => {
            if (recoveryRef.current === animation) recoveryRef.current = null;
        };
    }

    function move(event) {
        const gesture = gestureRef.current;
        if (gesture?.id !== event.pointerId) return;
        const panel = event.currentTarget;
        const dx = event.clientX - gesture.x;

        // Los toques y el desplazamiento vertical conservan su comportamiento
        if (gesture.phase === 'pending') {
            const dy = Math.abs(event.clientY - gesture.y);
            if (Math.max(Math.abs(dx), dy) < 8) return;
            if (Math.abs(dx) <= dy) {
                gestureRef.current = null;
                recover(panel, gesture.offset);
                return;
            }
            gesture.threshold =
                threshold ?? Math.min(96, panel.offsetWidth / 4);
            panel.setPointerCapture(event.pointerId);
        }

        gesture.x = event.clientX;
        gesture.offset = advance(gesture.offset, sign * dx, limit);
        const resisting = gesture.offset < 0;
        const nextPhase = resisting ? 'resisting' : 'dragging';
        if (gesture.phase !== nextPhase) {
            gesture.phase = nextPhase;
            setPhase(nextPhase);
        }
        const offset =
            resisting && reducedMotion.matches ? 0 : sign * gesture.offset;
        panel.style.translate = `${offset}px`;
    }

    function finish(event) {
        const gesture = gestureRef.current;
        if (gesture?.id !== event.pointerId) return;
        gestureRef.current = null;
        const panel = event.currentTarget;
        if (gesture.phase === 'pending') {
            if (gesture.offset) recover(panel, gesture.offset);
            return;
        }
        setPhase('idle');
        if (event.type === 'pointerup') {
            const delta = sign * (event.clientX - gesture.x);
            gesture.offset = advance(gesture.offset, delta, limit);
            if (gesture.offset >= gesture.threshold) {
                panel.style.removeProperty('translate');
                onSwipe(sign * gesture.offset);
                return;
            }
        }
        recover(panel, gesture.offset);
    }

    const handlers = {
        onDragStart(event) {
            // El arrastre nativo de los enlaces cancelaria el gesto
            event.preventDefault();
        },
        onPointerDown: start,
        onPointerMove: move,
        onPointerUp: finish,
        onPointerCancel: finish,
        onPointerLeave(event) {
            if (gestureRef.current?.phase === 'pending') finish(event);
        },
        onLostPointerCapture(event) {
            // Ignora la captura que pierde el boton al transferirla al panel
            if (event.target === event.currentTarget) finish(event);
        },
    };

    return {
        dragging: phase !== 'idle',
        resisting: phase === 'resisting',
        handlers,
    };
}
