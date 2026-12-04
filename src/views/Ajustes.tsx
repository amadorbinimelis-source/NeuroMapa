import { useTranslation } from 'react-i18next';
import { IDIOMAS, cambiarIdioma } from '../i18n';
import { Icono } from '../components/Icono';

export default function Ajustes({ onVolver }: { onVolver: () => void }) {
  const { t, i18n } = useTranslation();
  return (
    <section className="vista">
      <div className="cabecera-vista">
        <button className="boton-icono" onClick={onVolver} aria-label={t('ajustes.volver')}>
          <Icono nombre="volver" />
        </button>
        <h1>{t('ajustes.titulo')}</h1>
      </div>

      <h2 id="titulo-idioma">{t('ajustes.idioma')}</h2>
      <div className="opciones" role="radiogroup" aria-labelledby="titulo-idioma">
        {IDIOMAS.map((l) => (
          <button
            key={l}
            role="radio"
            aria-checked={i18n.resolvedLanguage === l}
            lang={l}
            className="opcion"
            onClick={() => cambiarIdioma(l)}
          >
            {t(`idiomas.${l}`)}
          </button>
        ))}
      </div>

      <h2>{t('ajustes.aviso')}</h2>
      <p className="aviso">{t('aviso.texto')}</p>

      <p className="pie">{t('ajustes.version', { version: __APP_VERSION__ })}</p>
    </section>
  );
}
