// El eje positivo representa la direccion permitida del gesto
export function advance(offset, delta, limit) {
    if (delta >= 0 || offset + delta >= 0) return offset + delta;
    if (limit <= 0) return 0;

    // La resistencia crece al agotarse el recorrido disponible
    // Al invertir el gesto se recupera el control desde la posicion visible
    const remaining = limit + Math.min(0, offset);
    const pull = -(delta + Math.max(0, offset));
    const free = remaining * Math.exp(-pull / (2 * limit));
    return free < 0.25 ? -limit : free - limit;
}

export function reboundFrames(offset, overshoot) {
    const peak = -Math.sign(offset) * Math.min(overshoot, Math.abs(offset) / 3);
    return [
        { translate: `${offset}px`, offset: 0, easing: 'ease-out' },
        { translate: `${peak}px`, offset: 0.45, easing: 'ease-in-out' },
        { translate: `${-peak / 4}px`, offset: 0.75, easing: 'ease-in-out' },
        { translate: '0px', offset: 1 },
    ];
}
