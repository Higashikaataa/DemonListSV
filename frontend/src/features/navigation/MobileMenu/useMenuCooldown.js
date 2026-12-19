import { useRef } from 'react';

// Las pulsaciones descartadas no prolongan la espera
export function useMenuCooldown() {
    const readyAtRef = useRef(0);

    function pause() {
        readyAtRef.current = performance.now() + 260;
    }

    function isWaiting() {
        return performance.now() < readyAtRef.current;
    }

    return { pause, isWaiting };
}
