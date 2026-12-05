/**
 * Paciente virtual (P3.3): marcar fuerza, sensibilidad, reflejos y tests; ranking en vivo de localizaciones
 * compatibles y «¿Qué exploro ahora?». Todo el razonamiento sale del motor (src/engine/).
 */
import { useTranslation } from 'react-i18next';
import { HojaInferior } from '../components/Panel/HojaInferior';
import { Exploracion } from './paciente/Exploracion';
import { PanelRanking, TituloPaciente } from './paciente/Ranking';
import { tipoDe, usePaciente, type Pestana } from './paciente/estado';
import '../styles/atlas.css';
import '../styles/paciente.css';

const PESTANAS: Pestana[] = ['fuerza', 'sensibilidad', 'reflejos', 'tests'];
const TIPO: Record<Pestana, string> = { fuerza: 'fuerza', sensibilidad: 'sensibilidad', reflejos: 'reflejo', tests: 'test' };

export default function PacienteVirtual() {
  const { t } = useTranslation();
  const { pestana, cambiarPestana, hoja, cambiarHoja, marcados } = usePaciente();
  const cuenta = (p: Pestana) => Object.keys(marcados).filter((id) => tipoDe(id) === TIPO[p]).length;

  return (
    <div className="paciente-vista">
      <div className="atlas-cabecera">
        <div className="seg seg-pestanas" role="tablist" aria-label={t('paciente.pestanas.aria')}>
          {PESTANAS.map((p) => (
            <button key={p} role="tab" aria-selected={pestana === p} aria-pressed={pestana === p} onClick={() => cambiarPestana(p)}>
              {t(`paciente.pestanas.${p}`)}
              {cuenta(p) > 0 && <span className="cuenta">{cuenta(p)}</span>}
            </button>
          ))}
        </div>
      </div>
      <section className="tarjeta tarjeta-exploracion">
        <Exploracion />
      </section>
      <HojaInferior titulo={<TituloPaciente />} hoja={hoja} cambiarHoja={cambiarHoja}>
        <PanelRanking />
      </HojaInferior>
    </div>
  );
}
