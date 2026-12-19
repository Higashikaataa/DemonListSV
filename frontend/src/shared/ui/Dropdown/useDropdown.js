import { useCallback, useEffect, useRef, useState } from 'react';

const closeDelay = 500;
const hoverClickGrace = 700;

export function useDropdown() {
    const [openId, setOpenId] = useState(null);
    const activeRef = useRef(null);
    const timerRef = useRef(null);

    const cancelClose = useCallback(() => {
        clearTimeout(timerRef.current);
        timerRef.current = null;
    }, []);

    const close = useCallback(() => {
        cancelClose();
        const current = activeRef.current;
        activeRef.current = null;
        setOpenId(null);
        if (current?.root.contains(document.activeElement)) {
            current.trigger.focus({ preventScroll: true });
        }
    }, [cancelClose]);

    useEffect(() => {
        if (!openId) return;
        const events = new AbortController();
        const options = { signal: events.signal, capture: true };
        document.addEventListener(
            'click',
            (event) => {
                if (!activeRef.current?.root.contains(event.target)) close();
            },
            options,
        );
        document.addEventListener(
            'keydown',
            (event) => {
                if (event.key === 'Escape') {
                    event.preventDefault();
                    close();
                }
            },
            options,
        );
        return () => {
            events.abort();
            cancelClose();
        };
    }, [openId, close, cancelClose]);

    function open(id, root, trigger, hover) {
        cancelClose();
        if (activeRef.current?.id === id) return;
        activeRef.current = {
            id,
            root,
            trigger,
            pointer: hover,
            keyboard: !hover && trigger.matches(':focus-visible'),
            openedAt: hover ? performance.now() : null,
        };
        setOpenId(id);
    }

    function scheduleClose(current) {
        if (current.pointer || current.keyboard) return;
        cancelClose();
        timerRef.current = setTimeout(close, closeDelay);
    }

    function bind(id) {
        function currentPanel() {
            return activeRef.current?.id === id ? activeRef.current : null;
        }

        return {
            open: openId === id,
            onTrigger(event, root) {
                const current = currentPanel();
                const button = event.currentTarget;
                if (!current) {
                    open(id, root, button, false);
                    return;
                }
                // Un clic rapido tras entrar con el cursor mantiene abierto el panel
                if (
                    current.openedAt !== null &&
                    performance.now() - current.openedAt < hoverClickGrace
                ) {
                    cancelClose();
                    return;
                }
                close();
            },
            container: {
                onPointerEnter(event, trigger) {
                    if (event.pointerType === 'touch') return;
                    const root = event.currentTarget;
                    const current = currentPanel();
                    if (current) {
                        current.pointer = true;
                        cancelClose();
                        return;
                    }
                    open(id, root, trigger, true);
                },
                onPointerLeave(event) {
                    const current = currentPanel();
                    if (!current || event.pointerType === 'touch') return;
                    current.pointer = false;
                    scheduleClose(current);
                },
                onFocus(event) {
                    const current = currentPanel();
                    if (!current) return;
                    current.keyboard = event.target.matches(':focus-visible');
                    cancelClose();
                },
                onBlur(event) {
                    const current = currentPanel();
                    if (
                        !current ||
                        !current.keyboard ||
                        current.root.contains(event.relatedTarget)
                    )
                        return;
                    current.keyboard = false;
                    scheduleClose(current);
                },
                onKeyDown() {
                    const current = currentPanel();
                    if (!current) return;
                    current.keyboard = true;
                    cancelClose();
                },
            },
        };
    }

    return { bind, close };
}
