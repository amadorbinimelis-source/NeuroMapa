# 02 · Modelo de datos

El corazón de la app es un **grafo**. Todo es una entidad con ID estable, y las vistas y el motor solo leen el grafo.

## Convenciones
- **IDs:** minúsculas, con guiones y prefijo de tipo, inmutables. Ejemplos: `r-c6`, `pl-tronco-superior`, `n-mediano`, `s-mediano-antebrazo`, `m-flexor-largo-pulgar`, `ct-mediano-palmar`, `d-c6`, `i-tunel-carpiano`, `t-phalen`.
- **Textos traducibles:** `{ "es": "...", "ca": "...", "en": "..." }`. El castellano es obligatorio; los otros dos pueden quedar vacíos hasta que se traduzcan.
- **Metadatos en toda entidad clínica:**
  ```json
  "meta": { "fuentes": ["f-netter-7", "f-kendall-5"], "revision": "borrador", "nota": null }
  ```
  `revision` puede ser `borrador`, `revisado` o `validado`. Solo el autor marca `validado`.
- **Posición a lo largo de un nervio:** `pos` es un número de 0 a 1000 que ordena de proximal a distal dentro de cada segmento. Va acompañado de `nivel` (`axila`, `brazo`, `codo`, `antebrazo`, `muneca`, `mano`). Los mapas 2D usan `pos` para dibujar y el motor lo usa para saber qué es distal a qué.

## Entidades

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

### Nervio y segmentos (`data/nervios/<nervio>.json`)
Un nervio es un **árbol de segmentos**: un segmento principal y sus ramas, que pueden tener a su vez sub-ramas.
```ts
{
  id: "n-mediano", nombre: I18n, origen: ["pl-cordon-lateral", "pl-cordon-medial"],
  raices: ["r-c6","r-c7","r-c8","r-t1"],
  segmentos: [
    { id: "s-mediano", padre: null, nombre: I18n, tipo: "mixto", desde: 0, hasta: 975 },
    { id: "s-interoseo-anterior", padre: "s-mediano", origenPos: 478, nombre: I18n, tipo: "motor", desde: 478, hasta: 745 },
    { id: "s-mediano-recurrente", padre: "s-mediano", origenPos: 840, tipo: "motor", ... }
  ],
  descripcion: I18n, signoClave: I18n, variantes: I18n, meta
}
```

### Músculo (`data/musculos.json`)
```ts
{
  id: "m-flexor-largo-pulgar", nombre: I18n, abreviatura: "FLP",
  raices: [{ raiz: "r-c7", peso: "secundaria" }, { raiz: "r-c8", peso: "principal" }],
  inervacion: [{ segmento: "s-interoseo-anterior", pos: 575 }],  // admite inervación doble
  accion: I18n, pruebaFuerza: ID /* t-... */, meta
}
```

### Territorio cutáneo y dermatoma (`data/territorios.json`, `data/dermatomas.json`)
```ts
{ id: "ct-mediano-palmar", nombre: I18n, segmento: "s-mediano", pos: 735, zonas: ["z-a-palma-lateral"], meta }
{ id: "d-c6", raiz: "r-c6", zonas: [...], meta }
```
Las **zonas** (`z-...`) son las regiones dibujables del mapa corporal. El 2D y el 3D comparten los mismos IDs de zona.

### Reflejo (`data/reflejos.json`)
```ts
{ id: "rf-bicipital", nombre: I18n, raices: ["r-c5","r-c6"], nervio: "n-musculocutaneo", meta }
```

### Condición (`data/condiciones/<region>.json`)
Es una lesión en un lugar. **No lista lo que afecta: eso se calcula.**
```ts
{
  id: "i-tunel-carpiano", nombre: I18n,
  tipo: "atrapamiento" | "traumatica" | "radiculopatia" | "plexopatia",
  lugar: { segmento: "s-mediano", pos: 795 }      // o { raiz: "r-c6" } o { plexo: "pl-tronco-superior" }
  preservaFrecuente: ID[],                          // p. ej., el FCU en el túnel cubital
  enRiesgoSinDeficit?: boolean,                     // túnel radial
  etiologia: I18n, clinica: I18n[],
  hallazgosClave: [{ test: "t-phalen", LRpos: number|null, LRneg: number|null, fuente: ID|null }],
  diferencialCon: ID[], lamina: "lam-tunel-carpiano",
  prevalenciaRelativa: "muy-alta" | "alta" | "media" | "baja" | "rara" | null,
  perla: I18n, meta
}
```

### Test (`data/tests.json`)
```ts
{ id: "t-phalen", nombre: I18n, tipo: "provocacion" | "fuerza" | "sensibilidad" | "reflejo" | "neurodinamico",
  procedimiento: I18n, positivo: I18n, sensibilidad: number|null, especificidad: number|null,
  LRpos: number|null, LRneg: number|null, fuente: ID|null, meta }
```

### Hallazgo (lo que marca el usuario en el paciente virtual)
```ts
{ tipo: "fuerza", objetivo: "m-flexor-largo-pulgar", valor: "debil" | "normal" }
{ tipo: "sensibilidad", objetivo: "z-a-palma-lateral", valor: "alterada" | "normal" }
{ tipo: "reflejo", objetivo: "rf-bicipital", valor: "disminuido" | "normal" }
{ tipo: "test", objetivo: "t-phalen", valor: "positivo" | "negativo" }
```

### Caso clínico (`data/casos/*.json`)
```ts
{ id, titulo: I18n, historia: I18n, hallazgos: Hallazgo[], respuesta: ID /* condición */, explicacion: I18n, dificultad: 1-3, meta }
```

## Funciones del motor (`src/engine/`, funciones puras con tests)
- `efectos(condicion) → { musculos: {afectados, preservados, enRiesgo}, territorios: {...}, reflejos: {...} }`. Recorre el árbol desde `lugar` hacia distal. Para raíces y plexo, usa `raices` de músculos, dermatomas y reflejos.
- `candidatas(musculo | zona) → condicion[]`: el razonamiento inverso.
- `localizar(hallazgos) → ranking`: para cada condición, compara lo esperado con lo observado. Devuelve una puntuación de coherencia, la lista de lo que **explica**, lo que **contradice** y lo que **no evalúa**. Después ajusta con `prevalenciaRelativa` y los LR de los tests disponibles.
- `siguienteTest(ranking) → test`: el hallazgo que mejor separa las dos o tres primeras opciones.

## Validación (`npm run validar`)
Falla si encuentra:
- IDs duplicados o referencias a IDs inexistentes;
- un músculo sin raíces o sin inervación;
- una `pos` fuera del rango de su segmento;
- un texto sin `es`;
- una cifra (LR, sensibilidad) sin fuente.
