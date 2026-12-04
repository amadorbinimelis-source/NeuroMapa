// Lectura y escritura segura en localStorage (puede fallar en modo privado).
const PREFIJO = 'neuromapa.';

export function leer(clave: string): string | null {
  try {
    return localStorage.getItem(PREFIJO + clave);
  } catch {
    return null;
  }
}

export function guardar(clave: string, valor: string): void {
  try {
    localStorage.setItem(PREFIJO + clave, valor);
  } catch {
    /* sin almacenamiento: se ignora */
  }
}
