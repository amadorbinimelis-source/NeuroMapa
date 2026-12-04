# 05 · Convenciones clínicas y de contenido

## Fuentes de referencia (por prioridad)
1. Stewart JD. *Focal Peripheral Neuropathies*: para las interfases y la clínica.
2. Brazis, Masdeu, Biller. *Localization in Clinical Neurology*: para la lógica de localización.
3. Kendall. *Músculos: pruebas funcionales, postura y dolor*: para las raíces de cada músculo y las pruebas de fuerza.
4. Netter. *Atlas de anatomía humana*, y Gray's Anatomy: para el recorrido y las ramas.
5. Cleland. *Netter. Exploración clínica en ortopedia*: para los tests y su valor diagnóstico (sensibilidad, especificidad, LR).
6. Artículos (revisiones sistemáticas) para LR y prevalencias, con DOI.

Si las fuentes discrepan (por ejemplo, en las raíces de un músculo), se guarda la versión más aceptada y la discrepancia se anota en `meta.nota`.

## Cómo se escribe un dato
- **Una afirmación = una fuente.** Si no la hay, `revision: "borrador"` y nota `⚠ revisar`.
- **Variabilidad anatómica** (Martin-Gruber, Riche-Cannieu, inervación doble): se anota en `variantes`; no se modela como regla.
- Las **cifras** solo con fuente. Nunca se aproximan «de memoria».
- La clínica en **frases cortas y observables**: «no puede hacer la O con pulgar e índice», no «afectación de la pinza fina».
- **Perla diferencial**: una o dos frases que digan qué la distingue de la confusión más frecuente.

## Terminología e idiomas
- **Castellano**: terminología anatómica habitual en España (flexor común profundo de los dedos, cubital, epicóndilo medial). Abreviaturas en castellano por defecto (FLP, FCP); se aceptan las inglesas de uso clínico común (FCU, ECRB). Toda abreviatura se define la primera vez que aparece.
- **Catalán**: terminología del TERMCAT (cubital, nervi mitjà, epicòndil medial…).
- **Inglés**: Terminologia Anatomica en inglés (ulnar, median nerve, medial epicondyle).
- Los nombres propios de signos y síndromes no se traducen (Froment, Wartenberg, Kiloh-Nevin).

## Enfoque educativo (obligatorio)
- Aviso fijo en Ajustes y en el primer uso: *«NeuroMapa es una herramienta educativa. No sustituye la exploración clínica, las pruebas complementarias ni el juicio profesional.»*
- Vocabulario: «paciente virtual», «caso», «localización compatible», «razonamiento». Se evita: «diagnóstico de tu paciente», «introduce los datos del paciente».

## Láminas
- Una por interfase, en SVG, con el estilo de atlas definido en `03_arquitectura.md`.
- Cada lámina incluye la vista y el lado (p. ej., «Vista anterior · codo derecho»), las estructuras clave rotuladas, el punto de compresión marcado y la línea discontinua cuando el nervio pasa por debajo de algo.
- Sin calcar ilustraciones con copyright (Netter y similares): se dibujan esquemas propios.
- Nada de imágenes generadas por IA para la anatomía, por el riesgo de errores.

## Proceso de revisión
1. Claude crea o modifica el dato con `revision: "borrador"` y su fuente.
2. Amador lo revisa en la app (en el panel aparece la marca «borrador»).
3. Amador lo marca `revisado`, o `validado` si lo ha contrastado con la fuente.
4. Antes de cada publicación importante, se pide un listado de los datos que siguen en borrador.
