/**
 * Quita el respaldo .woff de las fuentes: todos los navegadores actuales usan .woff2.
 * Así la app pesa menos y guarda menos archivos para el modo sin internet.
 */
export default function woff2Only() {
  return {
    name: 'woff2-only',
    enforce: 'pre',
    transform(code, id) {
      if (!id.includes('@fontsource') || !id.endsWith('.css')) return null;
      return { code: code.replace(/,\s*url\([^)]+\.woff\)\s*format\(['"]woff['"]\)/g, ''), map: null };
    },
  };
}
