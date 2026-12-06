# 07 · Registro de decisiones
*(Añade al final los bloques «Actualización del registro de decisiones» que te dé Claude y vuelve a subir este archivo al proyecto.)*

## 2026-11-22
- **Producto:** PWA educativa de razonamiento clínico y diagnóstico diferencial en fisioterapia, centrada en el móvil y en tres idiomas (es, ca, en).
- **Objetivo central:** el motor de localización (hallazgos → localizaciones compatibles explicadas → siguiente test).
- **Enfoque legal:** herramienta educativa, no producto sanitario. Sin funciones para pacientes reales.
- **Coste:** 0 €. Sin cuentas, pagos ni tiendas de apps por ahora.
- **Desarrollo:** todo lo hace la IA (Claude). Amador decide y revisa la clínica.
- **Stack:** React + TypeScript + Vite, PWA, i18next, Zod, Vitest, GitHub y Cloudflare Pages.
- **Realismo:** visor 3D con modelos de Z-Anatomy (CC BY-SA 4.0, con atribución) más esquemas 2D y láminas SVG propias. No se usan imágenes generadas por IA para la anatomía.
- **Modelo de datos:** grafo de entidades con IDs estables. Los efectos de una lesión se calculan, nunca se escriben a mano. Cada dato lleva fuente y estado de revisión.
- **Punto de partida:** el prototipo de archivo único (`08_prototipo_referencia.html`) con 5 nervios, 32 interfases y 32 láminas. Sirve como referencia visual y de contenido, no como base de código.

## 2026-12-04 · Fase 0
- **Ajustes** no es una pestaña: se abre con el icono de engranaje de la cabecera. Las 5 pestañas inferiores quedan para los módulos.
- **Idioma:** por defecto, el del navegador (es, ca o en; si no es ninguno, es). La elección se guarda en el dispositivo.
- **Aviso educativo:** fijo en Ajustes y en una pantalla de primer uso que se acepta una vez.
- **Esquemas Zod:** en la Fase 0 solo existe el esquema común (`I18n` y `meta`). Los de cada entidad se escriben en la Fase 1 (P1.1).
- **Test de idiomas:** un test falla si es, ca y en no tienen exactamente las mismas claves de traducción.
- **Iconos de la app:** provisionales, generados a partir del logotipo del prototipo.

## 2026-12-04 · Publicación
- **Hosting:** Cloudflare **Workers** (recursos estáticos) en lugar de Cloudflare Pages. Gratis, con despliegue automático en cada cambio de `main` desde GitHub (`amadorbinimelis-source/NeuroMapa`).
- **URL de producción:** https://neuromapa.amadorbinimelis.workers.dev
- **Configuración:** comando de compilación `npm run build`; comando de despliegue `npx wrangler deploy`.
- La URL «Preview» de Cloudflare sirve para probar cambios antes de publicarlos; no se instala.

## 2026-12-04 · Fase 1 · P1.1 Esquemas y validación
- **Modelo de datos de referencia:** se adopta la versión ampliada de `02_modelo_de_datos.md`: una sola escala de `pos` (0–1000) por nervio, `nivel` obligatorio en cada `pos`, `raices` obligatorias en los territorios cutáneos y valor diagnóstico (Se, Sp, LR) **solo** en los `hallazgosClave` de cada condición, nunca en el test. `docs/` y el proyecto de Claude vuelven a tener la misma versión.
- **Prefijos de ID:** `f- r- pl- n- s- m- ct- d- z- rf- t- i- lam- caso-`. Cada esquema exige el suyo.
- **Zona:** `{ id, nombre, vista: anterior | posterior }`, sin `meta` (es una región de dibujo, no una afirmación clínica).
- **Lámina:** de `lamina` solo se valida el formato del ID; las láminas son componentes, no datos. Puede ser `null`.
- **`pruebaFuerza`** puede ser `null` mientras no exista el test.
- **Cifras:** sensibilidad y especificidad como proporción 0–1; LR mayores que 0.
- **Archivos:** un nervio por archivo en `nervios/`; `condiciones/` y `casos/` contienen listas. Cualquier otro JSON en `data/` es un error.
- **Esquemas estrictos:** un campo que no está en el modelo es un error (evita datos «colados», como cifras dentro de un test).
- **Fuentes iniciales:** `f-stewart-4`, `f-brazis-8`, `f-kendall-5`, `f-netter-7`, `f-grays-42`, `f-cleland-3`. Los artículos se añaden con su DOI cuando se usen.

## 2026-12-04 · Fase 1 · P1.2 Migración de datos del prototipo
- **Escala pos:** se reutilizan las posiciones del prototipo (0–975) como `pos`; `nivel` sale de sus bandas (axila <130, brazo <390, codo <480, antebrazo <760, muñeca <830, mano).
- **Axilar:** sin nivel «hombro»; `axila` hasta el espacio cuadrilátero y `brazo` para las ramas del deltoides (⚠ pendiente).
- **Cubital:** el tronco termina en Guyon (pos 815) y se divide en rama superficial y profunda, que salen como hermanas.
- **Raíces y plexo mínimos adelantados** (C5–T2; troncos, divisiones y cordones) porque los datos los referencian. Se completan en la Fase 2.
- **Territorios del cordón medial y T2:** tres nervios sensitivos propios (`n-cutaneo-medial-antebrazo`, `n-cutaneo-medial-brazo`, `n-intercostobraquial`).
- **Pruebas de imagen** (RM, Rx): van como frase en `clinica`, no como test.
- **Sin campo en el modelo:** la descripción de cada territorio y la rama articular del axilar pasan a la `descripcion` del nervio. Las etiquetas cortas y las coordenadas de dibujo no se migran; se rehacen con el Atlas.
- **Peso de raíz** asignado según Kendall; las discrepancias se anotan en `meta.nota`.
- **Nombres de músculos** según 05 (p. ej., «flexor común profundo de los dedos»). Abreviaturas en castellano, salvo FCU, ECRL, ECRB y ECU.
- **Sin cifras:** todas las Se, Sp, LR y `prevalenciaRelativa` en `null` hasta tener fuente con referencia concreta.
- **Contenido clínico del prototipo:** se basa en los apuntes de los profesores de Amador y se mantiene tal cual; los ⚠ solo señalan discrepancias con los libros de referencia.

## 2026-12-04 · Fase 1 · P1.3 Motor: efectos y candidatas
- **efectos(condicion):** solo para lugar de tipo segmento. Afectado = todo lo que está en el segmento con pos ≥ la de la lesión, más las ramas que salen en ese punto o por debajo (enteras, con sus sub-ramas). Una lesión justo en el punto de un músculo o de una rama lo afecta (≥), como en el prototipo.
- **En riesgo / a menudo preservado:** lo afectado que figura en `preservaFrecuente`; con `enRiesgoSinDeficit`, todo lo afectado. Con inervación doble y solo una rama lesionada, también «en riesgo» (⚠ revisar; hoy no hay ningún caso en data/).
- **Preservado:** el resto de músculos y territorios del mismo nervio. Los de otros nervios no se muestran.
- **Raíz y plexo:** efectos() avisa con un error de «Fase 2».
- **Reflejos:** vacíos en lesiones de segmento, porque un reflejo solo indica su nervio. ⚠ Pendiente: enlazar cada reflejo a su músculo (bicipital → bíceps, estilorradial → braquiorradial, tricipital → tríceps).
- **candidatas(músculo | territorio | zona):** condiciones de segmento situadas en el camino del nervio hasta su punto de inervación (pos ≤). Un test garantiza que es exactamente el inverso de efectos().
- **Tests de referencia:** las 32 condiciones reproducen lo que mostraba el prototipo (generado con su propio motor). Única diferencia: la rama articular del axilar (decisión de P1.2).

## 2026-12-04 · Fase 1 · Reflejos en lesiones de nervio
- **Regla clínica (Amador):** si el nervio está comprometido por encima del músculo del reflejo, el reflejo puede fallar; si está comprometido por debajo, no.
- **Modelo:** cada reflejo lleva `musculos: ID[]` (bicipital → bíceps; estilorradial → braquiorradial; tricipital → las tres cabezas del tríceps). Se conservan `raices` y `nervio` para la Fase 2.
- **Motor:** el reflejo sigue a sus músculos. Afectado (disminuido) si alguno está afectado; «en riesgo / a menudo preservado» si alguno lo está; preservado si la lesión queda por debajo de todos. Sustituye al ⚠ pendiente de P1.3.
- **Validación:** falla si un reflejo no tiene músculos o si alguno no está inervado por su nervio.

## 2026-12-04 · Fase 1 · P1.4 Vista Atlas
- **Coordenadas de dibujo en `src/dibujo/`**, no en `data/`: son dibujo, no afirmaciones clínicas (mismo criterio que las láminas). `diagrama.ts` guarda el carril (central o lateral) de cada rama, el lado de algunos rótulos y el orden de las pestañas; `mapaCorporal.ts`, la silueta, una forma por cada zona de `zonas.json` y los colores y rótulos de los dermatomas. Un test falla si una zona no tiene forma, si una forma o un carril apunta a un ID inexistente o si una rama no tiene carril.
- **Lo que se calcula, no se guarda:** la altura de las pastillas (se separan solas para no solaparse), las bandas de nivel (a partir del `nivel` de los datos; frontera a mitad de camino entre niveles) y la ruta de origen del nervio («Cordón lateral + Cordón medial · C6–T1»).
- **Modelo:** la condición tiene un campo opcional `nombreCorto` (I18n) para el rótulo del mapa del nervio; si falta, se usa `nombre`. Rellenado en las 32 condiciones (es, ca, en).
- **Pestañas del Atlas:** solo musculocutáneo, axilar, mediano, cubital y radial. Los cutáneos mediales y el intercostobraquial se abren como «territorio de referencia» al tocar su zona del mapa corporal.
- **Móvil:** selector «Nervio | Mapa corporal» (cada mapa a pantalla completa) y panel clínico en hoja inferior con tres alturas (baja, media, alta). En pantallas de 900 px o más, columnas como en el prototipo.
- **Encuadre inicial en el móvil:** limitado a un ancho legible y centrado en el nervio; el botón ⤢ muestra el mapa entero.
- **Marca de revisión:** etiqueta «Borrador» / «Revisado» en la cabecera del panel y punto naranja en cada chip cuyo dato no está `validado`. Las `meta.nota` no se muestran en la app (solo están en castellano).
- **Diferencias con el prototipo:** sin párrafo de «área» en los territorios (P1.2); el axilar muestra las bandas Axila / Brazo; láminas y miniaturas, en P1.5.
- **Estado:** Zustand (nervio activo y capa del mapa se guardan en el dispositivo).

## 2026-12-04 · Fase 1 · P1.5 Láminas
- **Un archivo por lámina:** `src/laminas/<ID>.tsx` (el nombre es el ID). Exporta `ID`, opcionalmente `ALTO` y el dibujo. Piezas de dibujo comunes en `piezas.tsx`; fondos que comparten varias láminas en `bases.tsx` (hombro luxado, espacio cuadrilátero, codo anterior y posterior, canal de Guyon, túnel radial).
- **Sin anatomía nueva:** coordenadas del prototipo. Solo se han movido rótulos para que quepan. El túnel radial usa un lienzo más alto (360 × 340) con la leyenda 1–5 debajo del dibujo.
- **Textos:** `laminas.<ID>.vista` (vista y lado), `laminas.<ID>.pie` (opcional) y `laminas.<ID>.r.*`; los rótulos compartidos, en `laminas.comun.*`. Un rótulo puede tener varias líneas («\n» en la traducción). Los números 1–5 y los romanos de las zonas de Guyon no se traducen.
- **Abreviaturas** definidas en el pie de la lámina (p. ej., «FCU: flexor cubital del carpo»). Castellano: FCS, FCP, FLP; catalán: FSD, FPD, FLP (⚠ revisar con el TERMCAT); inglés: FDS, FDP, FPL. Se mantienen FCU, ECRL y ECRB.
- **Tamaño de rótulo:** 14 unidades de lámina, ≈ 13 px en un móvil de 390 px (prototipo: 10,5).
- **Sin cortes ni solapes:** comprobado en el navegador en es, ca y en. No está en `npm test` porque necesita un navegador.
- **Cifras:** se quita «~1 %» (prevalencia sin fuente, regla 4) del pie de la lámina de Struthers y de la etiología de `i-ligamento-struthers` en es, ca y en. Las distancias anatómicas (5–7 cm, ~8 cm, ≈ 5 cm, ≈ 9 cm) se mantienen como en la etiología.
- **En el Atlas:** lámina arriba del panel de la interfase seleccionada y miniatura sin rótulos en cada fila de la lista. Al tocar la lámina se abre a pantalla completa: pellizco (hasta 5×) o doble toque (2,5×) para acercar. Se cierra con ✕ abajo a la derecha, deslizando hacia abajo, con «atrás» o con Escape.
- **Test:** falla si una condición apunta a una lámina que no existe, si una lámina no la usa ninguna condición, si el archivo no se llama como su ID, si falta un texto de lámina en es, ca o en, o si sobra alguno.
- **Página de revisión:** `npm run muestra` genera `muestras/laminas.html` con las 32 láminas en los tres idiomas (no se sube al repositorio).
- **Correcciones anatómicas respecto al prototipo** (revisadas por Claude y aceptadas por Amador):
  - *Luxación anterior* (`lam-musculocutaneo-axila`, `lam-axilar-luxacion-anterior`): se dibuja como subcoracoidea, con la cabeza anterior, inferior y medial, bajo una coracoides más corta, sobre el cuello de la escápula. Antes quedaba lateral a su posición normal. El n. axilar pasa bajo la cabeza y por detrás del cuello quirúrgico (discontinuo).
  - *`lam-radial-axila`* y *`lam-holstein-lewis`*: en espejo, para que correspondan a un miembro derecho (axila: pared torácica medial a la derecha; vista lateral del brazo: anterior a la derecha).
  - *`lam-mediano-brazo`*: pasa a «corte longitudinal, medial arriba»; la a. braquial y el n. mediano quedan entre la piel y el húmero, donde los aplasta la presión.
  - *`lam-axilar-rama-anterior-transdeltoidea`*: la rama anterior, en línea discontinua por ir por la cara profunda del deltoides.
  - *`lam-mediano-digital`*: la arteria digital, dorsal al nervio, se dibuja por debajo y algo más periférica. La vista pasa a «dedo de la mano derecha, radial a la izquierda».
  - *`lam-interoseo-anterior`*: el músculo de Gantzer, por detrás del n. mediano (coinciden todos los estudios). Con el NIA la relación es discutida: Dellon y Mackinnon lo describen anterior al NIA y Caetano et al. (2015, doi:10.1590/1413-78522015230200955), posterior. Se dibuja el NIA por debajo del músculo y se avisa en el pie.

## 2026-12-04 · Revisión de datos (Fase 1)
- Amador revisa en la app los datos de la Fase 1: los 133 sin nota «⚠ revisar» pasan de `borrador` a `revisado`. Los 53 con ⚠ siguen en `borrador` hasta repasar su duda uno a uno. Ninguno está `validado` (requiere contrastarlo con la fuente).

## 2026-12-04 · Fase 2 · P2.1 Datos del plexo braquial
- **Niveles nuevos:** `cuello` y `hombro`, delante de `axila`. `cuello`: tramo supraclavicular (dorsal de la escápula hasta el elevador de la escápula, subclavio); `hombro`: escápula (supraespinoso, infraespinoso, romboides). Pectorales, subescapulares, toracodorsal y serrato anterior van en `axila`. El axilar no cambia (su ⚠ sobre «hombro» sigue pendiente).
- **9 nervios nuevos**, cada uno en su archivo y con un solo segmento (0–1000): dorsal de la escápula (`r-c5`), torácico largo (`r-c5`, `r-c6`, `r-c7`), supraescapular y subclavio (tronco superior), pectoral lateral (cordón lateral), pectoral medial (cordón medial), subescapular superior, subescapular inferior y toracodorsal (cordón posterior). El origen decide qué respeta una lesión de plexo (p. ej., Erb respeta romboides y serrato).
- **Supraescapular:** un solo segmento; la escotadura supraescapular y la espinoglenoidea quedan como posiciones (supraespinoso en 450, infraespinoso en 800).
- **13 músculos nuevos.** El pectoral mayor se divide en porción clavicular y esternocostal. Inervación doble: pectoral mayor esternocostal (pectoral lateral + medial), pectoral menor (medial + lateral por el asa pectoral) y subescapular (subescapular superior + inferior).
- **Sin raíz C4 (ni C3):** el grafo se queda en C5–T1. El aporte de C3–C4 al elevador de la escápula, los romboides, el supraespinoso y el infraespinoso se anota en `meta.nota` con ⚠.
- **Raíces de los músculos nuevos:** dentro de las raíces de su nervio; donde Kendall añade otra (p. ej., C7 en subescapular y redondo mayor), va en la nota con ⚠.
- **Condiciones de raíz y plexo** en `data/condiciones/raices-plexo.json`: radiculopatías C5, C6, C7, C8 y T1; Erb (`pl-tronco-superior`); Klumpke y desfiladero torácico neurógeno (los dos en `pl-tronco-inferior`; la diferencia está en la clínica y la perla). Sin lámina, sin prevalencia y con Se, Sp y LR en `null`.
- **Tests nuevos:** 7 de fuerza (retracción de escápula, empuje contra la pared, abducción en el plano de la escápula, lift-off, aducción horizontal, aducción oblicua, extensión-aducción) y 4 de provocación/neurodinámicos (Spurling, distracción cervical, ULTT A, Roos).
- **Reflejos:** no se añade ninguno (el pectoral se descarta por su poco uso).
- **Motor:** `efectos()` y `candidatas()` siguen solo con lesiones de segmento. Las de raíz y plexo se calcularán en una tarea aparte, antes de P2.2. Los tests de referencia del prototipo comprueban las 32 condiciones de segmento.
- **Peso de raíz en lesiones de raíz y plexo (Amador):** un músculo cuenta como afectado si tiene la raíz lesionada como `principal` **o** como `secundaria`. Resuelve el ⚠ de `02_modelo_de_datos.md`.

## 2026-12-04 · Fase 2 · Motor de raíz y plexo
- **Raíz:** afectado todo músculo con esa raíz (`principal` o `secundaria`), los reflejos que la llevan en `raices` y su dermatoma. Preservados: el resto de músculos de los nervios que llevan esa raíz (C6 → eminencia tenar preservada). La sensibilidad de una raíz se lee en el dermatoma, no en los territorios de nervio.
- **Plexo:** raíces del elemento (recorriendo `de`) → nervios que salen de él o de elementos distales (por `origen`) → afectado lo que comparte raíz. Preservados: lo que comparte raíz pero cuyo nervio sale antes (Erb → romboides, serrato, elevador de la escápula) y lo de los nervios lesionados que no comparte raíz (cordón lateral → eminencia tenar). Inervación doble con un solo nervio lesionado → «en riesgo». Territorios cutáneos con la misma regla; reflejos según sus músculos.
- **Salida de `efectos()`:** grupo nuevo `dermatomas`, solo con contenido en lesiones de raíz.
- **`candidatas()`:** incluye raíz y plexo; admite un dermatoma (`d-`) o una zona del mapa de dermatomas. Sigue siendo exactamente el inverso de `efectos()` (test).
- ⚠ **Consecuencia conocida de la regla de raíces** (aproximación, no se corrige a mano): un músculo con varias raíces sale afectado si comparte cualquiera con el elemento, aunque sus fibras vayan por otro cordón (p. ej., tríceps en Erb por su C6 secundaria, con reflejo tricipital disminuido; flexor común superficial en el cordón lateral por C7). Se ajusta revisando los pesos de raíz de los músculos, no el motor.

## 2026-12-04 · Fase 2 · P2.2 Vista Raíces y plexo
- **Diagrama horizontal** (raíces → troncos → divisiones → cordones → nervios), con scroll vertical en el móvil. Las conexiones salen de `de` (plexo) y `origen` (nervio); en `src/dibujo/plexo.ts` solo van las columnas, la altura de cada caja y el orden de los nervios. Un test falla si falta la posición de un elemento o si una conexión de los datos no se dibuja.
- **Fuera del diagrama:** T2 y el n. intercostobraquial (el plexo braquial es C5–T1). Están en una lista explícita en `src/dibujo/plexo.ts`.
- **Tres modos:** *Recorrido* (una raíz, un elemento o un nervio), *Lesión* (las 8 lesiones de raíz y plexo) y *Comparar*. Con el panel a pantalla completa, para cambiar de modo hay que bajarlo (igual que las pestañas del Atlas).
- **Recorrido de una raíz:** se resaltan los elementos que la llevan y los nervios que la tienen en `raices`. El panel muestra sus músculos agrupados por nervio (un músculo con inervación doble sale en los dos), su dermatoma sobre el mapa de dermatomas, sus reflejos (`raices.reflejos`) y la lesión de esa raíz. Los músculos donde la raíz es `secundaria` llevan la marca «sec.».
- **Lesión:** mismo bloque de efectos que el Atlas (componente común), con los dermatomas en «Sensitivo afectado». En el diagrama, en rojo el elemento lesionado y lo que está por debajo y comparte raíz; los nervios, en rojo si `efectos()` afecta a algo suyo y en ámbar si solo hay riesgo.
- **Comparar (decisión de Amador):** un músculo o reflejo que una condición no menciona cuenta como **normal** en ella (p. ej., el bíceps en el túnel carpiano). `comparar(a, b)` en `src/engine/` sale entero de `efectos()`; tests: C6 frente a túnel carpiano, simetría y coherencia con el motor. Sensibilidad mostrada aparte para A y B, sin cruzarla. Par por defecto: radiculopatía C6 frente a túnel carpiano; sugerencias a partir de `diferencialCon` de A; se puede elegir cualquier par de condiciones.
- **Enlaces al Atlas:** tocar un músculo o territorio abre el Atlas en él si su nervio tiene pestaña.
- **Texto:** la perla del dermatoma del Atlas ya no dice «llegan en la Fase 2»; remite a la vista Raíces y plexo.
- **Peso de raíz, revisado (Amador; sustituye la regla de P2.1):** en una **lesión de raíz**, un músculo con esa raíz como `principal` sale afectado y con ella como `secundaria`, «en riesgo / posible» (no debilidad segura; si no, C6 no se distinguiría del bíceps). En una **lesión de plexo** solo cuenta la raíz `principal`: Erb respeta el tríceps (C7) y el reflejo tricipital. Resuelve el ⚠ «consecuencia conocida de la regla de raíces» del motor de raíz y plexo. En la comparación, «en riesgo» se muestra como «(posible)».

## 2026-12-04 · Fase 3 · P3.1 Diseño del motor de localización
- **Lo esperado sale de `efectos()`**, con la misma regla que `comparar()`: lo que una condición no menciona es normal en ella.
- **Puntuación:** explica +1 (+½ si es «posible»), contradice −2, concuerda y sin evaluar 0. Los pesos son parámetros del modelo, no cifras clínicas.
- **Sensibilidad (A):** se marca en el mapa de nervio o en el de dermatomas. Entre mapas, «posible» a través de las `raices` de los territorios.
- **Empates (B):** primero la lesión más económica (menos déficits predichos sin explorar). Los empates seguidos del mismo nervio se agrupan como «nivel compatible».
- **Tests sin LR (C y decisión de Amador):** un positivo de los `hallazgosClave` solo desempata, no suma; un negativo no resta. La fórmula con LR se decide cuando exista el primero con fuente. `prevalenciaRelativa`, solo como orden.
- **`siguienteTest()`:** primero lo que separa la 1.ª opción de la 2.ª (músculos, reflejos y zonas); si el grafo no las separa, un test de provocación o neurodinámico de una que no esté en la otra.

## 2026-12-04 · Fase 3 · P3.2 Motor y casos de prueba
- `src/engine/localizar.ts` (`localizar`, `puntuar`, `esperado`, `agrupar`) y `src/engine/siguienteTest.ts`, con tests.
- **20 casos de prueba** en `tests/casos-localizar.ts` (14 de nervio periférico, 4 radiculopatías, 2 de plexo). Resultado: **19 de 20 primeros**; el test exige ≥ 18 primeros y ≥ 18 sin contradicciones en la respuesta correcta.
- **Fallo:** «síndrome del pronador» sale 4.º; 1.º, lacertus fibrosus. En los datos, el FCR se inerva en pos 450, antes del síndrome del pronador (470) y después del lacertus (432); el caso tiene el FCR débil y el pronador redondo respetado. ⚠ revisar en datos si el FCR debe quedar por debajo del punto del síndrome del pronador.
- **Empates ganados por el orden de `data/`** (sin nada que los separe en el grafo): surco espiral = Holstein-Lewis y arcada de Frohse = borde distal del supinador. Se agrupan como «nivel compatible» y `siguienteTest()` propone qué los separaría.

## 2026-12-04 · Fase 3 · P3.3 Pantalla del paciente virtual
- **Distribución:** cuatro pestañas arriba (Fuerza · Sensibilidad · Reflejos · Tests, con el número de hallazgos marcados) y el ranking en vivo en la hoja inferior, cuyo título muestra la 1.ª opción. «Caso nuevo» lo borra todo; lo marcado se guarda en el dispositivo.
- **Fuerza agrupada por acción (D1):** escápula, hombro, codo, antebrazo y muñeca, dedos, pulgar e intrínsecos de la mano, en `src/paciente/grupos.ts` (presentación, no anatomía; el motor no la usa). Un test exige que cada músculo esté en un solo grupo.
- **Marcar (D2):** dos botones por fila (Normal / Débil, Normal / Disminuido, Negativo / Positivo); tocar el marcado lo deja sin explorar. Cada músculo muestra su prueba de fuerza y sus raíces.
- **Sensibilidad:** mapa corporal con las dos capas (nervio y dermatomas); cada toque: alterada → normal → sin explorar. Las zonas marcadas salen debajo para quitarlas.
- **Tests:** solo los de provocación y neurodinámicos; primero los de los `hallazgosClave` de las 3 primeras opciones.
- **Ranking:** cada localización compatible con sus puntos y las listas explica (incluye lo que concuerda y lo «posible, ½»), contradice y sin evaluar, más los déficits que predice sin explorar. Los empates del mismo nervio salen como «nivel compatible». Cada una se abre en el Atlas (nervio con pestaña) o en Raíces y plexo.
- **«¿Qué exploro ahora?»:** muestra `siguienteTest()` con lo que espera cada opción, y «Ir a marcarlo» lleva a la fila o zona y la resalta.

## 2026-12-06 · Revisión de datos · Bloque A (posiciones que cambian el motor)
- **A1 · Síndrome del pronador:** pos 470 → **445** (antes de la rama del FRC, 450). Ahora debilita el FRC y el palmar largo y respeta el pronador redondo (415). Queda casi igual que el lacertus fibrosus (432); se distinguen por los tests. Resuelve el ⚠ de P3.2: los casos de prueba pasan a **20 de 20**. La referencia del prototipo anota la diferencia.
- **A2–A7 · Se dejan como están** y pasan a `revisado`, con la razón en `meta.nota`: lacertus (432), túnel cubital con el FCU «a menudo preservado», arcada del FCS sin afectar al interóseo anterior, surco espiral sin los cutáneos proximales (165 y 175), Erb con el serrato preservado (el torácico largo sale de las raíces) y Klumpke = desfiladero en el tronco inferior (los separan los tests).

## 2026-12-06 · Revisión de datos · Bloques B–F
- **B · Raíces (frente a Kendall):** eminencia tenar del mediano y lumbricales I–II se quedan en **C8–T1** (así una radiculopatía C6–C7 respeta la eminencia tenar y se separa del túnel carpiano). Cambian: **supinador** C5–C6 principales y C7 secundaria; **FCP II–III** + C7 secundaria; **pronador cuadrado** + T1 secundaria. El resto se deja (C4 no está en el grafo; subescapular y redondo mayor siguen las raíces de su nervio; serrato C5–C7; pesos de los pectorales y del dorsal ancho pendientes de contrastar con Kendall).
- **C · Niveles del axilar:** tronco en «axila» (luxación, espacio cuadrilátero, cuello quirúrgico); ramas, deltoides, redondo menor y territorio cutáneo en **«hombro»**. Las bandas del Atlas se ordenan por la posición en el nervio, no por la lista de niveles.
- **D · Reflejos, territorios y nervios:** se quita la frecuencia de Martin-Gruber («~15–30 %») por no tener fuente (regla 4). El resto se deja como está, con la discrepancia en `meta.nota`.
- **E · Tests:** tipo nuevo **«orientativo»** (Katz, Allen, tenodesis): se marcan en el paciente virtual y apoyan, pero `siguienteTest()` no los propone para separar localizaciones. La palpación del proceso supracondíleo sigue como provocación. Textos redactados en la migración, revisados.
- **F · Dermatomas y tipos:** el mapa de dermatomas simplificado se deja y su redibujo pasa a «Pendientes de datos» (04). Rama recurrente del mediano y gancho del ganchoso, tipo «traumática».
- Todos los datos de estos bloques pasan a `revisado`, con la razón en `meta.nota`.

