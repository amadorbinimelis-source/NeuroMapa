/**
 * Mapa corporal del miembro superior derecho (anterior y posterior) con dos capas: nervio periférico y dermatomas.
 * Las formas salen de src/dibujo/mapaCorporal.ts; qué nervio o raíz corresponde a cada zona, de data/.
 */
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { NERVIOS_CON_PESTANA } from '../../dibujo/diagrama';
import {
  DETALLES, FIGURAS, FORMAS_DERMATOMA, FORMAS_NERVIO, LIENZO, ROTULOS_LADO, SILUETA, type Forma,
} from '../../dibujo/mapaCorporal';
import { nervioDeSegmento, useAnalisis, useTr } from '../../views/atlas/analisis';
import { useAtlas } from '../../views/atlas/estado';

const conPestana = (n: string | null) => !!n && (NERVIOS_CON_PESTANA as readonly string[]).includes(n);

function Silueta({ clase }: { clase?: string }) {
  return (
    <>
      {SILUETA.map((s, i) =>
        s.tipo === 'path' ? <path key={i} {...s.atributos} className={clase} /> : <rect key={i} {...s.atributos} className={clase} />,
      )}
    </>
  );
}

function FormaSvg({ forma, ...props }: { forma: Forma } & React.SVGProps<SVGElement>) {
  if ('poligono' in forma) return <polygon points={forma.poligono} {...(props as React.SVGProps<SVGPolygonElement>)} />;
  const [cx, cy, rx, ry] = forma.elipse;
  return <ellipse cx={cx} cy={cy} rx={rx} ry={ry} {...(props as React.SVGProps<SVGEllipseElement>)} />;
}

export function MapaCorporal() {
  const { t } = useTranslation();
  const tr = useTr();
  const { nervio, efectos } = useAnalisis();
  const { capa, seleccion, seleccionar, cambiarNervio, cambiarCapa } = useAtlas();

  const territoriosDe = (zona: string) => grafo.territorios.filter((x) => x.zonas.includes(zona));

  const claseZona = (zona: string): string => {
    const ts = territoriosDe(zona);
    const propio = ts.find((x) => nervioDeSegmento(x.segmento) === nervio.id);
    let c = 'z';
    if (propio) {
      c += ' mine';
      if (efectos) {
        if (efectos.territorios.afectados.includes(propio.id)) c += ' aff';
        else if (efectos.territorios.enRiesgo.includes(propio.id)) c += ' risk';
        else c += ' spare';
      } else if (seleccion?.tipo === 'territorio' && seleccion.id === propio.id) c += ' route';
    } else if (ts.some((x) => conPestana(nervioDeSegmento(x.segmento)))) c += ' off';
    else c += ' other';
    if (seleccion?.tipo === 'zona' && seleccion.id === zona) c += ' route';
    return c;
  };

  const tocarZona = (zona: string) => {
    if (capa === 'dermatomas') {
      const d = grafo.dermatomas.find((x) => x.zonas.includes(zona));
      if (d) seleccionar({ tipo: 'dermatoma', id: d.id });
      return;
    }
    const ts = territoriosDe(zona);
    const propio = ts.find((x) => nervioDeSegmento(x.segmento) === nervio.id);
    if (propio) return seleccionar({ tipo: 'territorio', id: propio.id });
    const deOtro = ts.find((x) => conPestana(nervioDeSegmento(x.segmento)));
    if (deOtro) return cambiarNervio(nervioDeSegmento(deOtro.segmento)!, { tipo: 'territorio', id: deOtro.id });
    seleccionar({ tipo: 'zona', id: zona });
  };

  const nombreZona = (id: string) => {
    const z = grafo.zonas.find((x) => x.id === id);
    return z ? tr(z.nombre) : id;
  };

  const vistas = ['anterior', 'posterior'] as const;
  const zonasDe = (vista: 'anterior' | 'posterior', formas: Record<string, unknown>) =>
    grafo.zonas.filter((z) => z.vista === vista && z.id in formas).map((z) => z.id);
  const selDermatoma = seleccion?.tipo === 'dermatoma' ? grafo.dermatomas.find((d) => d.id === seleccion.id) : null;

  return (
    <div className="mapa">
      <div className="mapa-cabecera">
        <h3>{t('atlas.mapa.titulo')}</h3>
        <div className="seg" role="group" aria-label={t('atlas.mapa.capa')}>
          <button aria-pressed={capa === 'nervio'} onClick={() => cambiarCapa('nervio')}>
            {t('atlas.mapa.nervioPeriferico')}
          </button>
          <button aria-pressed={capa === 'dermatomas'} onClick={() => cambiarCapa('dermatomas')}>
            {t('atlas.mapa.dermatomas')}
          </button>
        </div>
      </div>

      <svg className="mapa-svg" viewBox={`0 0 ${LIENZO.ancho} ${LIENZO.alto}`} role="group" aria-label={t('atlas.mapa.aria')}>
        <defs>
          <linearGradient id="relleno-miembro" x1={0} y1={0} x2={1} y2={1}>
            <stop offset={0} stopColor="var(--limb)" />
            <stop offset={1} stopColor="var(--limb2)" />
          </linearGradient>
          {vistas.map((v) => (
            <clipPath key={v} id={`recorte-${v}`}>
              <Silueta />
            </clipPath>
          ))}
        </defs>
        {vistas.map((v) => (
          <g key={v} transform={FIGURAS[v].transform}>
            <Silueta clase="limb-o" />
            <Silueta clase="limb-f" />
            <g clipPath={`url(#recorte-${v})`}>
              {capa === 'nervio'
                ? zonasDe(v, FORMAS_NERVIO).map((z) => (
                    <FormaSvg
                      key={z}
                      forma={FORMAS_NERVIO[z]}
                      className={claseZona(z)}
                      role="button"
                      tabIndex={0}
                      aria-label={nombreZona(z)}
                      onClick={() => tocarZona(z)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tocarZona(z))}
                    >
                      <title>{nombreZona(z)}</title>
                    </FormaSvg>
                  ))
                : zonasDe(v, FORMAS_DERMATOMA).map((z) => (
                    <polygon
                      key={z}
                      points={FORMAS_DERMATOMA[z].poligono}
                      fill={FORMAS_DERMATOMA[z].color}
                      className={'dz' + (selDermatoma?.zonas.includes(z) ? ' sel' : '')}
                      role="button"
                      tabIndex={0}
                      aria-label={nombreZona(z)}
                      onClick={() => tocarZona(z)}
                      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), tocarZona(z))}
                    />
                  ))}
            </g>
            {DETALLES.map((d) => (
              <path key={d} d={d} className="det" />
            ))}
          </g>
        ))}
        {capa === 'dermatomas' &&
          grafo.dermatomas.map((d) => {
            const raiz = grafo.raices.find((r) => r.id === d.raiz)?.nivel ?? d.raiz;
            return d.zonas.map((z) => {
              const f = FORMAS_DERMATOMA[z];
              const vista = grafo.zonas.find((x) => x.id === z)?.vista;
              if (!f || !vista) return null;
              const x = vista === 'anterior' ? 6 + f.rotulo[0] : 414 - f.rotulo[0];
              return (
                <text key={z} x={x} y={f.rotulo[1] + 4} className="dzl">
                  {raiz}
                </text>
              );
            });
          })}
        {vistas.map((v) => (
          <text key={v} x={FIGURAS[v].etiquetaX} y={558} className="figlbl">
            {t(`atlas.mapa.${v}`).toUpperCase()}
          </text>
        ))}
        {ROTULOS_LADO.map((r, i) => (
          <text key={i} x={r.x} y={300} className="side">
            {t(`atlas.mapa.${r.clave}`)}
          </text>
        ))}
      </svg>

      <div className="mapa-leyenda">
        {capa === 'nervio' ? (
          <>
            <span><i className="ley-mine" />{tr(nervio.nombre)}</span>
            <span><i className="ley-aff" />{t('atlas.leyenda.afectado')}</span>
            <span><i className="ley-route" />{t('atlas.mapa.seleccionado')}</span>
            <span><i className="ley-other" />{t('atlas.mapa.referencia')}</span>
          </>
        ) : (
          <span>{t('atlas.mapa.notaDermatomas')}</span>
        )}
      </div>
    </div>
  );
}
