// Iconos de interfaz (no anatómicos). Trazo de 24 × 24.
const TRAZOS = {
  atlas: 'M4 6l5-2 6 2 5-2v14l-5 2-6-2-5 2z M9 4v14 M15 6v14',
  raices: 'M12 3v6 M12 9l-6 5v6 M12 9l6 5v6 M12 9v11',
  paciente: 'M12 4a3 3 0 1 1 0 6a3 3 0 1 1 0-6z M5 21c0-4 3-7 7-7s7 3 7 7',
  fichas: 'M6 4h12a1 1 0 0 1 1 1v15a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z M9 9h6 M9 13h6 M9 17h4',
  casos: 'M3 7h6l2 2h10v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z',
  ajustes: 'M4 7h9 M17 7h3 M15 5v4 M4 17h3 M11 17h9 M9 15v4',
  volver: 'M15 5l-7 7 7 7',
} as const;

export type NombreIcono = keyof typeof TRAZOS;

export function Icono({ nombre }: { nombre: NombreIcono }) {
  return (
    <svg className="icono" viewBox="0 0 24 24" aria-hidden="true">
      <path d={TRAZOS[nombre]} />
    </svg>
  );
}

/** Logotipo heredado del prototipo. */
export function Logo() {
  return (
    <svg width="32" height="32" viewBox="0 0 30 30" aria-hidden="true">
      <rect width="30" height="30" rx="8" fill="var(--ink)" />
      <path
        d="M15 5v20M15 10l-6 5M15 14l6 4M15 19l-5 4"
        stroke="var(--nerve)"
        strokeWidth="2.4"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="15" cy="12" r="2.6" fill="var(--aff)" />
    </svg>
  );
}
