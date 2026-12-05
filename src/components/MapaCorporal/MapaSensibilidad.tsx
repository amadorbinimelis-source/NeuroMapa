/**
 * Mapa corporal para marcar la sensibilidad del paciente virtual. Dos capas (nervio periférico y dermatomas,
 * decisión A de P3.1). Cada toque: sin explorar → alterada → normal → sin explorar.
 * Mismas formas que el mapa del Atlas (src/dibujo/mapaCorporal.ts).
 */
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { DETALLES, FIGURAS, FORMAS_DERMATOMA, FORMAS_NERVIO, LIENZO, SILUETA, type Forma } from '../../dibujo/mapaCorporal';
import { useTr } from '../../views/atlas/analisis';

type Capa = 'nervio' | 'dermatomas';
const SIGUIENTE: Record<string, string | null> = { '': 'alterada', alterada: 'normal', normal: null };

function FormaSvg({ forma, ...props }: { forma: Forma } & React.SVGProps<SVGElement>) {
  if ('poligono' in forma) return <polygon points={forma.poligono} {...(props as React.SVGProps<SVGPolygonElement>)} />;
  const [cx, cy, rx, ry] = forma.elipse;
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} {...(props as React.SVGProps<SVGEllipseElement>)} />;
}

export function MapaSensibilidad({
  marcados,
  alMarcar,
  destacado,
}: {
  marcados: Record<string, string>;
  alMarcar: (zona: string, valor: string | null) => void;
  destacado?: string | null;
}) {
  const { t } = useTranslation();
  const tr = useTr();
  const capaInicial: Capa = destacado && destacado in FORMAS_DERMATOMA ? 'dermatomas' : 'nervio';
  const [capa, setCapa] = useState<Capa>(capaInicial);
  const vistas = ['anterior', 'posterior'] as const;
  const formas: Record<string, Forma & { color?: string }> = capa === 'nervio' ? FORMAS_NERVIO : FORMAS_DERMATOMA;
  const nombre = (z: string) => tr(grafo.zonas.find((x) => x.id === z)!.nombre);
  const tocar = (z: string) => alMarcar(z, SIGUIENTE[marcados[z] ?? '']);
  const silueta = (clase?: string) =>
    SILUETA.map((s, i) => (s.tipo === 'path' ? <path key={i} {...s.atributos} className={clase} /> : <rect key={i} {...s.atributos} className={clase} />));
  const marcadasEnMapa = Object.keys(marcados).filter((z) => z.startsWith('z-'));

  return (
    <div className="mapa mapa-sensibilidad">
      <div className="mapa-cabecera">
        <div className="seg" role="group" aria-label={t('atlas.mapa.capa')}>
          <button aria-pressed={capa === 'nervio'} onClick={() => setCapa('nervio')}>
            {t('atlas.mapa.nervioPeriferico')}
          </button>
          <button aria-pressed={capa === 'dermatomas'} onClick={() => setCapa('dermatomas')}>
            {t('atlas.mapa.dermatomas')}
          </button>
        </div>
      </div>
      <svg className="mapa-svg" viewBox={`0 0 ${LIENZO.ancho} ${LIENZO.alto}`} role="group" aria-label={t('paciente.sensibilidad.aria')}>
        <defs>
          <linearGradient id="relleno-paciente" x1={0} y1={0} x2={1} y2={1}>
            <stop offset={0} stopColor="var(--limb)" />
            <stop offset={1} stopColor="var(--limb2)" />
          </linearGradient>
          <clipPath id="recorte-paciente">{silueta()}</clipPath>
        </defs>
        {vistas.map((v) => (
          <g key={v} transform={FIGURAS[v].transform}>
            {silueta('limb-o')}
            {silueta('limb-p')}
            <g clipPath="url(#recorte-paciente)">
              {grafo.zonas
                .filter((z) => z.vista === v && z.id in formas)
                .map((z) => {
                  const estado = marcados[z.id] ?? '';
                  const etiqueta = `${nombre(z.id)}: ${t(`paciente.estado.${estado || 'sinExplorar'}`)}`;
                  return (
                    <FormaSvg
                      key={z.id}
                      forma={formas[z.id]}
                      fill={capa === 'dermatomas' ? formas[z.id].color : undefined}
                      className={['zs', capa === 'dermatomas' ? 'derm' : '', estado, destacado === z.id ? 'destacado' : ''].filter(Boolean).join(' ')}
                      role="button"
                      tabIndex={0}
                      aria-label={etiqueta}
                      onClick={() => tocar(z.id)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tocar(z.id))}
                    >
                      <title>{etiqueta}</title>
                    </FormaSvg>
                  );
                })}
            </g>
            {DETALLES.map((d) => (
              <path key={d} d={d} className="det" />
            ))}
          </g>
        ))}
        {vistas.map((v) => (
          <text key={v} x={FIGURAS[v].etiquetaX} y={558} className="figlbl">
            {t(`atlas.mapa.${v}`).toUpperCase()}
          </text>
        ))}
      </svg>
      <div className="mapa-leyenda">
        <span><i className="ley-alt" />{t('paciente.estado.alterada')}</span>
        <span><i className="ley-nor" />{t('paciente.estado.normal')}</span>
        <span>{t('paciente.sensibilidad.ayuda')}</span>
      </div>
      {marcadasEnMapa.length > 0 && (
        <div className="chips zonas-marcadas">
          {marcadasEnMapa.map((z) => (
            <button key={z} className={`chip ${marcados[z] === 'alterada' ? 'aff' : 'spare'}`} onClick={() => alMarcar(z, null)} aria-label={t('paciente.quitar', { que: nombre(z) })}>
              {nombre(z)} · {t(`paciente.estado.${marcados[z]}`)} ✕
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
