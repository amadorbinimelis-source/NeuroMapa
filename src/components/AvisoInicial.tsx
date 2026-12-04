import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { leer, guardar } from '../almacen';

/** Aviso educativo obligatorio en el primer uso (05_convenciones_clinicas.md). */
export function AvisoInicial() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(() => leer('avisoAceptado') !== '1');
  if (!visible) return null;

  const aceptar = () => {
    guardar('avisoAceptado', '1');
    setVisible(false);
  };

  return (
    <div className="fondo-modal">
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="aviso-titulo">
        <h2 id="aviso-titulo">{t('aviso.titulo')}</h2>
        <p>{t('aviso.texto')}</p>
        <button className="boton-principal" onClick={aceptar} autoFocus>
          {t('aviso.aceptar')}
        </button>
      </div>
    </div>
  );
}
