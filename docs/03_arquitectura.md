# 03 · Arquitectura y stack

## Stack (todo gratuito)
| Pieza | Elección |
|---|---|
| Lenguaje y framework | TypeScript + React + Vite |
| Estilos | CSS propio con variables (temas claro y oscuro); sin frameworks pesados |
| Estado | Zustand (estado simple y global: nervio activo, selección, idioma) |
| Idiomas | i18next (interfaz) + campos `I18n` en los datos |
| Validación de datos | Zod + script `npm run validar` |
| Tests | Vitest (sobre todo del motor) |
| PWA | vite-plugin-pwa (offline, instalable) |
| 3D (fase 4) | three.js con @react-three/fiber y @react-three/drei; modelos glTF/GLB comprimidos de Z-Anatomy (CC BY-SA 4.0, con atribución) |
| Almacenamiento local | localStorage o IndexedDB (favoritos, progreso, idioma) |
| Código | GitHub (repositorio `neuromapa`) |
| Publicación | Cloudflare Workers (recursos estáticos), despliegue automático en cada cambio de `main`. URL: https://neuromapa.amadorbinimelis.workers.dev |
| Herramienta de desarrollo | Claude Code sobre el repositorio |

## Estructura de carpetas
```
neuromapa/
├─ CLAUDE.md                 ← instrucciones (= 00_instrucciones_proyecto.md)
├─ docs/                     ← 01–07 de este proyecto
├─ data/
│  ├─ fuentes.json  raices.json  plexo.json  musculos.json
│  ├─ territorios.json  dermatomas.json  reflejos.json  tests.json  zonas.json
│  ├─ nervios/  musculocutaneo.json  axilar.json  mediano.json  cubital.json  radial.json
│  ├─ condiciones/  miembro-superior.json
│  └─ casos/
├─ schema/                   ← esquemas Zod de cada entidad
├─ scripts/validar.ts
├─ public/  icons/  models/ (3D, se cargan bajo demanda)
├─ src/
│  ├─ engine/   efectos.ts  candidatas.ts  comparar.ts  localizar.ts  siguienteTest.ts  (+ *.test.ts)
│  ├─ data/     carga y acceso al grafo (índices por ID)
│  ├─ components/   Diagrama/  MapaCorporal/  Lamina/  Chip/  Panel/
│  ├─ dibujo/   coordenadas de dibujo (carriles del diagrama, formas del mapa corporal, posiciones del plexo); no es anatomía
│  ├─ laminas/  una lámina SVG por interfase, como componente
│  ├─ views/    Atlas  RaicesPlexo  PacienteVirtual  Fichas  Casos  Visor3D  Ajustes
│  ├─ i18n/     es.json  ca.json  en.json
│  └─ styles/
└─ tests/
```

## Principios técnicos
1. **Arquitectura dirigida por datos**: las vistas no saben anatomía, la preguntan al grafo.
2. **El motor es independiente de la interfaz**: son funciones puras con tests. Un cambio en el motor tiene que pasar los tests antes de publicarse.
3. **Rendimiento en móvil**: carga diferida por módulo y por región; el 3D solo se descarga si se abre el visor.
4. **Offline completo** para todo menos el 3D, que se guarda en caché tras abrirlo una vez.
5. **Accesibilidad**: contraste AA, foco visible, objetivos de 44 px y textos alternativos en láminas.
6. **Navegación por pestañas inferiores** (Atlas · Raíces · Paciente · Fichas · Casos), pensada para el pulgar.

## Estilo visual (se hereda del prototipo)
- Nervio motor en **amarillo**, rama sensitiva en **violeta discontinuo**, afectado en **rojo**, preservado a menudo o en riesgo en **ámbar**, ruta en **azul**.
- Láminas con estilo de atlas: hueso marfil, músculo con fibras en su dirección, ligamento en azul rayado y punto de compresión en rojo que late.
- Tipografía Inter; las raíces en monoespaciada.
