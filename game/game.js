// Lantern Harbor game loop: two painted panels, click either one to mark a
// difference, ring markers bloom on both, wrong clicks cost time and points,
// hints pulse around one unfound change, three evenings of rising difficulty.

import { drawScene, SCENE_W, SCENE_H } from './scene.js';
import { LEVELS, optionsFor } from './levels.js';
import { formatClock, renderPips, toast, addFoundItem, starsFor } from './ui.js';

const $ = (id) => document.getElementById(id);
const leftCanvas = $('panel-left');
const rightCanvas = $('panel-right');
const leftCtx = leftCanvas.getContext('2d');
const rightCtx = rightCanvas.getContext('2d');

const state = {
  levelIndex: 0,
  found: new Set(),
  score: 0,
  mistakes: 0,
  hintsLeft: 0,
  hintsUsed: 0,
  secondsLeft: 0,
  playing: false,
  hintUntil: 0,
  hintDiff: null,
  marks: [], // {x, y, born} ring animations
  crosshair: { x: SCENE_W / 2, y: SCENE_H / 2, visible: false },
  lastTick: 0,
};

function level() { return LEVELS[state.levelIndex]; }

function startLevel(index, keepScore) {
  state.levelIndex = index;
  state.found = new Set();
  state.mistakes = 0;
  state.hintsUsed = 0;
  state.hintsLeft = level().hints;
  state.secondsLeft = level().time;
  state.marks = [];
  state.hintDiff = null;
  if (!keepScore) state.score = 0;
  state.playing = true;
  $('found-list').innerHTML = '';
  $('level-name').textContent = level().name;
  hideOverlay();
  syncHud();
}

function syncHud() {
  const left = level().diffs.length - state.found.size;
  $('counter').textContent = left === 1 ? '1 left' : `${left} left`;
  renderPips($('pips'), level().diffs.length, state.found.size);
  $('clock').textContent = formatClock(state.secondsLeft);
  $('clock').className = state.secondsLeft <= 30 && state.playing ? 'low' : '';
  $('score').textContent = String(state.score);
  $('hints-left').textContent = String(state.hintsLeft);
  $('hint-btn').disabled = state.hintsLeft <= 0 || !state.playing;
}

function showOverlay(title, text, stars, buttonText, onClick) {
  $('overlay-title').textContent = title;
  $('overlay-text').textContent = text;
  $('overlay-stars').textContent = stars || '';
  const btn = $('overlay-btn');
  btn.textContent = buttonText;
  btn.onclick = onClick;
  $('overlay').className = 'show';
}

function hideOverlay() { $('overlay').className = ''; }

function drawMarkers(ctx, now) {
  for (const i of state.found) {
    const d = level().diffs[i];
    const mark = state.marks.find((m) => m.index === i);
    const age = mark ? Math.min(1, (now - mark.born) / 450) : 1;
    const r = (d.r + 6) * (0.4 + 0.6 * age) + Math.sin(age * Math.PI) * 5;
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = '#7bd3a8';
    ctx.lineWidth = 3.4;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(d.x, d.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.75)';
    ctx.lineWidth = 1.3;
    ctx.stroke();
    ctx.fillStyle = '#7bd3a8';
    ctx.beginPath();
    ctx.arc(d.x + r * 0.72, d.y - r * 0.72, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#123524';
    ctx.font = 'bold 11px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('✓', d.x + r * 0.72, d.y - r * 0.72 + 0.5);
  }
  if (state.hintDiff && now < state.hintUntil) {
    const d = state.hintDiff;
    const pulse = 1 + Math.sin(now / 160) * 0.16;
    ctx.beginPath();
    ctx.arc(d.x, d.y, (d.r + 18) * pulse, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffd166';
    ctx.lineWidth = 3;
    ctx.setLineDash([9, 7]);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  if (state.crosshair.visible) {
    const { x, y } = state.crosshair;
    ctx.strokeStyle = '#ffd98a'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, 15, 0, Math.PI * 2);
    ctx.moveTo(x - 22, y); ctx.lineTo(x - 7, y);
    ctx.moveTo(x + 7, y); ctx.lineTo(x + 22, y);
    ctx.moveTo(x, y - 22); ctx.lineTo(x, y - 7);
    ctx.moveTo(x, y + 7); ctx.lineTo(x, y + 22);
    ctx.stroke();
  }
}

function frame(now) {
  if (state.playing && state.lastTick) {
    state.secondsLeft -= (now - state.lastTick) / 1000;
    if (state.secondsLeft <= 0) {
      state.secondsLeft = 0;
      syncHud();
      endLevel(false);
    } else if (Math.floor(state.secondsLeft) !== Math.floor(state.secondsLeft + (now - state.lastTick) / 1000)) {
      syncHud();
    }
  }
  state.lastTick = now;
  drawScene(leftCtx, level().palette, optionsFor(level(), 'left'), now);
  drawScene(rightCtx, level().palette, optionsFor(level(), 'right'), now);
  drawMarkers(leftCtx, now);
  drawMarkers(rightCtx, now);
  requestAnimationFrame(frame);
}

function guess(x, y, wrapEl) {
  if (!state.playing) return;
  const diffs = level().diffs;
  let best = -1;
  let bestDist = Infinity;
  diffs.forEach((d, i) => {
    if (state.found.has(i)) return;
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r + 8 && dist < bestDist) { best = i; bestDist = dist; }
  });
  if (best >= 0) {
    state.found.add(best);
    state.marks.push({ index: best, born: performance.now() });
    const gained = 100 + Math.round(state.secondsLeft / 6);
    state.score += gained;
    if (state.hintDiff === diffs[best]) state.hintDiff = null;
    addFoundItem($('found-list'), diffs[best].label);
    toast($('toast'), `Spotted! ${diffs[best].label} (+${gained})`);
    syncHud();
    if (state.found.size === diffs.length) endLevel(true);
  } else {
    state.mistakes += 1;
    state.secondsLeft = Math.max(0, state.secondsLeft - 10);
    state.score = Math.max(0, state.score - 25);
    wrapEl.classList.remove('shake');
    void wrapEl.offsetWidth;
    wrapEl.classList.add('shake');
    toast($('toast'), 'Nothing changed there. −10s, −25 pts', 'bad');
    syncHud();
    if (state.secondsLeft <= 0) endLevel(false);
  }
}

function endLevel(won) {
  if (!state.playing) return;
  state.playing = false;
  syncHud();
  const stars = starsFor(state.mistakes, state.hintsUsed, state.secondsLeft);
  if (won) {
    const bonus = Math.round(state.secondsLeft) * 2;
    state.score += bonus;
    syncHud();
    const last = state.levelIndex === LEVELS.length - 1;
    showOverlay(
      last ? 'Harbor Master!' : `${level().name.split('·')[1].trim()} cleared!`,
      `All 12 differences spotted with ${formatClock(state.secondsLeft)} to spare ` +
      `(time bonus +${bonus}). Mistakes: ${state.mistakes}. Score: ${state.score}.`,
      stars,
      last ? 'Play again' : 'Next evening →',
      () => startLevel(last ? 0 : state.levelIndex + 1, !last),
    );
  } else {
    const left = level().diffs.length - state.found.size;
    showOverlay(
      'The lanterns dim…',
      `Time ran out with ${left} difference${left === 1 ? '' : 's'} still hiding. ` +
      `Score: ${state.score}. The harbor believes in you.`,
      stars,
      'Try this evening again',
      () => startLevel(state.levelIndex, true),
    );
  }
}

function useHint() {
  if (!state.playing || state.hintsLeft <= 0) return;
  const unfound = level().diffs.filter((d, i) => !state.found.has(i));
  if (!unfound.length) return;
  state.hintDiff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintUntil = performance.now() + 2600;
  state.hintsLeft -= 1;
  state.hintsUsed += 1;
  state.score = Math.max(0, state.score - 40);
  toast($('toast'), 'A lantern flickers near one change… (−40 pts)');
  syncHud();
}

function panelGuess(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (SCENE_W / rect.width);
  const y = (event.clientY - rect.top) * (SCENE_H / rect.height);
  guess(x, y, canvas.parentElement);
}

leftCanvas.addEventListener('click', (e) => panelGuess(leftCanvas, e));
rightCanvas.addEventListener('click', (e) => panelGuess(rightCanvas, e));
$('hint-btn').addEventListener('click', useHint);
$('restart-btn').addEventListener('click', () => startLevel(state.levelIndex, true));

document.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  if (key === 'h') { useHint(); return; }
  if (key === 'r') { startLevel(state.levelIndex, true); return; }
  const step = e.shiftKey ? 28 : 12;
  const c = state.crosshair;
  if (e.key === 'ArrowLeft') { c.x = Math.max(0, c.x - step); c.visible = true; e.preventDefault(); }
  if (e.key === 'ArrowRight') { c.x = Math.min(SCENE_W, c.x + step); c.visible = true; e.preventDefault(); }
  if (e.key === 'ArrowUp') { c.y = Math.max(0, c.y - step); c.visible = true; e.preventDefault(); }
  if (e.key === 'ArrowDown') { c.y = Math.min(SCENE_H, c.y + step); c.visible = true; e.preventDefault(); }
  if (e.key === 'Enter' && c.visible) guess(c.x, c.y, leftCanvas.parentElement);
});

// Screenshot staging hook: ?shot=cover|level2|hint|complete poses the game
// mid-hunt so the maker's screenshots show real gameplay states.
const shot = new URLSearchParams(location.search).get('shot');
if (shot === 'cover' || shot === 'hint') {
  startLevel(0, false);
  state.secondsLeft = 173;
  state.score = 640;
  [0, 1, 4, 6, 9].forEach((i) => {
    state.found.add(i);
    state.marks.push({ index: i, born: 0 });
    addFoundItem($('found-list'), level().diffs[i].label);
  });
  if (shot === 'hint') {
    state.hintDiff = level().diffs[2];
    state.hintUntil = performance.now() + 600000;
    state.hintsLeft = 2;
    state.hintsUsed = 1;
  }
  syncHud();
} else if (shot === 'level2') {
  startLevel(1, false);
  state.secondsLeft = 141;
  state.score = 1580;
  [1, 3, 5, 10].forEach((i) => {
    state.found.add(i);
    state.marks.push({ index: i, born: 0 });
    addFoundItem($('found-list'), level().diffs[i].label);
  });
  syncHud();
} else if (shot === 'complete') {
  startLevel(2, false);
  state.secondsLeft = 64;
  state.score = 3120;
  level().diffs.forEach((d, i) => {
    state.found.add(i);
    state.marks.push({ index: i, born: 0 });
  });
  state.playing = false;
  syncHud();
  showOverlay('Harbor Master!',
    'All 12 differences spotted with 1:04 to spare (time bonus +128). Mistakes: 2. Score: 3248.',
    '★★★', 'Play again', () => startLevel(0, false));
} else {
  startLevel(0, false);
  state.playing = false;
  showOverlay('Lantern Harbor',
    'Two evenings at the same harbor, twelve quiet changes between them. ' +
    'Click either picture to mark what changed. Wrong clicks cost 10 seconds. ' +
    'Three evenings: dusk, dawn, festival night.',
    '', 'Start spotting',
    () => startLevel(0, false));
}

requestAnimationFrame(frame);
