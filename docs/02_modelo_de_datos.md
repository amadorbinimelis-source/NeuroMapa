# 02 · Modelo de datos

El corazón de la app es un **grafo**. Todo es una entidad con ID estable, y las vistas y el motor solo leen el grafo.

## Convenciones
- **IDs:** minúsculas, con guiones y prefijo de tipo, inmutables. Ejemplos: `r-c6`, `pl-tronco-superior`, `n-mediano`, `s-mediano-antebrazo`, `m-flexor-largo-pulgar`, `ct-mediano-palmar`, `d-c6`, `i-tunel-carpiano`, `t-phalen`.
  Prefijos: `f-` fuente · `r-` raíz · `pl-` plexo · `n-` nervio · `s-` segmento · `m-` músculo · `ct-` territorio cutáneo · `d-` dermatoma · `z-` zona · `rf-` reflejo · `t-` test · `i-` condición · `lam-` lámina · `caso-` caso clínico.
- **Textos traducibles:** `{ "es": "...", "ca": "...", "en": "..." }`. El castellano es obligatorio; los otros dos pueden quedar vacíos hasta que se traduzcan.
- **Metadatos en toda entidad clínica:**
  ```json
  "meta": { "fuentes": ["f-netter-7", "f-kendall-5"], "revision": "borrador", "nota": null }
  ```
  `revision` puede ser `borrador`, `revisado` o `validado`. Solo el autor marca `validado`.
- **Posición a lo largo de un nervio (`pos`):** cada nervio tiene **una única escala de 0 a 1000**, de proximal a distal. Todos sus segmentos comparten esa escala: el segmento principal ocupa su tramo `desde`–`hasta` y cada rama ocupa el suyo, empezando en el punto del padre del que sale (`origenPos`). Ejemplo: el interóseo anterior sale del mediano en 478 y llega hasta 745; el FLP, inervado por él, está en 575. Una `pos` siempre se interpreta dentro del segmento al que va unida y debe caer en su tramo. Los mapas 2D usan `pos` para dibujar y el motor la usa para saber qué es distal a qué.
- **Nivel (`nivel`):** toda `pos` va acompañada de `nivel` (`cuello`, `hombro`, `axila`, `brazo`, `codo`, `antebrazo`, `muneca`, `mano`). `cuello` y `hombro` son para los nervios que salen del plexo por encima de la axila (dorsal de la escápula, supraescapular…). Es una etiqueta para mostrar y filtrar; el motor ordena solo por `pos`.
- **Cifras diagnósticas:** sensibilidad y especificidad como **proporción de 0 a 1** (0,85 = 85 %); LR+ y LR− mayores que 0.

## Entidades
Los esquemas Zod de cada entidad están en `schema/`. Todas las entidades rechazan campos que no están en este documento.

### Fuente (`data/fuentes.json`)
```ts
{ id: "f-stewart-4", cita: "Stewart JD. Focal Peripheral Neuropathies. 4.ª ed.", tipo: "libro" | "articulo" | "guia", url?: string, doi?: string }
```

### Raíz (`data/raices.json`)
```ts
{ id: "r-c6", nivel: "C6", reflejos: ["rf-bicipital", "rf-estilorradial"], dermatoma: "d-c6", meta }
```

### Plexo (`data/plexo.json`)
```ts
{ id: "pl-tronco-superior", tipo: "tronco" | "division" | "cordon", nombre: I18n, de: ID[] /* raíces o elementos previos */, meta }
```
Las raíces que lleva un elemento del plexo se obtienen recorriendo `de` hacia arriba; no se escriben a mano.

### Nervio y segmentos (`data/nervios/<nervio>.json`, un nervio por archivo)
Un nervio es un **árbol de segmentos**: un segmento principal y sus ramas, que pueden tener a su vez sub-ramas.
```ts
{
  id: "n-mediano", nombre: I18n,
  origen: ["pl-cordon-lateral", "pl-cordon-medial"],   // elementos del plexo o raíces (p. ej., el dorsal de la escápula sale de r-c5)
  raices: ["r-c6","r-c7","r-c8","r-t1"],
  segmentos: [
    { id: "s-mediano", padre: null, nombre: I18n, tipo: "mixto", desde: 0, hasta: 975 },
    { id: "s-interoseo-anterior", padre: "s-mediano", origenPos: 478, nombre: I18n, tipo: "motor", desde: 478, hasta: 745 },
    { id: "s-mediano-recurrente", padre: "s-mediano", origenPos: 840, nombre: I18n, tipo: "motor", desde: 840, hasta: 900 }
  ],
  descripcion: I18n, signoClave: I18n, variantes: I18n, meta
}
```
`tipo` del segmento: `mixto`, `motor` o `sensitivo`. En una rama, `desde` es igual a `origenPos`. El segmento principal no lleva `origenPos`.

### Músculo (`data/musculos.json`)
```ts
{
  id: "m-flexor-largo-pulgar", nombre: I18n, abreviatura?: "FLP",
  raices: [{ raiz: "r-c7", peso: "secundaria" }, { raiz: "r-c8", peso: "principal" }],
  inervacion: [{ segmento: "s-interoseo-anterior", pos: 575, nivel: "antebrazo" }],  // admite inervación doble
  accion: I18n, pruebaFuerza: ID | null /* t-...; null mientras no exista el test */, meta
}
```

### Territorio cutáneo y dermatoma (`data/territorios.json`, `data/dermatomas.json`)
```ts
{ id: "ct-mediano-palmar", nombre: I18n, segmento: "s-mediano", pos: 735, nivel: "antebrazo",
  raices: ["r-c6", "r-c7"], zonas: ["z-a-palma-lateral"], meta }
{ id: "d-c6", raiz: "r-c6", zonas: [...], meta }
```
`raices` del territorio indica qué raíces llevan esas fibras sensitivas; el motor lo necesita para las lesiones de plexo.

### Zona (`data/zonas.json`)
Las **zonas** (`z-...`) son las regiones dibujables del mapa corporal. El 2D y el 3D comparten los mismos IDs de zona. No llevan `meta` porque son regiones de dibujo, no afirmaciones clínicas.
```ts
{ id: "z-a-palma-lateral", nombre: I18n, vista: "anterior" | "posterior" }
```

### Reflejo (`data/reflejos.json`)
```ts
{ id: "rf-bicipital", nombre: I18n, raices: ["r-c5","r-c6"], nervio: "n-musculocutaneo", musculos: ["m-biceps-braquial"], meta }
```
`musculos` son los músculos que hacen el reflejo; deben estar inervados por `nervio`. En una lesión de nervio el reflejo sigue a sus músculos (ver `efectos`). `raices` se usa en las lesiones de raíz y plexo.

### Condición (`data/condiciones/<region>.json`, lista de condiciones)
Es una lesión en un lugar. **No lista lo que afecta: eso se calcula.**
```ts
{
  id: "i-tunel-carpiano", nombre: I18n,
  nombreCorto?: I18n,                               // rótulo del mapa del nervio («Túnel carpiano»); si falta, se usa nombre
  tipo: "atrapamiento" | "traumatica" | "radiculopatia" | "plexopatia",
  lugar: { segmento: "s-mediano", pos: 795, nivel: "muneca" }   // o { raiz: "r-c6" } o { plexo: "pl-tronco-superior" }
  preservaFrecuente: ID[],                          // p. ej., el FCU en el túnel cubital
  enRiesgoSinDeficit?: boolean,                     // túnel radial
  etiologia: I18n, clinica: I18n[],
  hallazgosClave: [{
    test: "t-phalen",
    sensibilidad: number|null, especificidad: number|null,
    LRpos: number|null, LRneg: number|null,
    fuente: ID|null
  }],
  diferencialCon: ID[], lamina: "lam-tunel-carpiano" | null,
  prevalenciaRelativa: "muy-alta" | "alta" | "media" | "baja" | "rara" | null,
  perla: I18n, meta
}
```
El valor diagnóstico de un test **solo vive aquí**, porque depende de la condición: el LR de Phalen es el del túnel carpiano, no un valor general del test.
Las láminas son componentes de `src/laminas/`, no datos: de `lamina` solo se valida el formato del ID.

### Test (`data/tests.json`)
```ts
{ id: "t-phalen", nombre: I18n, tipo: "provocacion" | "fuerza" | "sensibilidad" | "reflejo" | "neurodinamico" | "orientativo",
  procedimiento: I18n, positivo: I18n, meta }
```
`orientativo`: cuestionarios, pruebas vasculares y de integridad (Katz, Allen, tenodesis). Apoyan una condición en el paciente virtual, pero `siguienteTest()` no los propone para separar localizaciones.
La ficha de exploración muestra el valor diagnóstico leyendo los `hallazgosClave` de las condiciones que usan ese test.

### Hallazgo (lo que marca el usuario en el paciente virtual)
```ts
{ tipo: "fuerza", objetivo: "m-flexor-largo-pulgar", valor: "debil" | "normal" }
{ tipo: "sensibilidad", objetivo: "z-a-palma-lateral", valor: "alterada" | "normal" }
{ tipo: "reflejo", objetivo: "rf-bicipital", valor: "disminuido" | "normal" }
{ tipo: "test", objetivo: "t-phalen", valor: "positivo" | "negativo" }
```

### Caso clínico (`data/casos/*.json`, lista de casos)
```ts
{ id: "caso-...", titulo: I18n, historia: I18n, hallazgos: Hallazgo[], respuesta: ID /* condición */, explicacion: I18n, dificultad: 1-3, meta }
```

## Funciones del motor (`src/engine/`, funciones puras con tests)
- `efectos(condicion) → { musculos: {afectados, preservados, enRiesgo}, territorios: {...}, reflejos: {...}, dermatomas: {...} }`. `dermatomas` solo se rellena en las lesiones de raíz. Depende del tipo de `lugar`:
  - **Segmento:** recorre el árbol desde `lugar.pos` hacia distal (incluye las ramas cuyo `origenPos` es distal a la lesión). Los reflejos del nervio lesionado siguen a sus `musculos`: afectado si alguno está afectado, en riesgo si alguno está en riesgo y, si la lesión queda por debajo de todos, preservado.
  - **Raíz:** afectado todo músculo que tiene esa raíz como `principal`; si la tiene como `secundaria`, «en riesgo / posible». También los reflejos con esa raíz en `raices` y su dermatoma; los territorios de nervio no se usan. Preservados: el resto de músculos de los nervios que llevan esa raíz (p. ej., C6 → eminencia tenar).
  - **Plexo:** 1) calcula las raíces que lleva el elemento lesionado (recorriendo `de`); 2) busca los nervios que salen de él o de elementos distales a él (por `origen`); 3) dentro de esos nervios, marca como afectados los músculos y territorios cuyas raíces coinciden con las del elemento. Así, una lesión del cordón lateral afecta al pronador redondo (C6–C7) pero no a la eminencia tenar (C8–T1), aunque ambos sean del mediano, y respeta el romboides y el supraespinoso, cuyos nervios salen antes. En los músculos solo cuenta la raíz `principal` (Erb respeta el tríceps, C7). Preservados: lo que comparte raíz pero cuyo nervio sale antes del elemento lesionado, y lo que está en los nervios lesionados sin compartir raíz. Con inervación doble y solo uno de sus nervios lesionado, «en riesgo». Los reflejos siguen a sus `musculos`, como en las lesiones de nervio.
- `candidatas(musculo | territorio | dermatoma | zona) → condicion[]`: el razonamiento inverso. Incluye las lesiones de raíz y plexo; una zona del mapa de dermatomas apunta a la radiculopatía de su raíz.
- `comparar(a, b) → { diferencian, comparten, sensibilidad }`: para cada músculo y reflejo que altera alguna de las dos condiciones, su estado en A y en B (afectado, en riesgo o normal), según `efectos()`. Lo que una condición no menciona cuenta como normal en ella. `diferencian` va primero con lo que separa con claridad (afectado frente a normal) y lleva la `pruebaFuerza` de cada músculo. La sensibilidad se da aparte para A y para B, sin cruzarla (un dermatoma y un territorio no son el mismo hallazgo).
- `localizar(hallazgos) → ranking` (diseño de P3.1). Lo que espera cada condición sale de `efectos()`: músculo o reflejo «afectado» → alterado; «en riesgo» → posible; el resto (también lo que no menciona) → normal. Zona: lo que digan su territorio o su dermatoma; una lesión de raíz deja «posible» una zona de nervio cuyo territorio lleva esa raíz, y una lesión de nervio o plexo deja «posible» una zona de dermatoma si algún territorio afectado lleva esa raíz. Por hallazgo: **explica** +1 (+½ si solo es posible), **contradice** −2 (se esperaba alterado y es normal, o al revés), **concuerda** 0 (normal esperado, se muestra) y **sin evaluar** 0. Un test positivo de los `hallazgosClave` **solo desempata** mientras no tenga LR con fuente; un negativo no resta. Orden: puntos ↓, tests ↓, déficits predichos sin explorar ↑ (la más económica), `prevalenciaRelativa` (como orden, sin convertirla en número) y orden de `data/`. Solo salen las condiciones que explican algún hallazgo alterado. `agrupar()` junta los empates seguidos del mismo nervio como «nivel compatible». Los pesos (−2, ½) son parámetros del modelo, no cifras clínicas. Cómo entran los LR se decide cuando exista el primero con fuente.
- `siguienteTest(ranking, hallazgos) → sugerencia`: entre lo no explorado (músculos, reflejos y zonas), lo que separa con seguridad la 1.ª opción de la 2.ª (vale 3; separar 1.ª-3.ª vale 2 y 2.ª-3.ª, 1; «posible» no separa); a igualdad, músculo con prueba de fuerza, luego reflejo, luego zona. Si nada del grafo separa la 1.ª de la 2.ª, un test de provocación o neurodinámico de los `hallazgosClave` de una que no esté en la otra. Devuelve también lo que espera cada opción, para explicar «si está alterado → A; si es normal → B».

## Validación (`npm run validar`)
Falla si encuentra:
- IDs duplicados o referencias a IDs inexistentes;
- un músculo sin raíces o sin inervación;
- una `pos` fuera del tramo `desde`–`hasta` de su segmento, o una rama cuyo `origenPos` no cae en el tramo de su padre;
- una `pos` sin `nivel`, o un `nivel` que no está en la lista;
- un territorio cutáneo sin `raices`;
- un reflejo sin `musculos`, o con un músculo que no inerva su `nervio`;
- un texto sin `es`;
- una cifra (sensibilidad, especificidad, LR) sin fuente.

Además comprueba que cada archivo cumple el esquema de su entidad (campos, tipos, prefijo del ID), que cada nervio tiene un único segmento principal y que las ramas no forman ciclos.
