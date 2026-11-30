/**
 * Anillo de porcentaje en SVG.
 */

export function ringSvg(pct) {
  const C = 213.6;
  return `<svg class="ring" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="34" class="rbg"/><circle cx="40" cy="40" r="34" class="rfg" style="--off:${(C * (1 - pct / 100)).toFixed(1)};stroke:${pct >= 80 ? 'var(--good)' : pct >= 50 ? 'var(--xp)' : 'var(--bad)'}"/></svg>`;
}
