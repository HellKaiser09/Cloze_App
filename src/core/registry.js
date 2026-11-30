/**
 * Registros compartidos sin dependencias:
 *  - ACT: acciones de los botones (data-act="nombre").
 *  - VIEWS: pantallas por ruta (#ruta).
 * Cada sección hace Object.assign(ACT, {...}) y Object.assign(VIEWS, {...}).
 */

export const ACT = {},
  VIEWS = {};
