# Directrices de DemonListSV

Estas reglas se aplican únicamente a `frontend/` y sus subdirectorios.

## Alcance

- Trabajar por pasos y limitarse a lo solicitado. No anticipar funcionalidades ni modificar partes ajenas al encargo.
- Trabajar exclusivamente en `frontend/`. Mantener intactos `backend/` y los directorios `legacy/`. Editar archivos de la raíz solo por solicitud expresa.
- No iniciar la aplicación desde la consola. Indicar cómo ejecutarla manualmente desde `frontend/` con `npm run dev`.

## Arquitectura del frontend

- Usar React con Vite y JavaScript. Aplicar principios SOLID y separar las responsabilidades por módulo.
- Priorizar las soluciones declarativas de React cuando sean más eficientes. Usar props, estado y eventos de React para la interfaz. Evitar observar el DOM para recuperar valores que React ya controla.
- Mantener la configuración y los cálculos puros en módulos de JavaScript. Cuando sea necesario integrar una API del navegador, usar `useRef` y `useEffect` de React y liberar los recursos al desmontar el componente.
- Mantener la composición de la aplicación en `src/app/`, los layouts en `src/layouts/`, las páginas en `src/pages/`, las funcionalidades en `src/features/` y los componentes reutilizables en `src/shared/ui/`.
- Mantener el estado local en React y el estado global en Zustand. Evitar duplicar datos que ya proporciona el enrutador.
- Gestionar las traducciones con i18next y react-i18next en `src/i18n/`. Usar español por defecto y como respaldo. Mantener las mismas claves en inglés.
- Guardar los sprites en `sprites/` dentro de su módulo, las fuentes en `src/shared/fonts/` y los estilos comunes en `src/shared/styles/`.
- Personalizar los componentes compartidos mediante propiedades y variables CSS públicas. Mantener sus selectores internos en el propio componente.

## Rutas

- Usar React Router DOM y mantener un registro central de rutas con identificadores estables. Definir cada patrón de URL una sola vez.
- Registrar las rutas en `src/app/routes/sections.js`. En `src/features/navigation/menu.js`, seleccionar por identificador las rutas visibles y definir su orden, agrupación y forma.
- Agrupar las rutas por funcionalidad y layout. Separar las rutas de la aplicación de los atributos visuales del menú. Permitir rutas que no aparezcan en la navegación.
- Reutilizar las definiciones al generar enlaces y rutas con parámetros. Mantener las URL compartibles e independientes del idioma de las etiquetas.
- Usar `NavLink` para indicar la sección activa y `Outlet` para mostrar la página dentro de su layout.

## Interfaz

- Mantener una estética minimalista, la paleta compartida y los botones `PixelButton` con sus nueve piezas adaptables.
- Usar Boxicons para los iconos. Respetar el foco de teclado, la interacción táctil y la preferencia de movimiento reducido.
- Usar GSAP únicamente cuando se solicite explícitamente.

## Código

- Usar solo caracteres ASCII en identificadores, nombres de archivos, rutas, comandos y comentarios de código. Mantener la ortografía correcta en los textos visibles.
- Escribir comentarios breves sobre comportamientos importantes, sin punto final, adornos ni frases sensacionalistas.
- Respetar ESLint y Prettier del frontend. Usar punto y coma, comillas simples, ancho de 80 columnas y cuatro espacios de indentación.

## Git

- Usar Conventional Commits con tipo estándar y descripción en español. Añadir un cuerpo en español cuando haga falta explicar el cambio.
- Nunca agregar al agente como coautor ni incluir atribuciones a herramientas de IA en los commits.
