/**
 * Pestañas de exploración del paciente virtual: fuerza (por grupos de acción), sensibilidad, reflejos y tests.
 */
import { useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { rangoRaices } from '../../dibujo/disenoDiagrama';
import { localizar } from '../../engine/localizar';
import { GRUPOS_MUSCULOS } from '../../paciente/grupos';
import { MapaSensibilidad } from '../../components/MapaCorporal/MapaSensibilidad';
import { useTr } from '../atlas/analisis';
import { comoHallazgos, usePaciente } from './estado';

/** Fila con dos botones (decisión D2): tocar el marcado lo deja «sin explorar». */
function Fila({ id, titulo, detalle, opciones }: { id: string; titulo: string; detalle?: string | null; opciones: [string, string] }) {
  const { t } = useTranslation();
  const valor = usePaciente((s) => s.marcados[id]);
  const destacado = usePaciente((s) => s.destacado === id);
  const marcar = usePaciente((s) => s.marcar);
  return (
    <div className={'fila' + (destacado ? ' destacado' : '')} id={`fila-${id}`}>
      <div className="fila-texto">
        <span>{titulo}</span>
        {detalle && <small>{detalle}</small>}
      </div>
      <div className="fila-botones" role="group" aria-label={titulo}>
        {opciones.map((o) => (
          <button key={o} className={`op op-${o}`} aria-pressed={valor === o} onClick={() => marcar(id, valor === o ? null : o)}>
            {t(`paciente.estado.${o}`)}
          </button>
        ))}
      </div>
    </div>
  );
}

function Fuerza() {
  const { t } = useTranslation();
  const tr = useTr();
  const marcados = usePaciente((s) => s.marcados);
  return (
    <>
      {GRUPOS_MUSCULOS.map((g) => {
        const n = g.musculos.filter((m) => marcados[m]).length;
        return (
          <section key={g.clave} className="grupo">
            <h3>
              {t(`paciente.grupos.${g.clave}`)} {n > 0 && <small>· {n}</small>}
            </h3>
            {g.musculos.map((id) => {
              const m = grafo.musculos.find((x) => x.id === id)!;
              const prueba = m.pruebaFuerza ? grafo.tests.find((x) => x.id === m.pruebaFuerza) : null;
              const raices = rangoRaices(m.raices.map((r) => r.raiz), grafo);
              return <Fila key={id} id={id} titulo={tr(m.nombre)} detalle={prueba ? `${tr(prueba.nombre)} · ${raices}` : raices} opciones={['normal', 'debil']} />;
            })}
          </section>
        );
      })}
    </>
  );
}

function Reflejos() {
  const tr = useTr();
  return (
    <section className="grupo">
      {grafo.reflejos.map((r) => (
        <Fila key={r.id} id={r.id} titulo={tr(r.nombre)} detalle={rangoRaices(r.raices, grafo)} opciones={['normal', 'disminuido']} />
      ))}
    </section>
  );
}

// Tests que se marcan en esta pestaña (los de fuerza y sensibilidad van por músculo y por zona).
const CLINICOS = new Set(['provocacion', 'neurodinamico', 'orientativo']);
const TESTS_CLINICOS = grafo.tests.filter((x) => CLINICOS.has(x.tipo));

function Tests() {
  const { t } = useTranslation();
  const tr = useTr();
  const marcados = usePaciente((s) => s.marcados);
  const todos = TESTS_CLINICOS;
  // Los relevantes ahora: tests clínicos de los hallazgosClave de las 3 primeras opciones.
  const relevantes = useMemo(() => {
    const top = localizar(comoHallazgos(marcados), grafo).slice(0, 3);
    const ids = new Set(top.flatMap((r) => grafo.condiciones.find((c) => c.id === r.condicion)!.hallazgosClave.map((k) => k.test)));
    return TESTS_CLINICOS.filter((x) => ids.has(x.id));
  }, [marcados]);
  const fila = (x: (typeof todos)[number]) => <Fila key={x.id} id={x.id} titulo={tr(x.nombre)} opciones={['negativo', 'positivo']} />;
  return (
    <>
      {relevantes.length > 0 && (
        <section className="grupo">
          <h3>{t('paciente.tests.relevantes')}</h3>
          {relevantes.map(fila)}
        </section>
      )}
      <details className="grupo" open={relevantes.length === 0}>
        <summary>{t('paciente.tests.todos', { n: todos.length })}</summary>
        {todos.filter((x) => !relevantes.includes(x)).map(fila)}
      </details>
    </>
  );
}

export function Exploracion() {
  const pestana = usePaciente((s) => s.pestana);
  const destacado = usePaciente((s) => s.destacado);
  const marcados = usePaciente((s) => s.marcados);
  const marcar = usePaciente((s) => s.marcar);

  // Tras «¿Qué exploro ahora?», la fila sugerida se pone a la vista (y se abre su «details» si hace falta).
  useEffect(() => {
    if (!destacado) return;
    const el = document.getElementById(`fila-${destacado}`);
    const detalles = el?.closest('details');
    if (detalles) detalles.open = true;
    el?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  }, [destacado, pestana]);

  return (
    <div className="exploracion">
      {pestana === 'fuerza' && <Fuerza />}
      {pestana === 'sensibilidad' && <MapaSensibilidad marcados={marcados} alMarcar={marcar} destacado={destacado} />}
      {pestana === 'reflejos' && <Reflejos />}
      {pestana === 'tests' && <Tests />}
    </div>
  );
}
