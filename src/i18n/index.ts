import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import es from './es.json';
import ca from './ca.json';
import en from './en.json';
import { leer, guardar } from '../almacen';

export const IDIOMAS = ['es', 'ca', 'en'] as const;
export type Idioma = (typeof IDIOMAS)[number];

const esIdioma = (v: string | null | undefined): v is Idioma =>
  !!v && (IDIOMAS as readonly string[]).includes(v);

/** Idioma guardado; si no hay, el del navegador; si no es es/ca/en, castellano. */
export function idiomaInicial(): Idioma {
  const guardado = leer('idioma');
  if (esIdioma(guardado)) return guardado;
  const navegador = typeof navigator !== 'undefined' ? navigator.languages ?? [navigator.language] : [];
  for (const l of navegador) {
    const corto = l?.slice(0, 2).toLowerCase();
    if (esIdioma(corto)) return corto;
  }
  return 'es';
}

export function cambiarIdioma(idioma: Idioma) {
  guardar('idioma', idioma);
  void i18n.changeLanguage(idioma);
}

i18n.on('languageChanged', (l) => {
  if (typeof document !== 'undefined') document.documentElement.lang = l;
});

void i18n.use(initReactI18next).init({
  resources: { es: { translation: es }, ca: { translation: ca }, en: { translation: en } },
  lng: idiomaInicial(),
  fallbackLng: 'es',
  interpolation: { escapeValue: false },
});

export default i18n;
