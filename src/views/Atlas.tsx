import { useTranslation } from 'react-i18next';
import { grafo } from '../data/grafo';
import { NERVIOS_CON_PESTANA } from '../dibujo/diagrama';
import { rangoRaices } from '../dibujo/disenoDiagrama';
import { Diagrama } from '../components/Diagrama/Diagrama';
import { MapaCorporal } from '../components/MapaCorporal/MapaCorporal';
import { HojaInferior } from '../components/Panel/HojaInferior';
import { PanelClinico, TituloPanel } from '../components/Panel/PanelClinico';
import { DefinicionesLaminas } from '../laminas/piezas';
import { useTr } from './atlas/analisis';
import { useAtlas } from './atlas/estado';
import '../styles/atlas.css';

export default function Atlas() {
  const { t } = useTranslation();
  const tr = useTr();
  const { nervio, vista, cambiarNervio, cambiarVista, hoja, cambiarHoja, seleccion } = useAtlas();
  const nervios = NERVIOS_CON_PESTANA.map((id) => grafo.nervios.find((n) => n.id === id)!);

  return (
    <div className="atlas" data-vista={vista}>
      <DefinicionesLaminas />
      <div className="atlas-cabecera">
        <nav className="tabs" role="tablist" aria-label={t('atlas.nervios')}>
          {nervios.map((n) => (
            <button
              key={n.id}
              className="tab"
              role="tab"
              aria-selected={n.id === nervio}
              onClick={() => n.id !== nervio && cambiarNervio(n.id)}
            >
              {tr(n.segmentos.find((s) => !s.padre)!.nombre)}
              <span>{rangoRaices(n.raices, grafo)}</span>
            </button>
          ))}
        </nav>
        <div className="seg seg-vista" role="group" aria-label={t('atlas.vistas')}>
          <button aria-pressed={vista === 'diagrama'} onClick={() => cambiarVista('diagrama')}>
            {t('atlas.vistaNervio')}
          </button>
          <button aria-pressed={vista === 'mapa'} onClick={() => cambiarVista('mapa')}>
            {t('atlas.vistaMapa')}
          </button>
        </div>
      </div>

      <section className="tarjeta tarjeta-diagrama">
        <Diagrama />
      </section>
      <section className="tarjeta tarjeta-mapa">
        <MapaCorporal />
      </section>

      <HojaInferior titulo={<TituloPanel />} hoja={hoja} cambiarHoja={cambiarHoja} reinicio={`${nervio}|${seleccion?.tipo}|${seleccion?.id}`}>
        <PanelClinico />
      </HojaInferior>
    </div>
  );
}
