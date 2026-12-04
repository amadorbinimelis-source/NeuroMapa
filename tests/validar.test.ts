import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { validarDatos } from '../scripts/validar';
import { Condicion, I18n, Meta, Musculo, Test } from '../schema/index';

/*
 * Datos de prueba FICTICIOS: solo sirven para comprobar el validador.
 * No son anatomía real ni se usan en la app. Las cifras que aparecen aquí son inventadas a propósito.
 */
const txt = (es: string) => ({ es, ca: '', en: '' });
const meta = () => ({ fuentes: ['f-prueba'], revision: 'borrador', nota: null });

type Datos = Record<string, any>;

function datosMinimos(): Datos {
  return {
    'fuentes.json': [{ id: 'f-prueba', cita: 'Fuente de prueba', tipo: 'libro' }],
    'raices.json': [{ id: 'r-c6', nivel: 'C6', reflejos: ['rf-prueba'], dermatoma: 'd-c6', meta: meta() }],
    'plexo.json': [{ id: 'pl-prueba', tipo: 'cordon', nombre: txt('Cordón de prueba'), de: ['r-c6'], meta: meta() }],
    'nervios/prueba.json': {
      id: 'n-prueba',
      nombre: txt('Nervio de prueba'),
      origen: ['pl-prueba'],
      raices: ['r-c6'],
      segmentos: [
        { id: 's-prueba', padre: null, nombre: txt('Tronco'), tipo: 'mixto', desde: 0, hasta: 1000 },
        { id: 's-prueba-rama', padre: 's-prueba', origenPos: 400, nombre: txt('Rama'), tipo: 'motor', desde: 400, hasta: 700 },
      ],
      descripcion: txt('—'),
      signoClave: txt('—'),
      variantes: txt('—'),
      meta: meta(),
    },
    'musculos.json': [
      {
        id: 'm-prueba',
        nombre: txt('Músculo de prueba'),
        abreviatura: 'MP',
        raices: [{ raiz: 'r-c6', peso: 'principal' }],
        inervacion: [{ segmento: 's-prueba-rama', pos: 500, nivel: 'antebrazo' }],
        accion: txt('—'),
        pruebaFuerza: 't-prueba',
        meta: meta(),
      },
    ],
    'zonas.json': [{ id: 'z-prueba', nombre: txt('Zona de prueba'), vista: 'anterior' }],
    'territorios.json': [
      {
        id: 'ct-prueba', nombre: txt('Territorio de prueba'), segmento: 's-prueba', pos: 800, nivel: 'muneca',
        raices: ['r-c6'], zonas: ['z-prueba'], meta: meta(),
      },
    ],
    'dermatomas.json': [{ id: 'd-c6', raiz: 'r-c6', zonas: ['z-prueba'], meta: meta() }],
    'reflejos.json': [{ id: 'rf-prueba', nombre: txt('Reflejo de prueba'), raices: ['r-c6'], nervio: 'n-prueba', musculos: ['m-prueba'], meta: meta() }],
    'tests.json': [
      { id: 't-prueba', nombre: txt('Test de prueba'), tipo: 'fuerza', procedimiento: txt('—'), positivo: txt('—'), meta: meta() },
    ],
    'condiciones/prueba.json': [
      {
        id: 'i-prueba',
        nombre: txt('Condición de prueba'),
        tipo: 'atrapamiento',
        lugar: { segmento: 's-prueba', pos: 300, nivel: 'codo' },
        preservaFrecuente: [],
        etiologia: txt('—'),
        clinica: [txt('—')],
        hallazgosClave: [{ test: 't-prueba', sensibilidad: null, especificidad: null, LRpos: null, LRneg: null, fuente: null }],
        diferencialCon: [],
        lamina: 'lam-prueba',
        prevalenciaRelativa: null,
        perla: txt('—'),
        meta: meta(),
      },
    ],
    'casos/prueba.json': [
      {
        id: 'caso-prueba',
        titulo: txt('Caso de prueba'),
        historia: txt('—'),
        hallazgos: [{ tipo: 'fuerza', objetivo: 'm-prueba', valor: 'debil' }],
        respuesta: 'i-prueba',
        explicacion: txt('—'),
        dificultad: 1,
        meta: meta(),
      },
    ],
  };
}

/** Escribe los datos en una carpeta temporal y devuelve los errores de la validación. */
function validar(datos: Datos): string[] {
  const dir = mkdtempSync(join(tmpdir(), 'neuromapa-'));
  for (const [nombre, contenido] of Object.entries(datos)) {
    mkdirSync(dirname(join(dir, nombre)), { recursive: true });
    writeFileSync(join(dir, nombre), typeof contenido === 'string' ? contenido : JSON.stringify(contenido));
  }
  return validarDatos(dir).errores;
}

/** Comprueba que hay exactamente un error y que contiene todos los textos dados. */
function esperarUnError(errores: string[], ...textos: string[]) {
  expect(errores, errores.join('\n')).toHaveLength(1);
  for (const t of textos) expect(errores[0]).toContain(t);
}

describe('npm run validar', () => {
  it('pasa con la carpeta data/ actual', () => {
    expect(validarDatos(resolve(__dirname, '../data')).errores).toEqual([]);
  });

  it('pasa con un grafo mínimo correcto (todas las entidades)', () => {
    expect(validar(datosMinimos())).toEqual([]);
  });

  describe('detecta un ID roto', () => {
    it('en la inervación de un músculo', () => {
      const d = datosMinimos();
      d['musculos.json'][0].inervacion[0].segmento = 's-inexistente';
      esperarUnError(validar(d), 'm-prueba', 'inervacion[0].segmento', '«s-inexistente» no existe');
    });

    it('en los músculos de un reflejo', () => {
      const d = datosMinimos();
      d['reflejos.json'][0].musculos = ['m-inexistente'];
      esperarUnError(validar(d), 'rf-prueba', 'musculos[0]', '«m-inexistente» no existe');
    });

    it('en las fuentes de meta', () => {
      const d = datosMinimos();
      d['tests.json'][0].meta.fuentes = ['f-inventada'];
      esperarUnError(validar(d), 't-prueba', 'meta.fuentes[0]', '«f-inventada» no existe');
    });

    it('en la respuesta de un caso', () => {
      const d = datosMinimos();
      d['casos/prueba.json'][0].respuesta = 'i-no-existe';
      esperarUnError(validar(d), 'caso-prueba', '«i-no-existe» no existe');
    });
  });

  describe('detecta una cifra sin fuente', () => {
    it('LR+ sin fuente', () => {
      const d = datosMinimos();
      d['condiciones/prueba.json'][0].hallazgosClave[0].LRpos = 2.5; // cifra ficticia
      esperarUnError(validar(d), 'i-prueba', 't-prueba', 'cifra sin fuente', 'LRpos');
    });

    it('sensibilidad y especificidad sin fuente', () => {
      const d = datosMinimos();
      Object.assign(d['condiciones/prueba.json'][0].hallazgosClave[0], { sensibilidad: 0.5, especificidad: 0.5 }); // ficticias
      esperarUnError(validar(d), 'cifra sin fuente', 'sensibilidad, especificidad');
    });

    it('la misma cifra con fuente sí pasa', () => {
      const d = datosMinimos();
      Object.assign(d['condiciones/prueba.json'][0].hallazgosClave[0], { LRpos: 2.5, fuente: 'f-prueba' }); // ficticia
      expect(validar(d)).toEqual([]);
    });

    it('un test con cifras propias (modelo antiguo) no se acepta', () => {
      const d = datosMinimos();
      d['tests.json'][0].LRpos = 2.5; // ficticia
      esperarUnError(validar(d), 't-prueba');
    });
  });

  it('detecta un ID repetido entre archivos', () => {
    const d = datosMinimos();
    d['zonas.json'].push({ id: 'm-prueba', nombre: txt('x'), vista: 'anterior' });
    const errores = validar(d);
    expect(errores.some((e) => e.includes('ID duplicado «m-prueba»'))).toBe(true);
  });

  it('detecta un JSON mal escrito', () => {
    esperarUnError(validar({ 'zonas.json': '{ "id": ' }), 'zonas.json', 'no es un JSON válido');
  });

  it('detecta un archivo que no corresponde a ninguna entidad', () => {
    esperarUnError(validar({ ...datosMinimos(), 'otros.json': [] }), 'otros.json', 'archivo no reconocido');
  });

  it('detecta un músculo sin raíces o sin inervación', () => {
    const d = datosMinimos();
    d['musculos.json'][0].raices = [];
    d['musculos.json'][0].inervacion = [];
    const errores = validar(d);
    expect(errores.join('\n')).toContain('Músculo sin raíces');
    expect(errores.join('\n')).toContain('Músculo sin inervación');
  });

  it('detecta una pos fuera del tramo de su segmento', () => {
    const d = datosMinimos();
    d['musculos.json'][0].inervacion[0].pos = 900; // la rama va de 400 a 700
    esperarUnError(validar(d), 'm-prueba', 'pos 900 fuera del tramo 400–700 de s-prueba-rama');
  });

  it('detecta una rama cuyo origenPos no cae en el tramo de su padre', () => {
    const d = datosMinimos();
    const tronco = d['nervios/prueba.json'].segmentos[0];
    tronco.hasta = 300; // la rama sale en 400
    d['territorios.json'][0].pos = 200;
    d['condiciones/prueba.json'][0].lugar.pos = 100;
    esperarUnError(validar(d), 's-prueba-rama', 'origenPos 400 fuera del tramo 0–300');
  });

  it('detecta una pos sin nivel y un nivel que no está en la lista', () => {
    const d = datosMinimos();
    delete d['territorios.json'][0].nivel;
    d['musculos.json'][0].inervacion[0].nivel = 'hombro';
    delete d['condiciones/prueba.json'][0].lugar.nivel;
    const errores = validar(d).join('\n');
    expect(errores).toContain('ct-prueba › nivel: Falta «nivel» junto a la pos');
    expect(errores).toContain('nivel «hombro» no está en la lista');
    expect(errores).toContain('i-prueba › lugar.nivel: Falta «nivel» junto a la pos');
  });

  it('detecta un territorio cutáneo sin raíces', () => {
    const d = datosMinimos();
    delete d['territorios.json'][0].raices;
    esperarUnError(validar(d), 'ct-prueba', 'Territorio cutáneo sin raíces');
  });

  it('detecta un texto sin castellano', () => {
    const d = datosMinimos();
    d['reflejos.json'][0].nombre = { es: '', ca: 'Reflex', en: 'Reflex' };
    esperarUnError(validar(d), 'rf-prueba', 'nombre.es', 'Falta el texto en castellano');
  });

  it('detecta un ID con el prefijo equivocado', () => {
    const d = datosMinimos();
    d['zonas.json'][0].id = 'x-prueba';
    const errores = validar(d).join('\n');
    expect(errores).toContain('El ID debe empezar por «z-»');
  });

  it('detecta un nervio con dos segmentos principales', () => {
    const d = datosMinimos();
    d['nervios/prueba.json'].segmentos[1].padre = null;
    delete d['nervios/prueba.json'].segmentos[1].origenPos;
    esperarUnError(validar(d), 'n-prueba', 'exactamente un segmento principal');
  });

  it('detecta un reflejo cuyo músculo es de otro nervio', () => {
    const d = datosMinimos();
    d['nervios/otro.json'] = {
      ...d['nervios/prueba.json'],
      id: 'n-otro',
      segmentos: [{ id: 's-otro', padre: null, nombre: txt('Otro'), tipo: 'mixto', desde: 0, hasta: 1000 }],
    };
    d['reflejos.json'][0].nervio = 'n-otro';
    esperarUnError(validar(d), 'rf-prueba', 'musculos[0]', 'no está inervado por n-otro');
  });
});

describe('esquemas', () => {
  it('exige el texto en castellano', () => {
    expect(I18n.safeParse({ es: '', ca: 'x', en: 'x' }).success).toBe(false);
    expect(I18n.safeParse({ es: 'Nervio mediano' }).success).toBe(true);
  });

  it('solo acepta los tres estados de revisión', () => {
    expect(Meta.safeParse({ fuentes: [], revision: 'borrador', nota: null }).success).toBe(true);
    expect(Meta.safeParse({ fuentes: [], revision: 'aprobado', nota: null }).success).toBe(false);
  });

  it('sensibilidad y especificidad van de 0 a 1', () => {
    const c = datosMinimos()['condiciones/prueba.json'][0];
    c.hallazgosClave[0] = { ...c.hallazgosClave[0], sensibilidad: 85, fuente: 'f-prueba' }; // 85 en vez de 0,85
    expect(Condicion.safeParse(c).success).toBe(false);
  });

  it('un lugar es segmento+pos+nivel, raíz o plexo, nunca dos a la vez', () => {
    const c = datosMinimos()['condiciones/prueba.json'][0];
    expect(Condicion.safeParse({ ...c, lugar: { raiz: 'r-c6' } }).success).toBe(true);
    expect(Condicion.safeParse({ ...c, lugar: { plexo: 'pl-prueba' } }).success).toBe(true);
    expect(Condicion.safeParse({ ...c, lugar: { raiz: 'r-c6', plexo: 'pl-prueba' } }).success).toBe(false);
  });

  it('rechaza campos que no están en el modelo', () => {
    const m = datosMinimos()['musculos.json'][0];
    expect(Musculo.safeParse({ ...m, afectadoPor: ['i-prueba'] }).success).toBe(false);
    const t = datosMinimos()['tests.json'][0];
    expect(Test.safeParse(t).success).toBe(true);
  });
});
