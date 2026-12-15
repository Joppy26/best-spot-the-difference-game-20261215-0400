// Three harbor evenings, twelve differences each. Every difference names the
// scene option it flips, the spot to click (scene coordinates), a fair radius,
// and a short label shown when it is found. Difficulty rises: level 1 changes
// are big and bright, level 3 hides small swaps in busy corners.

export const BASE_OPTIONS = {
  starCount: 6, bigStar: false, moonCrescent: false, thirdBird: true, kite: false,
  lighthouseLit: true, flagColor: '#e05252', chimneySmoke: true, windowLit: true,
  fishSign: true, bulbSwap: false, clockHour: 7, sailStripe: false,
  boatLantern: true, buoyColor: '#e05252', jumpingFish: false, awningStripe: true,
  thirdCrate: true, secondBarrel: true, lampLit: true, plant: true,
  umbrella: true, cat: true, ropeTail: false,
};

const D = (key, left, right, x, y, r, label) => ({ key, left, right, x, y, r, label });

export const LEVELS = [
  {
    name: 'Level 1 · Lantern Dusk',
    palette: 'dusk',
    time: 240,
    hints: 3,
    intro: 'The harbor is lighting its lanterns. Twelve things changed between the two evenings.',
    diffs: [
      D('cat', true, false, 160, 392, 30, 'The harbor cat vanished'),
      D('moonCrescent', false, true, 486, 62, 34, 'The moon turned crescent'),
      D('flagColor', '#e05252', '#3e7ea6', 66, 97, 26, 'The lighthouse flag changed color'),
      D('thirdBird', true, false, 244, 116, 28, 'A gull flew away'),
      D('sailStripe', false, true, 168, 289, 32, 'A red stripe appeared on the sail'),
      D('thirdCrate', true, false, 503, 367, 30, 'The top crate is gone'),
      D('lampLit', true, false, 333, 314, 28, 'The dock lamp went out'),
      D('windowLit', true, false, 305, 222, 26, 'A window went dark'),
      D('fishSign', true, false, 166, 231, 30, 'The fish sign disappeared'),
      D('buoyColor', '#e05252', '#f2b04e', 300, 330, 28, 'The buoy changed color'),
      D('umbrella', true, false, 428, 336, 40, 'The bench umbrella folded away'),
      D('chimneySmoke', true, false, 268, 140, 34, 'The chimney stopped smoking'),
    ],
  },
  {
    name: 'Level 2 · Market Dawn',
    palette: 'dawn',
    time: 210,
    hints: 3,
    intro: 'Morning market, sharper eyes. The changes are smaller now.',
    diffs: [
      D('kite', false, true, 92, 146, 34, 'A kite appeared over the hill'),
      D('clockHour', 7, 10, 407, 168, 26, 'The clock jumped three hours'),
      D('boatLantern', true, false, 426, 300, 26, 'The rowboat lantern went out'),
      D('awningStripe', true, false, 84, 318, 42, 'The stall awning lost its stripes'),
      D('secondBarrel', true, false, 239, 389, 28, 'One barrel rolled away'),
      D('jumpingFish', false, true, 238, 322, 30, 'A fish leapt from the water'),
      D('plant', true, false, 355, 384, 30, 'The potted plant is missing'),
      D('lighthouseLit', true, false, 58, 131, 28, 'The lighthouse lamp is dark'),
      D('bigStar', false, true, 268, 40, 28, 'One star started sparkling'),
      D('bulbSwap', false, true, 323, 219, 26, 'A festival bulb changed color'),
      D('ropeTail', false, true, 300, 406, 32, 'The rope coil grew a tail'),
      D('cat', true, false, 160, 392, 30, 'The cat moved on again'),
    ],
  },
  {
    name: 'Level 3 · Festival Night',
    palette: 'night',
    time: 180,
    hints: 2,
    intro: 'Festival night, every lantern lit, every corner busy. Twelve quiet changes.',
    diffs: [
      D('starCount', 14, 8, 180, 60, 60, 'Six stars faded out'),
      D('bulbSwap', false, true, 323, 219, 24, 'One bulb in the string changed'),
      D('clockHour', 7, 8, 407, 168, 24, 'The clock crept one hour'),
      D('windowLit', true, false, 305, 222, 24, 'One window went dark'),
      D('buoyColor', '#e05252', '#3e9e7e', 300, 330, 26, 'The buoy was repainted'),
      D('sailStripe', false, true, 168, 289, 30, 'A stripe joined the sail'),
      D('thirdBird', true, false, 244, 116, 26, 'A gull slipped away'),
      D('fishSign', true, false, 166, 231, 28, 'The fish sign is gone'),
      D('secondBarrel', true, false, 239, 389, 26, 'A barrel is missing'),
      D('lampLit', true, false, 333, 314, 26, 'The dock lamp dimmed out'),
      D('jumpingFish', false, true, 238, 322, 28, 'A fish broke the surface'),
      D('flagColor', '#e05252', '#f2b04e', 66, 97, 24, 'The flag changed its color'),
    ],
  },
];

export function optionsFor(level, side) {
  const o = { ...BASE_OPTIONS };
  if (level.palette === 'night') o.starCount = 14;
  if (level.palette === 'dawn') o.starCount = 0;
  for (const d of level.diffs) o[d.key] = side === 'left' ? d.left : d.right;
  return o;
}
