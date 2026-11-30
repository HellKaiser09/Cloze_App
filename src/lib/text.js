/**
 * Utilidades de texto puras: normalizar, escapar HTML, mini-markdown y barajar.
 */

export const norm = (s) =>
  String(s)
    .toLowerCase()
    .replace(/[’`]/g, "'")
    .replace(/\.\.\.|…/g, ' ')
    .replace(/[^a-z' ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
export const plain = (t) => t.replace(/[{}]/g, '');
export const esc = (s) =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
export const shuffle = (a) => {
  a = a.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const md = (s) =>
  esc(s || '')
    .replace(/\*\*(.+?)\*\*/g, '<b>$1</b>')
    .replace(/\*(.+?)\*/g, '<i>$1</i>');
