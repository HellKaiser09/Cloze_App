/**
 * Avisos cortos en la parte de abajo.
 */

const tq = [];
let tBusy = false;
export function toast(html, cls) {
  tq.push([html, cls || '']);
  if (!tBusy) nextToast();
}
function nextToast() {
  const it = tq.shift(),
    t = document.getElementById('toast');
  if (!it) {
    tBusy = false;
    return;
  }
  tBusy = true;
  t.className = 'toast ' + it[1];
  t.innerHTML = it[0];
  void t.offsetWidth;
  t.classList.add('on');
  setTimeout(
    () => {
      t.classList.remove('on');
      setTimeout(nextToast, 260);
    },
    it[1] ? 2200 : 1400,
  );
}
