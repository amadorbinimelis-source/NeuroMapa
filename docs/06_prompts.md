# 06 · Prompts del proyecto

Úsalos en orden: **un prompt = un chat nuevo**. Cópialos tal cual; lo que va entre `[corchetes]` lo cambias tú.
- Los prompts de **código** van en **Claude Code**, con el repositorio abierto.
- Los de **contenido y revisión** pueden ir en el proyecto de Claude.

---

## FASE 0 · Cimientos

### P0.1 · Crear el repositorio y la base
```
Lee CLAUDE.md y docs/ (o los archivos del proyecto si aún no existen en el repo).
Tarea: Fase 0 de 04_hoja_de_ruta.md.
1. Crea el proyecto con Vite + React + TypeScript con la estructura de carpetas de 03_arquitectura.md.
2. Copia los documentos 01–07 en docs/ y el texto de 00_instrucciones_proyecto.md en CLAUDE.md.
3. Configura i18next (es, ca, en) y la navegación con 5 pestañas inferiores vacías: Atlas, Raíces, Paciente, Fichas, Casos. Más Ajustes con el selector de idioma y el aviso educativo.
4. Configura vite-plugin-pwa para que sea instalable y funcione offline.
5. Prepara Vitest y un script `npm run validar` (todavía sin datos).
Antes de empezar, dame el plan. Al acabar, explícame paso a paso y en lenguaje sencillo cómo subirlo a mi GitHub [tu-usuario] si no puedes hacerlo tú.
```

### P0.2 · Publicar en internet
```
Quiero que la app tenga una URL pública que se actualice sola cada vez que se cambie el código.
Guíame paso a paso para conectar el repositorio de GitHub a Cloudflare Pages (gratis): qué botones pulsar, qué poner en cada campo y cómo instalar la app en mi móvil al terminar. Supón que no sé nada técnico.
```

---

## FASE 1 · Migración del prototipo

### P1.1 · Esquemas de datos
```
Tarea: implementa en schema/ los esquemas Zod de TODAS las entidades de 02_modelo_de_datos.md, y el script scripts/validar.ts con todas las comprobaciones de la sección «Validación».
Crea también data/fuentes.json con las fuentes de 05_convenciones_clinicas.md.
Añade tests que demuestren que la validación detecta un ID roto y una cifra sin fuente.
```

### P1.2 · Migrar la anatomía de los 5 nervios
```
Tarea: migra los datos del prototipo (08_prototipo_referencia.html, objeto NERVES, ZONES, DERM y OTHER) al formato de 02_modelo_de_datos.md:
nervios/*.json, musculos.json, territorios.json, dermatomas.json, zonas.json, reflejos.json y condiciones/miembro-superior.json.
- Conserva todo el contenido clínico (etiología, clínica, tests y perlas) y tradúcelo al catalán y al inglés.
- Pon revision: "borrador" en todo y la fuente más adecuada de fuentes.json; si no estás seguro, marca ⚠ revisar.
- No inventes LR ni sensibilidades: déjalos en null.
- Ejecuta npm run validar hasta que pase.
Al final, dame una lista de los datos que has marcado con ⚠ para que los revise.
```

### P1.3 · Motor: efectos y razonamiento inverso
```
Tarea: implementa src/engine/efectos.ts y candidatas.ts según 02_modelo_de_datos.md.
Escribe tests con Vitest que, para cada una de las 32 interfases, comprueben exactamente los músculos y territorios afectados, preservados y en riesgo que mostraba el prototipo. Si encuentras alguna diferencia, explícamela antes de cambiar nada.
```

### P1.4 · Vista Atlas
```
Tarea: rehaz la vista Atlas a partir de los datos y del motor, con la misma funcionalidad y estilo que el prototipo, pero pensada para el móvil:
- mapa esquemático del nervio con zoom, desplazamiento y pellizco;
- mapa corporal anterior y posterior con el selector entre nervio periférico y dermatomas;
- panel clínico como hoja inferior deslizable (bottom sheet);
- marca visible «borrador» en los datos no validados.
Nada de anatomía escrita en los componentes: todo se lee de data/.
```

### P1.5 · Láminas
```
Tarea: pasa las 32 láminas del prototipo (objeto FIG) a componentes en src/laminas/, una por archivo, con textos traducibles y la referencia desde cada condición (campo lamina).
Mejora la legibilidad en el móvil (tamaño de rótulos, que ningún rótulo se corte) y añade la vista ampliada con zoom por pellizco.
Hazme capturas o una página de muestra con las 32 para revisarlas.
```

---

## FASE 2 · Raíces y plexo

### P2.1 · Datos del plexo braquial
```
Tarea: añade raíces C5–T1, troncos, divisiones y cordones del plexo braquial, y los nervios del plexo que faltan (dorsal de la escápula, torácico largo, supraescapular, subclavio, pectorales, subescapulares y toracodorsal), con sus músculos, raíces y reflejos.
Añade también las condiciones de radiculopatía C5, C6, C7, C8 y T1, y de plexopatía de tronco superior e inferior (Erb y Klumpke), y el síndrome del desfiladero torácico neurógeno.
Mismas reglas: fuentes, borrador, ⚠ y nada de cifras inventadas. Valida y dame la lista de lo que debo revisar.
```

### P2.2 · Vista Raíces y plexo
```
Tarea: crea la vista Raíces: un diagrama interactivo del plexo braquial (raíces → troncos → divisiones → cordones → nervios).
- Al tocar una raíz, se resaltan su recorrido, todos sus músculos (agrupados por nervio), su dermatoma y su reflejo.
- Al tocar una lesión de raíz o de plexo, se muestra el mismo panel de efectos que en el Atlas.
- Añade una comparación lado a lado, por ejemplo «C6 frente a túnel carpiano», que muestre qué hallazgos los diferencian.
```

---

## FASE 3 · Motor de localización ⭐

### P3.1 · Diseño del motor (primero el plan, sin código)
```
Tarea: antes de programar, propón el diseño detallado de localizar() y siguienteTest() de 02_modelo_de_datos.md:
- cómo se puntúa la coherencia (hallazgos explicados, contradichos y no evaluados);
- cómo se combinan la prevalencia relativa y los LR (Bayes con odds) sin inventar cifras;
- cómo se tratan los «preservados a menudo» y la inervación doble;
- cómo se elige el siguiente test.
Incluye 5 ejemplos trabajados a mano. No escribas código hasta que te dé el ok.
```

### P3.2 · Implementar el motor + casos de prueba
```
Tarea: implementa el diseño aprobado en src/engine/. Escribe 20 casos de prueba realistas en tests/ (al menos 3 de radiculopatía, 2 de plexo y el resto de nervios periféricos), con su respuesta esperada.
El objetivo es que la respuesta correcta salga primera en al menos 18 de 20. Enséñame los que fallen y por qué.
```

### P3.3 · Pantalla del paciente virtual
```
Tarea: crea la vista Paciente:
- una figura del miembro superior donde marco la fuerza (normal / débil) por músculo agrupado por acción, la sensibilidad tocando las zonas, los reflejos y los tests;
- un ranking en vivo de localizaciones compatibles, cada una con «explica», «contradice» y «sin evaluar»;
- el botón «¿Qué exploro ahora?», que muestra siguienteTest() y por qué.
Tiene que poder usarse con una mano en el móvil. Lenguaje educativo según 05_convenciones_clinicas.md.
```

---

## FASE 4 · Visor 3D
```
Tarea: integra un visor 3D del miembro superior con modelos de Z-Anatomy (CC BY-SA 4.0): huesos, músculos y los nervios de la app.
- Extrae solo el miembro superior, comprímelo (GLB + Draco) y cárgalo solo al abrir el visor.
- Al tocar un nervio, que se abra su mapa en el Atlas. Al simular una lesión, colorea en rojo el recorrido afectado y los músculos denervados.
- Muestra la atribución obligatoria en el visor y en Ajustes.
Antes de empezar, dime si hay problemas de rendimiento o de licencia y cómo los resuelves.
```

## FASE 5 · Fichas de exploración
```
Tarea: crea una ficha por cada test de data/tests.json: procedimiento paso a paso, criterio de positivo, valor diagnóstico (solo con fuente), qué estructura evalúa y un enlace a las condiciones relacionadas.
Haz una lista de los tests sin cifras con fuente para que yo busque la bibliografía.
```

## FASE 6 · Casos clínicos
```
Tarea: crea la vista Casos con 15 casos escritos a mano (fácil, medio y difícil) y un generador de casos a partir del grafo (elige una condición, simula hallazgos con algo de ruido y pregunta la localización).
Guarda el progreso en el dispositivo. Al fallar, explica el razonamiento con el motor.
```

---

## Prompts de mantenimiento (úsalos cuando haga falta)

### Revisión anatómica de un nervio
```
Haz una auditoría anatómica del [n-cubital] en data/: recorrido, orden de las ramas, raíces de cada músculo, territorios e interfases.
Compáralo con Stewart, Kendall y Netter y dame una tabla con: dato · valor actual · lo que dice la fuente · ¿cambiar? (sí/no/dudoso).
No cambies nada hasta que te lo diga.
```

### Corregir un dato
```
Corrección: [el palmar largo es C7–C8 según Kendall, no C6–C7].
Cámbialo, deja constancia de la fuente, ejecuta validar y los tests, y dime qué otras partes de la app cambian por esta corrección.
```

### Añadir un nervio o una interfase
```
Añade [la interfase X / el nervio Y] siguiendo 02_modelo_de_datos.md y 05_convenciones_clinicas.md, con su lámina en el estilo de las demás.
Primero dame la lista de datos que vas a añadir, con sus fuentes, para que la apruebe.
```

### Estado del proyecto
```
Dime en qué punto estamos de la hoja de ruta, qué datos siguen en borrador (cuántos por tipo), qué tests fallan y cuál es la siguiente tarea más importante.
```

### Algo no funciona
```
En el móvil pasa esto: [describe lo que ves / adjunta captura]. Debería pasar: [lo esperado].
Encuentra la causa, arréglalo, añade un test para que no vuelva a pasar y explícamelo en una frase.
```
