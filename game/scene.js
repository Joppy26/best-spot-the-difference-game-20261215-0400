// Lantern Harbor scene painter. One rich harbor picture, drawn from an options
// object: the left panel uses the base options, the right panel flips the
// options named by the level's differences, so every difference is a real
// painted change (a missing cat, an unlit lantern, a moved clock hand).

export const SCENE_W = 560;
export const SCENE_H = 420;

const PALETTES = {
  dusk: {
    skyTop: '#2b3a67', skyMid: '#7a5a8c', skyLow: '#e8906f',
    seaTop: '#274b6d', seaLow: '#16283f', dock: '#5a4030', dockDark: '#43301f',
    hill: '#33415e', houseA: '#c96f4a', houseB: '#e0a458', houseC: '#8c5a7a',
    roof: '#5e3444', glow: '#ffd98a', moon: '#f6ead0',
  },
  dawn: {
    skyTop: '#7fb2d9', skyMid: '#f2c99a', skyLow: '#ffe3b3',
    seaTop: '#4a90b8', seaLow: '#2b5f7e', dock: '#7a5a40', dockDark: '#5c4230',
    hill: '#6d8a7a', houseA: '#e08a5a', houseB: '#f0c068', houseC: '#c97a8a',
    roof: '#7a4450', glow: '#fff3c4', moon: '#fdf6e0',
  },
  night: {
    skyTop: '#101a38', skyMid: '#24305e', skyLow: '#4a3a6e',
    seaTop: '#1a3050', seaLow: '#0c1830', dock: '#463226', dockDark: '#32231a',
    hill: '#1e2a48', houseA: '#a85a44', houseB: '#c98a4e', houseC: '#6e4a66',
    roof: '#462a38', glow: '#ffcf7a', moon: '#f2e8ce',
  },
};

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
}

function circle(ctx, x, y, r, fill) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

function tri(ctx, x1, y1, x2, y2, x3, y3, fill) {
  ctx.beginPath();
  ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.lineTo(x3, y3);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
}

function drawSky(ctx, p, o, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 270);
  g.addColorStop(0, p.skyTop); g.addColorStop(0.55, p.skyMid); g.addColorStop(1, p.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, SCENE_W, 272);
  // stars (denser at night via o.starCount)
  ctx.fillStyle = 'rgba(255,250,230,0.85)';
  const stars = [[40, 34], [96, 20], [150, 48], [210, 26], [268, 40], [330, 22],
    [392, 44], [448, 28], [512, 52], [70, 76], [300, 70], [500, 90], [180, 84], [420, 80]];
  stars.slice(0, o.starCount).forEach(([x, y], i) => {
    const r = i === 4 && o.bigStar ? 4.2 : 1.7;
    circle(ctx, x, y, r, 'rgba(255,250,230,0.9)');
    if (i === 4 && o.bigStar) {
      ctx.strokeStyle = 'rgba(255,240,200,0.9)'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y);
      ctx.moveTo(x, y - 9); ctx.lineTo(x, y + 9);
      ctx.stroke();
    }
  });
  // moon, full or crescent
  circle(ctx, 486, 62, 26, p.moon);
  if (o.moonCrescent) circle(ctx, 474, 54, 23, p.skyTop);
  circle(ctx, 478, 70, 4, 'rgba(190,170,140,0.5)');
  circle(ctx, 494, 52, 3, 'rgba(190,170,140,0.5)');
  // clouds
  ctx.fillStyle = 'rgba(255,235,220,0.35)';
  for (const [x, y, s] of [[110, 66, 1], [330, 92, 0.8], [210, 44, 0.6]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, 42 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 26 * s, y + 4 * s, 30 * s, 10 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // birds: three gulls, the third is a difference
  ctx.strokeStyle = 'rgba(30,30,50,0.85)';
  ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  const birds = [[150, 108], [196, 92]];
  if (o.thirdBird) birds.push([244, 116]);
  for (const [x, y] of birds) {
    const flap = Math.sin(t / 300 + x) * 3;
    ctx.beginPath();
    ctx.moveTo(x - 11, y + flap); ctx.quadraticCurveTo(x - 4, y - 6, x, y);
    ctx.quadraticCurveTo(x + 4, y - 6, x + 11, y + flap);
    ctx.stroke();
  }
  // kite
  if (o.kite) {
    tri(ctx, 92, 128, 112, 146, 92, 168, '#e05252');
    tri(ctx, 92, 128, 72, 146, 92, 168, '#f2b04e');
    ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(92, 168); ctx.quadraticCurveTo(84, 196, 96, 218); ctx.stroke();
  }
}

function drawHillsAndLighthouse(ctx, p, o, t) {
  ctx.fillStyle = p.hill;
  ctx.beginPath();
  ctx.moveTo(0, 272); ctx.lineTo(0, 196); ctx.quadraticCurveTo(90, 150, 180, 196);
  ctx.quadraticCurveTo(250, 232, 330, 214); ctx.lineTo(560, 244); ctx.lineTo(560, 272);
  ctx.closePath(); ctx.fill();
  // lighthouse on the left hill
  const lx = 58;
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.moveTo(lx - 13, 210); ctx.lineTo(lx - 9, 138); ctx.lineTo(lx + 9, 138); ctx.lineTo(lx + 13, 210);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#c94f4f';
  ctx.fillRect(lx - 11, 158, 22, 13);
  ctx.fillRect(lx - 12, 184, 24, 13);
  ctx.fillStyle = '#3a3a4a';
  ctx.fillRect(lx - 11, 124, 22, 14);
  circle(ctx, lx, 131, 5.5, o.lighthouseLit ? p.glow : '#5a5a6a');
  if (o.lighthouseLit) {
    const beam = ctx.createLinearGradient(lx, 131, lx + 190, 170);
    beam.addColorStop(0, 'rgba(255,225,150,0.4)');
    beam.addColorStop(1, 'rgba(255,225,150,0)');
    ctx.fillStyle = beam;
    tri(ctx, lx + 6, 126, lx + 200, 148, lx + 200, 196, beam);
  }
  tri(ctx, lx - 14, 124, lx + 14, 124, lx, 108, '#8c3a44');
  // flag on the lighthouse roof
  ctx.strokeStyle = '#3a3a4a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(lx, 108); ctx.lineTo(lx, 92); ctx.stroke();
  tri(ctx, lx, 92, lx + 20, 97, lx, 103, o.flagColor);
}

function drawHouses(ctx, p, o) {
  const houses = [
    { x: 128, w: 74, h: 74, c: p.houseA },
    { x: 212, w: 66, h: 92, c: p.houseB },
    { x: 288, w: 78, h: 66, c: p.houseC },
    { x: 376, w: 62, h: 84, c: p.houseA },
    { x: 448, w: 70, h: 70, c: p.houseB },
  ];
  houses.forEach((hs, i) => {
    const top = 272 - hs.h;
    ctx.fillStyle = hs.c;
    ctx.fillRect(hs.x, top, hs.w, hs.h);
    tri(ctx, hs.x - 6, top, hs.x + hs.w + 6, top, hs.x + hs.w / 2, top - 30, p.roof);
    // chimney on house 2, smoke optional
    if (i === 1) {
      ctx.fillStyle = '#7a5a50';
      ctx.fillRect(hs.x + hs.w - 20, top - 34, 12, 24);
      if (o.chimneySmoke) {
        ctx.fillStyle = 'rgba(240,240,245,0.55)';
        circle(ctx, hs.x + hs.w - 12, top - 46, 7, 'rgba(240,240,245,0.55)');
        circle(ctx, hs.x + hs.w - 4, top - 58, 9, 'rgba(240,240,245,0.45)');
        circle(ctx, hs.x + hs.w + 8, top - 72, 11, 'rgba(240,240,245,0.35)');
      }
    }
    // windows: one special window (house 3, left) is a difference
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 2; c++) {
        const wx = hs.x + 12 + c * (hs.w - 34);
        const wy = top + 16 + r * 30;
        const special = i === 2 && r === 0 && c === 0;
        const lit = special ? o.windowLit : (i + r + c) % 2 === 0;
        ctx.fillStyle = lit ? p.glow : '#3c465e';
        rr(ctx, wx, wy, 15, 19, 2); ctx.fill();
        ctx.strokeStyle = 'rgba(60,40,30,0.7)'; ctx.lineWidth = 1.4;
        ctx.strokeRect(wx, wy, 15, 19);
        ctx.beginPath();
        ctx.moveTo(wx + 7.5, wy); ctx.lineTo(wx + 7.5, wy + 19);
        ctx.stroke();
      }
    }
    // door
    ctx.fillStyle = '#4a3226';
    rr(ctx, hs.x + hs.w / 2 - 9, 272 - 30, 18, 30, 7); ctx.fill();
  });
  // clock tower window on house 4 roof line
  const cx = 407, cy = 168;
  circle(ctx, cx, cy, 15, '#f4ecd8');
  ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(cx, cy, 15, 0, Math.PI * 2); ctx.stroke();
  const hourAngle = ((o.clockHour % 12) / 12) * Math.PI * 2 - Math.PI / 2;
  ctx.strokeStyle = '#33303a'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(hourAngle) * 8.5, cy + Math.sin(hourAngle) * 8.5); ctx.stroke();
  ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx, cy - 12); ctx.stroke();
  circle(ctx, cx, cy, 2, '#33303a');
  // fish sign over house 1 door
  if (o.fishSign) {
    ctx.fillStyle = '#2e6e7e';
    rr(ctx, 146, 222, 40, 18, 4); ctx.fill();
    ctx.fillStyle = '#cfeef2';
    ctx.beginPath(); ctx.ellipse(163, 231, 10, 5, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, 172, 231, 180, 226, 180, 236, '#cfeef2');
    circle(ctx, 158, 230, 1.6, '#2e6e7e');
  }
  // string of festival bulbs between houses
  ctx.strokeStyle = 'rgba(40,30,40,0.7)'; ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(128, 196); ctx.quadraticCurveTo(320, 232, 518, 192);
  ctx.stroke();
  const bulbColors = ['#ffd166', '#ef6f6c', '#7bd3a8', '#6fb7e8', '#f2a7c3'];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    const x = (1 - u) * (1 - u) * 128 + 2 * (1 - u) * u * 320 + u * u * 518;
    const y = (1 - u) * (1 - u) * 196 + 2 * (1 - u) * u * 232 + u * u * 192;
    const color = i === 7 && o.bulbSwap ? '#b388eb' : bulbColors[i % bulbColors.length];
    circle(ctx, x, y + 5, 3.6, color);
    circle(ctx, x, y + 5, 6.5, 'rgba(255,220,150,0.18)');
  }
}

function drawSeaAndBoats(ctx, p, o, t) {
  const g = ctx.createLinearGradient(0, 272, 0, 356);
  g.addColorStop(0, p.seaTop); g.addColorStop(1, p.seaLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 272, SCENE_W, 84);
  // moon glitter path
  ctx.fillStyle = 'rgba(255,240,200,0.35)';
  for (let i = 0; i < 9; i++) {
    const y = 280 + i * 8.5;
    const w = 16 + i * 5 + Math.sin(t / 500 + i) * 4;
    rr(ctx, 486 - w / 2, y, w, 3, 2); ctx.fill();
  }
  // wave strokes
  ctx.strokeStyle = 'rgba(220,240,255,0.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (const [x, y, w] of [[40, 292, 34], [130, 312, 42], [250, 296, 30], [340, 322, 46], [90, 334, 38], [430, 306, 30]]) {
    ctx.beginPath();
    ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
    ctx.stroke();
  }
  // sailboat left
  const bx = 150, by = 318 + Math.sin(t / 700) * 2;
  ctx.strokeStyle = '#4a3226'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx, by - 62); ctx.stroke();
  tri(ctx, bx + 3, by - 60, bx + 3, by - 6, bx + 40, by - 6, '#f4ecd8');
  if (o.sailStripe) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(bx + 3, by - 60); ctx.lineTo(bx + 3, by - 6); ctx.lineTo(bx + 40, by - 6);
    ctx.closePath(); ctx.clip();
    ctx.fillStyle = '#e05252';
    ctx.fillRect(bx, by - 34, 44, 10);
    ctx.restore();
  }
  tri(ctx, bx - 3, by - 52, bx - 3, by - 6, bx - 30, by - 6, '#e8dcc4');
  ctx.fillStyle = '#8c4a34';
  ctx.beginPath();
  ctx.moveTo(bx - 42, by); ctx.lineTo(bx + 46, by); ctx.lineTo(bx + 34, by + 16); ctx.lineTo(bx - 30, by + 16);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a85a40';
  ctx.fillRect(bx - 42, by, 88, 5);
  // small rowboat right, lantern on its stern is a difference
  const rx = 392, ry = 330 + Math.sin(t / 800 + 2) * 2;
  ctx.fillStyle = '#3e6e5e';
  ctx.beginPath();
  ctx.moveTo(rx - 38, ry); ctx.lineTo(rx + 40, ry); ctx.lineTo(rx + 28, ry + 14); ctx.lineTo(rx - 26, ry + 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4a3226'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(rx + 34, ry); ctx.lineTo(rx + 34, ry - 26); ctx.stroke();
  circle(ctx, rx + 34, ry - 30, 6, o.boatLantern ? p.glow : '#55606e');
  if (o.boatLantern) circle(ctx, rx + 34, ry - 30, 13, 'rgba(255,215,140,0.25)');
  // buoy
  const ux = 300, uy = 338 + Math.sin(t / 600 + 1) * 2.5;
  tri(ctx, ux - 11, uy + 8, ux + 11, uy + 8, ux, uy - 16, o.buoyColor);
  ctx.fillStyle = '#f4ecd8';
  ctx.fillRect(ux - 7, uy - 2, 14, 5);
  circle(ctx, ux, uy - 18, 3.4, '#f4ecd8');
  // jumping fish
  if (o.jumpingFish) {
    ctx.fillStyle = '#9fd4e0';
    ctx.save();
    ctx.translate(238, 322); ctx.rotate(-0.6);
    ctx.beginPath(); ctx.ellipse(0, 0, 13, 5.5, 0, 0, Math.PI * 2); ctx.fill();
    tri(ctx, 12, 0, 20, -6, 20, 6, '#9fd4e0');
    ctx.restore();
    ctx.strokeStyle = 'rgba(220,240,255,0.7)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(238, 334, 12, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
  }
}

function drawDock(ctx, p, o, t) {
  ctx.fillStyle = p.dock;
  ctx.fillRect(0, 356, SCENE_W, 64);
  ctx.fillStyle = p.dockDark;
  ctx.fillRect(0, 356, SCENE_W, 7);
  ctx.strokeStyle = 'rgba(40,26,18,0.55)'; ctx.lineWidth = 2;
  for (let x = 28; x < SCENE_W; x += 56) {
    ctx.beginPath(); ctx.moveTo(x, 364); ctx.lineTo(x - 8, 420); ctx.stroke();
  }
  // market stall left with awning
  const sx = 36;
  ctx.fillStyle = '#6e4a34';
  ctx.fillRect(sx, 330, 96, 8);
  ctx.fillRect(sx + 4, 338, 7, 40); ctx.fillRect(sx + 85, 338, 7, 40);
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#e05252' : (o.awningStripe ? '#f4ecd8' : '#e05252');
    ctx.beginPath();
    ctx.moveTo(sx - 6 + i * 18, 330); ctx.lineTo(sx + 12 + i * 18, 330);
    ctx.lineTo(sx + 6 + i * 18, 306); ctx.lineTo(sx - 12 + i * 18, 306);
    ctx.closePath(); ctx.fill();
  }
  // fruit piles on the stall
  const fruits = ['#f28c4e', '#e05252', '#a8d45e'];
  fruits.forEach((c, i) => {
    for (let j = 0; j < 5; j++) {
      circle(ctx, sx + 16 + i * 30 + (j % 3) * 9 - 4, 326 - Math.floor(j / 3) * 8, 5.5, c);
    }
  });
  // crates stack (count is a difference)
  const crate = (x, y) => {
    ctx.fillStyle = '#9a7248'; ctx.fillRect(x, y, 34, 26);
    ctx.strokeStyle = '#6e4f30'; ctx.lineWidth = 2; ctx.strokeRect(x, y, 34, 26);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 34, y + 26);
    ctx.moveTo(x + 34, y); ctx.lineTo(x, y + 26); ctx.stroke();
  };
  crate(468, 380); crate(504, 380);
  if (o.thirdCrate) crate(486, 354);
  // barrels (second barrel is a difference)
  const barrel = (x, y) => {
    ctx.fillStyle = '#7a5238';
    rr(ctx, x, y, 26, 34, 7); ctx.fill();
    ctx.strokeStyle = '#4a3226'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(x + 1, y + 9); ctx.lineTo(x + 25, y + 9);
    ctx.moveTo(x + 1, y + 25); ctx.lineTo(x + 25, y + 25); ctx.stroke();
  };
  barrel(196, 372);
  if (o.secondBarrel) barrel(226, 372);
  // lamp post center, lit state is a difference
  const lpx = 316;
  ctx.strokeStyle = '#2e2e3e'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lpx, 406); ctx.lineTo(lpx, 322); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(lpx, 322); ctx.quadraticCurveTo(lpx, 310, lpx + 14, 310); ctx.stroke();
  circle(ctx, lpx + 17, 314, 7, o.lampLit ? p.glow : '#55606e');
  if (o.lampLit) circle(ctx, lpx + 17, 314, 17, 'rgba(255,215,140,0.22)');
  // potted plant by the lamp
  if (o.plant) {
    ctx.fillStyle = '#b85c44';
    tri(ctx, 344, 392, 366, 392, 361, 408, '#b85c44');
    tri(ctx, 344, 392, 349, 408, 361, 408, '#b85c44');
    ctx.strokeStyle = '#4e8a5a'; ctx.lineWidth = 3;
    for (const dx of [-9, -3, 4, 10]) {
      ctx.beginPath(); ctx.moveTo(355, 392);
      ctx.quadraticCurveTo(355 + dx, 378, 355 + dx * 1.5, 368); ctx.stroke();
    }
    circle(ctx, 346, 368, 4, '#ef6f6c'); circle(ctx, 364, 366, 4, '#ffd166');
  }
  // umbrella over a bench right of center
  if (o.umbrella) {
    ctx.strokeStyle = '#4a3a30'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(428, 404); ctx.lineTo(428, 344); ctx.stroke();
    ctx.fillStyle = '#3e7ea6';
    ctx.beginPath(); ctx.arc(428, 346, 38, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#f4ecd8';
    ctx.beginPath(); ctx.moveTo(428, 308); ctx.lineTo(452, 346); ctx.lineTo(404, 346);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = '#5c4230';
  ctx.fillRect(404, 388, 52, 7);
  ctx.fillRect(408, 395, 6, 13); ctx.fillRect(446, 395, 6, 13);
  // the harbor cat, sitting on the dock (presence is a difference)
  if (o.cat) {
    const cx = 160, cy = 398;
    ctx.fillStyle = '#2e2a38';
    ctx.beginPath(); ctx.ellipse(cx, cy, 15, 11, 0, 0, Math.PI * 2); ctx.fill();
    circle(ctx, cx + 12, cy - 12, 9, '#2e2a38');
    tri(ctx, cx + 5, cy - 18, cx + 8, cy - 27, cx + 12, cy - 19, '#2e2a38');
    tri(ctx, cx + 14, cy - 19, cx + 19, cy - 27, cx + 21, cy - 17, '#2e2a38');
    ctx.strokeStyle = '#2e2a38'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.moveTo(cx - 13, cy + 4);
    ctx.quadraticCurveTo(cx - 28, cy + 2, cx - 26, cy - 14 + Math.sin(t / 400) * 3); ctx.stroke();
    circle(ctx, cx + 15, cy - 13, 1.7, '#ffd166');
    circle(ctx, cx + 20, cy - 13, 1.7, '#ffd166');
  }
  // rope coil
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.ellipse(262, 400, 17, 7, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(262, 397, 11, 4.5, 0, 0, Math.PI * 2); ctx.stroke();
  if (o.ropeTail) {
    ctx.beginPath(); ctx.moveTo(278, 402);
    ctx.quadraticCurveTo(300, 410, 322, 404); ctx.stroke();
  }
}

export function drawScene(ctx, paletteName, o, t) {
  const p = PALETTES[paletteName] || PALETTES.dusk;
  ctx.clearRect(0, 0, SCENE_W, SCENE_H);
  drawSky(ctx, p, o, t);
  drawHillsAndLighthouse(ctx, p, o, t);
  drawHouses(ctx, p, o);
  drawSeaAndBoats(ctx, p, o, t);
  drawDock(ctx, p, o, t);
}
