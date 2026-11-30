/**
 * Fechas y racha de días.
 */
import { S } from './storage.js';

/* Fechas */
const keyOf = (d) =>
  d.getFullYear() +
  '-' +
  String(d.getMonth() + 1).padStart(2, '0') +
  '-' +
  String(d.getDate()).padStart(2, '0');
export const todayKey = () => keyOf(new Date());
const dayNum = (k) => {
  const [y, m, d] = k.split('-').map(Number);
  return Math.round(Date.UTC(y, m - 1, d) / 864e5);
};
export const today = () => dayNum(todayKey());
export const keyFromNum = (n) => {
  const d = new Date(n * 864e5);
  return (
    d.getUTCFullYear() +
    '-' +
    String(d.getUTCMonth() + 1).padStart(2, '0') +
    '-' +
    String(d.getUTCDate()).padStart(2, '0')
  );
};
export function daysLeft() {
  try {
    return dayNum(S.examDate) - today();
  } catch (e) {
    return 0;
  }
}
export function todayCount() {
  return S.days[todayKey()] || 0;
}
export function streak() {
  let n = 0,
    t = today();
  if ((S.days[keyFromNum(t)] || 0) < S.goal) t--;
  while ((S.days[keyFromNum(t)] || 0) >= S.goal) {
    n++;
    t--;
  }
  return n;
}
