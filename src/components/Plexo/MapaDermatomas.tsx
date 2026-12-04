/**
 * Mapa de dermatomas pequeño y sin interacción: resalta las zonas de los dermatomas indicados.
 * Mismas formas que el mapa corporal del Atlas (src/dibujo/mapaCorporal.ts).
 */
import { useTranslation } from 'react-i18next';
import { grafo } from '../../data/grafo';
import { DETALLES, FIGURAS, FORMAS_DERMATOMA, LIENZO, SILUETA } from '../../dibujo/mapaCorporal';

export function MapaDermatomas({ dermatomas }: { dermatomas: string[] }) {
  const { t } = useTranslation();
  const zonas = new Set(grafo.dermatomas.filter((d) => dermatomas.includes(d.id)).flatMap((d) => d.zonas));
  const vistas = ['anterior', 'posterior'] as const;
  const silueta = (clase?: string) =>
    SILUETA.map((s, i) => (s.tipo === 'path' ? <path key={i} {...s.atributos} className={clase} /> : <rect key={i} {...s.atributos} className={clase} />));

  return (
    <svg className="mini-dermatomas" viewBox={`0 0 ${LIENZO.ancho} ${LIENZO.alto}`} role="img" aria-label={t('raices.panel.dermatoma')}>
      <defs>
        <clipPath id="recorte-mini">{silueta()}</clipPath>
      </defs>
      {vistas.map((v) => (
        <g key={v} transform={FIGURAS[v].transform}>
          {silueta('limb-o')}
          {silueta('mini-relleno')}
          <g clipPath="url(#recorte-mini)">
            {grafo.zonas
              .filter((z) => z.vista === v && z.id in FORMAS_DERMATOMA)
              .map((z) => (
                <polygon
                  key={z.id}
                  points={FORMAS_DERMATOMA[z.id].poligono}
                  fill={FORMAS_DERMATOMA[z.id].color}
                  className={'dz mini' + (zonas.has(z.id) ? ' sel' : ' apagada')}
                />
              ))}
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
  );
}
