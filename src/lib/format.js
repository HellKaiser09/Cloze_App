/**
 * Formato de tiempos (mm:ss y minutos).
 */

export const fmtT = (sec) => {
  const n = Math.abs(sec);
  return (sec < 0 ? '+' : '') + Math.floor(n / 60) + ':' + String(n % 60).padStart(2, '0');
};
/* ---- Vistas ---- */
export const fmtMin = (s) => Math.round(s / 60);
