import zafiro from './sprites/zafiro.png';
import rubi from './sprites/rubi.png';
import esmeralda from './sprites/esmeralda.png';
import pizarra from './sprites/pizarra.png';

const sources = { zafiro, rubi, esmeralda, pizarra };
const aliases = {
    azul: 'zafiro',
    rojo: 'rubi',
    verde: 'esmeralda',
    negro: 'pizarra',
};
const cache = new Map();
const players = new WeakMap();
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

// Cada posicion indica cuantos milisegundos se muestra ese fotograma
// 0 reposo, 1 a 4 ruptura, 5 a 9 flotacion y 10 a 12 reconstruccion
function playback(paint) {
    const ms = [0, 80, 70, 100, 80, 160, 160, 160, 160, 160, 80, 70, 70];
    let frame = 0;
    let active = false;
    let reduced = false;
    let timer;

    function show(next) {
        clearTimeout(timer);
        frame = next;
        paint(frame);
        if (!reduced && frame !== 0) {
            timer = setTimeout(() => {
                // Solo se repite la flotacion mientras el boton siga activo
                if (active) show(frame === 9 ? 5 : frame + 1);
                else show(frame === 12 ? 0 : frame + 1);
            }, ms[frame]);
        }
    }

    function set(value, minimal) {
        if (value === active && minimal === reduced) return;
        active = value;
        reduced = minimal;
        // Con movimiento reducido se muestra un cuadro fijo por estado
        if (reduced) return show(active ? 5 : 0);

        // Si se invierte la accion a mitad de la ruptura o reconstruccion,
        // saltamos al cuadro que mas se parece al que esta en pantalla
        if (active) return show(frame === 10 ? 3 : frame === 11 ? 2 : 1);
        show(frame === 1 ? 0 : frame === 2 ? 11 : 10);
    }
    return { set, redraw: () => paint(frame), stop: () => clearTimeout(timer) };
}

// Calcula cuantas veces repetir el borde original para cubrir el espacio
// entre las esquinas y como repartir los pixeles sobrantes
function segments(length, unit, pattern) {
    // Los botones de icono pueden unir las esquinas sin espacio para el patron
    if (length === 0) return [];
    const fixed = pattern.reduce((v, w, i) => v + (i % 2 ? w : 0), 0);
    if (length < fixed) return [[0, unit, 0, length]];
    const count = Math.max(1, Math.floor((length + unit / 4) / unit));
    const result = [];
    for (let n = 0; n < count; n++) {
        const offset = Math.round((n * length) / count);
        const size = Math.round(((n + 1) * length) / count) - offset;
        // Los indices impares protegen los fragmentos del dibujo
        // Solo los tramos de indice par se estiran o encogen
        const free = unit - fixed;
        let origin = 0,
            dst = offset,
            part = 0;
        pattern.forEach((w, i) => {
            let dest = w;
            if (!(i % 2)) {
                // Redondear los limites compartidos evita huecos entre tramos
                dest =
                    Math.round(((part + w) * (size - fixed)) / free) -
                    Math.round((part * (size - fixed)) / free);
                part += w;
            }
            // Inicio y longitud en el PNG, luego inicio y longitud en el lienzo
            if (dest > 0) result.push([origin, w, dst, dest]);
            origin += w;
            dst += dest;
        });
    }
    return result;
}

// Cada grupo corresponde a una forma: diagonal, inversa y doble
// Sus listas describen los bordes superior, inferior, izquierdo y derecho
// Por ejemplo, en la primera lista se conservan las franjas de 6 y 10 px
const bands = [
    [
        [6, 6, 13, 10, 9],
        [3, 11, 18, 6, 6],
        [4, 7, 5],
        [4, 10, 2],
    ],
    [
        [6, 13, 7, 7, 11],
        [4, 9, 11, 12, 8],
        [6, 8, 2],
        [1, 8, 7],
    ],
    [
        [3, 10, 17, 10, 4],
        [1, 6, 6, 11, 13, 5, 2],
        [5, 5, 6],
        [8, 7, 1],
    ],
];

export function mountPixelButton(button, canvas) {
    // Evita duplicar temporizadores y eventos en el mismo boton
    if (players.has(button)) return players.get(button);
    const context = canvas.getContext('2d');
    let sprite,
        parts = [],
        hover = false,
        touch = false,
        keyboard = false;
    let row = 0;

    // El PNG tiene 13 columnas de animacion y 3 filas de formas
    // Cada cuadro mide 120 por 66 px y comparte los mismos cortes de su fila
    function paint(frame) {
        if (!sprite?.naturalWidth || !parts.length) return;
        context.imageSmoothingEnabled = false;
        context.clearRect(0, 0, canvas.width, canvas.height);
        // drawImage de Canvas 2D recorta x, y, w, h dentro del cuadro
        // y dibuja esa pieza en dx, dy con las dimensiones dw, dh
        for (const [x, y, w, h, dx, dy, dw, dh] of parts) {
            context.drawImage(
                sprite,
                120 * frame + x,
                66 * row + y,
                w,
                h,
                dx,
                dy,
                dw,
                dh,
            );
        }
    }
    const player = playback(paint);

    // El texto determina el espacio del boton en CSS
    // Dividir por la escala --u convierte ese espacio a pixeles del sprite
    function layout() {
        const u =
            parseFloat(getComputedStyle(button).getPropertyValue('--u')) || 2;
        const w = Math.max(76, Math.round(button.clientWidth / u));
        const h = Math.max(66, Math.round(button.clientHeight / u));
        row = { inversa: 1, doble: 2 }[button.dataset.forma] || 0;
        canvas.width = w;
        canvas.height = h;
        const x = w - 38,
            y = h - 25;
        // El marco se divide en nueve piezas: cuatro esquinas, centro y bordes
        // Las esquinas de 38 por 25 px se desplazan sin cambiar de escala
        parts = [
            [0, 0, 38, 25, 0, 0, 38, 25],
            [82, 0, 38, 25, x, 0, 38, 25],
            [0, 41, 38, 25, 0, y, 38, 25],
            [82, 41, 38, 25, x, y, 38, 25],
            // Un pixel de color uniforme rellena todo el centro
            [60, 33, 1, 1, 38, 25, w - 76, h - 50],
        ];
        // Al restar las dos esquinas quedan 44 px de borde horizontal
        // o 16 px de borde vertical en el cuadro original
        for (let i = 0; i < 4; i++) {
            const horizontal = i < 2;
            const ranges = segments(
                horizontal ? w - 76 : h - 50,
                horizontal ? 44 : 16,
                bands[row][i],
            );
            for (const [a, b, d, s] of ranges) {
                if (horizontal)
                    parts.push([
                        38 + a,
                        i === 0 ? 0 : 41,
                        b,
                        25,
                        38 + d,
                        i === 0 ? 0 : y,
                        s,
                        25,
                    ]);
                else
                    parts.push([
                        i === 2 ? 0 : 82,
                        25 + a,
                        38,
                        b,
                        i === 2 ? 0 : x,
                        25 + d,
                        38,
                        s,
                    ]);
            }
        }
        // Al cambiar el texto se conserva el fotograma actual
        player.redraw();
    }

    // Los botones del mismo color comparten una imagen, incluso si usan
    // formas distintas o se encuentran en diferentes fotogramas
    function load() {
        const color = button.dataset.color;
        const key = Object.hasOwn(aliases, color) ? aliases[color] : color;
        const source = Object.hasOwn(sources, key)
            ? sources[key]
            : sources.zafiro;
        if (!cache.has(source)) {
            const image = new Image();
            image.src = source;
            cache.set(source, image);
        }
        sprite = cache.get(source);
        if (sprite.complete) player.redraw();
        else
            sprite.addEventListener('load', player.redraw, {
                once: true,
                signal: events.signal,
            });
    }

    // El cursor, la pulsacion, el foco visible o data-animar activan el efecto
    // Un boton deshabilitado o la pagina oculta lo devuelven al reposo
    function sync() {
        const on =
            hover || touch || keyboard || button.hasAttribute('data-animar');
        player.set(
            !button.disabled && on && !document.hidden,
            reducedMotion.matches,
        );
    }
    const events = new AbortController();
    function on(target, name, fn) {
        target.addEventListener(name, fn, { signal: events.signal });
    }
    on(button, 'pointerenter', (e) => {
        hover = e.pointerType !== 'touch';
        sync();
    });
    on(button, 'pointerleave', () => {
        hover = touch = false;
        sync();
    });
    on(button, 'pointerdown', () => {
        keyboard = false;
        touch = true;
        sync();
    });
    on(button, 'pointerup', () => {
        touch = false;
        sync();
    });
    on(button, 'pointercancel', () => {
        hover = touch = false;
        sync();
    });
    on(button, 'focus', () => {
        keyboard = button.matches(':focus-visible');
        sync();
    });
    on(button, 'blur', () => {
        keyboard = false;
        sync();
    });
    on(reducedMotion, 'change', sync);
    on(document, 'visibilitychange', sync);

    // El navegador avisa si cambia el espacio del boton o sus atributos
    const resize = new ResizeObserver(layout);
    const attrs = new MutationObserver((changes) => {
        if (changes.some((x) => x.attributeName === 'data-color')) load();
        if (changes.some((x) => x.attributeName === 'data-forma')) layout();
        sync();
    });
    resize.observe(button);
    attrs.observe(button, {
        attributes: true,
        attributeFilter: [
            'data-color',
            'data-forma',
            'disabled',
            'data-animar',
        ],
    });

    // React llama a esta funcion al desmontar el boton
    // abort elimina los eventos registrados con el mismo controlador
    function destroy() {
        player.stop();
        resize.disconnect();
        attrs.disconnect();
        events.abort();
        players.delete(button);
    }
    players.set(button, destroy);
    layout();
    load();
    hover = matchMedia('(hover:hover)').matches && button.matches(':hover');
    keyboard = button.matches(':focus-visible');
    sync();
    return destroy;
}
