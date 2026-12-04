import { useTranslation } from 'react-i18next';

/** Pantalla vacía de un módulo que todavía no existe. */
export function EnConstruccion({ claveTitulo, fase }: { claveTitulo: string; fase: number }) {
  const { t } = useTranslation();
  return (
    <section className="vista">
      <h1>{t(claveTitulo)}</h1>
      <p className="vacio">{t('vistas.enConstruccion', { fase })}</p>
    </section>
  );
}
