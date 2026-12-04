import { useEffect, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Icono, Logo, type NombreIcono } from './components/Icono';
import { AvisoInicial } from './components/AvisoInicial';
import Atlas from './views/Atlas';
import RaicesPlexo from './views/RaicesPlexo';
import PacienteVirtual from './views/PacienteVirtual';
import Fichas from './views/Fichas';
import Casos from './views/Casos';
import Ajustes from './views/Ajustes';

type Modulo = { id: NombreIcono; Vista: ComponentType };

const MODULOS: Modulo[] = [
  { id: 'atlas', Vista: Atlas },
  { id: 'raices', Vista: RaicesPlexo },
  { id: 'paciente', Vista: PacienteVirtual },
  { id: 'fichas', Vista: Fichas },
  { id: 'casos', Vista: Casos },
];

// Navegación por la dirección (#/atlas, #/ajustes…): así funciona el botón «atrás» del móvil.
const rutaActual = () => window.location.hash.replace(/^#\/?/, '') || 'atlas';

function useRuta() {
  const [ruta, setRuta] = useState(rutaActual);
  useEffect(() => {
    const alCambiar = () => setRuta(rutaActual());
    window.addEventListener('hashchange', alCambiar);
    return () => window.removeEventListener('hashchange', alCambiar);
  }, []);
  return ruta;
}

const ir = (ruta: string) => {
  window.location.hash = '/' + ruta;
};

export default function App() {
  const { t } = useTranslation();
  const ruta = useRuta();
  const enAjustes = ruta === 'ajustes';
  const modulo = MODULOS.find((m) => m.id === ruta) ?? MODULOS[0];

  useEffect(() => {
    document.title = t('app.nombre');
  }, [t]);

  const volver = () => (window.history.length > 1 ? window.history.back() : ir('atlas'));

  return (
    <div className="app">
      <header className="cabecera">
        <Logo />
        <div className="marca">
          <b>{t('app.nombre')}</b>
          <small>{t('app.subtitulo')}</small>
        </div>
        {!enAjustes && (
          <button className="boton-icono" onClick={() => ir('ajustes')} aria-label={t('ajustes.abrir')}>
            <Icono nombre="ajustes" />
          </button>
        )}
      </header>

      <main className={'contenido' + (!enAjustes && ['atlas', 'raices', 'paciente'].includes(modulo.id) ? ' contenido-lleno' : '')}>{enAjustes ? <Ajustes onVolver={volver} /> : <modulo.Vista />}</main>

      <nav className="pestanas" aria-label={t('pestanas.navegacion')}>
        {MODULOS.map((m) => {
          const activa = !enAjustes && m.id === modulo.id;
          return (
            <a key={m.id} href={`#/${m.id}`} className="pestana" aria-current={activa ? 'page' : undefined}>
              <Icono nombre={m.id} />
              <span>{t(`pestanas.${m.id}`)}</span>
            </a>
          );
        })}
      </nav>

      <AvisoInicial />
    </div>
  );
}
