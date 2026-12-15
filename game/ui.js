// HUD and overlay helpers: counter pips, clock formatting, toast messages,
// and the found-list that names each difference as it is spotted.

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function renderPips(el, total, foundCount) {
  el.innerHTML = '';
  for (let i = 0; i < total; i++) {
    const pip = document.createElement('span');
    pip.className = 'pip' + (i < foundCount ? ' pip-found' : '');
    el.appendChild(pip);
  }
}

let toastTimer = 0;
export function toast(el, text, kind) {
  el.textContent = text;
  el.className = 'toast toast-show' + (kind ? ` toast-${kind}` : '');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.className = 'toast'; }, 2200);
}

export function addFoundItem(listEl, label) {
  const li = document.createElement('li');
  li.textContent = label;
  listEl.prepend(li);
}

export function starsFor(mistakes, hintsUsed, secondsLeft) {
  let stars = 3;
  if (mistakes >= 4 || hintsUsed >= 2) stars = 2;
  if (mistakes >= 9 || secondsLeft <= 0) stars = 1;
  return '★'.repeat(stars) + '☆'.repeat(3 - stars);
}
