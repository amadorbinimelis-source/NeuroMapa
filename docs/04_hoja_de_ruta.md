# 04 · Hoja de ruta

Cada fase termina cuando se cumple su «Hecho cuando».

## Fase 0 · Cimientos
Repositorio, estructura de carpetas, Vite + React + TS, PWA, i18n, esquemas Zod, `npm run validar`, Vitest y despliegue en Cloudflare Pages.
**Hecho cuando:** hay una URL pública que se instala en el móvil y muestra una pantalla vacía con las pestañas en los 3 idiomas.

## Fase 1 · Migración del prototipo
Pasar los 5 nervios, las 32 interfases, los territorios y los dermatomas a `data/`. Rehacer el Atlas 2D (mapa del nervio, mapa corporal y panel clínico) y las 32 láminas como componentes.
**Hecho cuando:** el Atlas hace todo lo que hacía el prototipo, la validación pasa y `efectos()` tiene tests que reproducen las 32 interfases.

## Fase 2 · Raíces C5–T1 y plexo braquial
Datos de raíces, troncos, divisiones y cordones; miotomas, dermatomas y reflejos. Vista interactiva del plexo. Nervios del plexo que faltan. Condiciones radiculares y de plexo, con su comparación frente a la neuropatía periférica.
**Hecho cuando:** al tocar C6 se ven todos sus músculos en varios nervios, y el diferencial «C6 frente a túnel carpiano» sale del grafo.

## Fase 3 · Motor de localización + paciente virtual ⭐
`localizar()`, `siguienteTest()`, pantalla del paciente virtual (marcar fuerza, sensibilidad, reflejos y tests) y ranking explicado.
**Hecho cuando:** en 20 casos de prueba escritos a mano, la localización correcta sale primera en al menos 18.

## Fase 4 · Visor 3D
Miembro superior de Z-Anatomy, optimizado para móvil. Tocar un nervio en 3D enlaza con el Atlas, y la simulación de una lesión colorea el modelo.
**Hecho cuando:** funciona fluido en un móvil de gama media y muestra la atribución CC BY-SA.

## Fase 5 · Fichas de exploración
Una ficha por test: procedimiento, criterio de positivo, valor diagnóstico con su fuente y qué estructura apunta.

## Fase 6 · Casos clínicos y modo estudio
Casos escritos a mano y casos generados desde el grafo, con progreso guardado en el dispositivo.

## Pendientes de datos
- Redibujar el mapa de dermatomas con un mapa de referencia concreto (p. ej., Lee et al. 2008, con zonas de solapamiento); hoy es el simplificado del prototipo.

## Después
Patología no neural del miembro superior → columna cervical → miembro inferior y plexo lumbosacro → valorar si la app pasa a ser de pago (revisar licencias y la normativa de producto sanitario antes).
