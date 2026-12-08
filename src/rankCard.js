// Xb — Rank card v4 for bexl server (1100x380 PNG)
// Identity: blue primary, white secondary. Premium v4 layout:
// progress ring around the avatar, glass stat panels, faint bexl
// watermark, verified mark, XP-remaining pill, refined typography.
// Uses @napi-rs/canvas. If it is not installed, the caller falls back to an embed.
async function renderCardCanvas({ username, avatarUrl, level, rank, currentLevelXp, nextLevelXp, progress, totalXp, messages }) {
  const { createCanvas, loadImage } = require('@napi-rs/canvas');

  const W = 1100;
  const H = 380;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const p = Math.max(0, Math.min(1, progress || 0));

  const rr = (x, y, w, h, r) => {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  };
  const grad = (x0, y0, x1, y1, stops) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    for (const [o, c] of stops) g.addColorStop(o, c);
    return g;
  };
  const BLUE = grad(0, 0, W, 0, [[0, '#2563eb'], [0.55, '#3b82f6'], [1, '#60a5fa']]);
  const WHITE = '#ffffff';
  const ICE = '#bfdbfe';
  const MIST = 'rgba(219,234,254,0.75)';

  // ---- Background: deep blue, subtle and clean ----
  rr(0, 0, W, H, 36);
  ctx.fillStyle = grad(0, 0, W, H, [[0, '#050a1e'], [0.5, '#081a45'], [1, '#0b2d6e']]);
  ctx.fill();
  ctx.save();
  rr(0, 0, W, H, 36);
  ctx.clip();
  // One soft blue glow, top right
  const glow = ctx.createRadialGradient(1010, -30, 0, 1010, -30, 330);
  glow.addColorStop(0, 'rgba(59,130,246,0.35)');
  glow.addColorStop(1, 'rgba(59,130,246,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(640, -60, 460, 400);
  // One soft glow, bottom left
  const glow2 = ctx.createRadialGradient(60, 400, 0, 60, 400, 300);
  glow2.addColorStop(0, 'rgba(37,99,235,0.28)');
  glow2.addColorStop(1, 'rgba(37,99,235,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 120, 380, 260);
  // Diagonal sheen across the top
  const sheen = ctx.createLinearGradient(0, 0, W, H * 0.7);
  sheen.addColorStop(0, 'rgba(255,255,255,0.05)');
  sheen.addColorStop(0.45, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H * 0.7);
  // Dot grid, top-left corner
  ctx.fillStyle = 'rgba(147,197,253,0.20)';
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 8; c++) {
      ctx.beginPath();
      ctx.arc(44 + c * 17, 34 + r * 17, 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
  // Top accent + border (blue / white hairline)
  ctx.fillStyle = BLUE;
  ctx.fillRect(36, 0, W - 72, 6);
  rr(1.5, 1.5, W - 3, H - 3, 35);
  ctx.strokeStyle = 'rgba(147,197,253,0.45)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // ---- Avatar: white outer ring, blue inner ring ----
  const ax = 168;
  const ay = 182;
  const ar = 102;
  ctx.save();
  ctx.shadowColor = 'rgba(37,99,235,0.55)';
  ctx.shadowBlur = 30;
  ctx.beginPath();
  ctx.arc(ax, ay, ar + 10, 0, Math.PI * 2);
  ctx.fillStyle = WHITE;
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(ax, ay, ar + 4, 0, Math.PI * 2);
  ctx.fillStyle = '#2563eb';
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.clip();
  try {
    const avatar = await loadImage(avatarUrl);
    ctx.drawImage(avatar, ax - ar, ay - ar, ar * 2, ar * 2);
  } catch {
    ctx.fillStyle = '#12275e';
    ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.fillStyle = WHITE;
    ctx.font = 'bold 82px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((username || '?').charAt(0).toUpperCase(), ax, ay + 29);
    ctx.textAlign = 'left';
  }
  ctx.restore();
  // Progress ring around the avatar: white track, blue arc = progress to next level
  ctx.beginPath();
  ctx.arc(ax, ay, ar + 19, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.16)';
  ctx.lineWidth = 7;
  ctx.stroke();
  if (p > 0) {
    ctx.beginPath();
    ctx.arc(ax, ay, ar + 19, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * p);
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 7;
    ctx.lineCap = 'round';
    ctx.stroke();
    ctx.lineCap = 'butt';
  }
  // Level badge: white disc, blue text
  const bx = ax + 76;
  const by = ay + 78;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 12;
  ctx.beginPath();
  ctx.arc(bx, by, 39, 0, Math.PI * 2);
  ctx.fillStyle = WHITE;
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#1d4ed8';
  ctx.font = 'bold 35px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(level), bx, by + 3);
  ctx.font = 'bold 14px sans-serif';
  ctx.fillStyle = '#3b82f6';
  ctx.fillText('LEVEL', bx, by + 24);
  ctx.textAlign = 'left';

  // ---- Username + pill ----
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 7;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = WHITE;
  ctx.font = 'bold 57px sans-serif';
  const uname = String(username).slice(0, 20);
  ctx.fillText(uname, 316, 116);
  // Verified mark: blue disc + white check, right after the name
  const nameW = ctx.measureText(uname).width;
  const vx = 316 + nameW + 27;
  const vy = 92;
  if (vx < 688) {
  ctx.beginPath();
  ctx.arc(vx, vy, 15, 0, Math.PI * 2);
  ctx.fillStyle = '#2563eb';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(vx - 6.5, vy + 0.5);
  ctx.lineTo(vx - 1.8, vy + 5.2);
  ctx.lineTo(vx + 7, vy - 5.5);
  ctx.stroke();
  ctx.lineCap = 'butt';
  }
  ctx.restore();
  const pillText = 'bexl  —  Xb RANK CARD';
  ctx.font = 'bold 20px sans-serif';
  const pillW = ctx.measureText(pillText).width + 42;
  rr(318, 138, pillW, 39, 19.5);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = WHITE;
  ctx.fillText(pillText, 339, 165);

  // ---- Stat panels: white glass, white values, ice labels ----
  const panel = (x, label, value) => {
    rr(x, 50, 170, 106, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();
    // Blue top tick
    ctx.fillStyle = BLUE;
    ctx.fillRect(x + 24, 50, 34, 5);
    ctx.fillStyle = MIST;
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 85, 90);
    ctx.fillStyle = WHITE;
    ctx.font = 'bold 47px sans-serif';
    ctx.fillText(value, x + 85, 139);
    ctx.textAlign = 'left';
  };
  panel(722, 'LEVEL', String(level));
  panel(906, 'RANK', `#${rank}`);

  // ---- Progress ----
  ctx.fillStyle = MIST;
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText('PROGRESS TO NEXT LEVEL', 318, 224);
  ctx.fillStyle = WHITE;
  ctx.font = 'bold 31px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(p * 100)}%`, W - 48, 226);
  ctx.textAlign = 'left';

  const barX = 318;
  const barY = 244;
  const barW = W - 48 - barX;
  const barH = 38;
  rr(barX, barY, barW, barH, 19);
  ctx.fillStyle = 'rgba(255,255,255,0.13)';
  ctx.fill();
  if (p > 0) {
    ctx.save();
    rr(barX, barY, barW, barH, 19);
    ctx.clip();
    const fillW = Math.max(barH, barW * p);
    ctx.fillStyle = BLUE;
    ctx.fillRect(barX, barY, fillW, barH);
    ctx.fillStyle = 'rgba(255,255,255,0.16)';
    ctx.fillRect(barX, barY, fillW, barH / 2);
    ctx.beginPath();
    ctx.arc(barX + fillW - 5, barY + barH / 2, 11, 0, Math.PI * 2);
    ctx.fillStyle = WHITE;
    ctx.fill();
    ctx.restore();
  }
  rr(barX, barY, barW, barH, 19);
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // ---- Bottom pills (white family only) ----
  const stats = [`${currentLevelXp} / ${nextLevelXp} XP`, `TOTAL  ${totalXp} XP`];
  if (messages != null) stats.push(messages === 1 ? '1 MESSAGE' : `${messages} MESSAGES`);
  stats.push(`${nextLevelXp - currentLevelXp} XP TO LEVEL ${Number(level) + 1}`);
  let sx = 318;
  ctx.font = 'bold 19px sans-serif';
  for (const s of stats) {
    const w = ctx.measureText(s).width + 32;
    rr(sx, 310, w, 37, 18.5);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#eff6ff';
    ctx.fillText(s, sx + 16, 336);
    sx += w + 13;
  }
  if (Number(rank) === 1) {
    // TOP RANK as a solid blue badge — only when the stats row leaves room for it
    const label = '★  TOP RANK';
    ctx.font = 'bold 20px sans-serif';
    const w = ctx.measureText(label).width + 36;
    if (sx + 6 + w <= W - 48) {
      rr(W - 48 - w, 310, w, 37, 18.5);
      ctx.fillStyle = '#2563eb';
      ctx.fill();
      ctx.fillStyle = WHITE;
      ctx.fillText(label, W - 48 - w + 18, 336);
    }
  }

  return canvas;
}

async function createRankCard(data) {
  const canvas = await renderCardCanvas(data);
  return canvas.toBuffer('image/png');
}

// Animated version (GIF): bexl logo intro -> loading counter -> card reveal,
// then it settles on the final card as a still image (plays once).
async function createAnimatedRankCard(data) {
  const { createCanvas } = require('@napi-rs/canvas');
  const { GIFEncoder, quantize, applyPalette } = require('gifenc');

  const finalCanvas = await renderCardCanvas(data); // 1100x380
  const FW = 880;
  const FH = 304;
  const frame = createCanvas(FW, FH);
  const fx = frame.getContext('2d');
  const gif = GIFEncoder();
  let firstFrame = true;

  const pushFrame = (delay) => {
    const img = fx.getImageData(0, 0, FW, FH);
    const palette = quantize(img.data, 256);
    const index = applyPalette(img.data, palette);
    const opts = { palette, delay };
    if (firstFrame) {
      opts.first = true;
      opts.repeat = -1; // play once, then rest on the final card
      firstFrame = false;
    }
    gif.writeFrame(index, FW, FH, opts);
  };

  const drawBg = () => {
    const g = fx.createLinearGradient(0, 0, FW, FH);
    g.addColorStop(0, '#050a1e');
    g.addColorStop(0.5, '#081a45');
    g.addColorStop(1, '#0b2d6e');
    fx.fillStyle = g;
    fx.fillRect(0, 0, FW, FH);
    const glow = fx.createRadialGradient(810, -20, 0, 810, -20, 260);
    glow.addColorStop(0, 'rgba(59,130,246,0.35)');
    glow.addColorStop(1, 'rgba(59,130,246,0)');
    fx.fillStyle = glow;
    fx.fillRect(520, -40, 360, 320);
  };
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const cx = FW / 2;

  // ---- Phase 1: bexl logo intro ----
  const LOGO_FRAMES = 9;
  for (let i = 0; i < LOGO_FRAMES; i++) {
    const t = easeOut(i / (LOGO_FRAMES - 1));
    drawBg();
    fx.save();
    fx.globalAlpha = t;
    fx.translate(cx, 138);
    fx.scale(0.92 + 0.08 * t, 0.92 + 0.08 * t);
    fx.translate(-cx, -138);
    fx.textAlign = 'center';
    fx.fillStyle = '#bfdbfe';
    fx.font = 'bold 25px sans-serif';
    fx.fillText('X b', cx, 78);
    // "bexl" with a blue x
    fx.font = 'bold 104px sans-serif';
    const parts = [['be', '#ffffff'], ['x', '#3b82f6'], ['l', '#ffffff']];
    const widths = parts.map(([s]) => fx.measureText(s).width);
    let tx = cx - widths.reduce((a, b) => a + b, 0) / 2;
    fx.textAlign = 'left';
    parts.forEach(([s, color], k) => {
      fx.fillStyle = color;
      fx.fillText(s, tx, 168);
      tx += widths[k];
    });
    // Growing underline
    fx.fillStyle = '#2563eb';
    fx.fillRect(cx - 105 * t, 188, 210 * t, 6);
    fx.fillStyle = 'rgba(219,234,254,0.8)';
    fx.font = 'bold 19px sans-serif';
    fx.textAlign = 'center';
    fx.fillText('R A N K   S Y S T E M', cx, 232);
    fx.restore();
    pushFrame(90);
  }

  // ---- Phase 2: loading counter 0 -> 100 ----
  const LOAD_FRAMES = 14;
  for (let i = 0; i < LOAD_FRAMES; i++) {
    const t = easeOut(i / (LOAD_FRAMES - 1));
    const pct = Math.round(t * 100);
    drawBg();
    fx.textAlign = 'center';
    fx.fillStyle = 'rgba(219,234,254,0.85)';
    fx.font = 'bold 21px sans-serif';
    fx.fillText('L O A D I N G', cx, 96);
    fx.fillStyle = '#ffffff';
    fx.font = 'bold 74px sans-serif';
    fx.fillText(`${pct}%`, cx, 172);
    // Bar
    const barW = 440;
    const barX = cx - barW / 2;
    const barY = 200;
    fx.beginPath();
    fx.roundRect(barX, barY, barW, 16, 8);
    fx.fillStyle = 'rgba(255,255,255,0.13)';
    fx.fill();
    if (pct > 0) {
      const fg = fx.createLinearGradient(barX, 0, barX + barW, 0);
      fg.addColorStop(0, '#2563eb');
      fg.addColorStop(0.55, '#3b82f6');
      fg.addColorStop(1, '#60a5fa');
      fx.beginPath();
      fx.roundRect(barX, barY, Math.max(16, barW * t), 16, 8);
      fx.fillStyle = fg;
      fx.fill();
    }
    fx.textAlign = 'left';
    pushFrame(70);
  }

  // ---- Phase 3: card reveal (fade + settle) ----
  const REVEAL_FRAMES = 8;
  for (let i = 0; i < REVEAL_FRAMES; i++) {
    const t = easeOut(i / (REVEAL_FRAMES - 1));
    drawBg();
    fx.save();
    fx.globalAlpha = t;
    const s = 1.02 - 0.02 * t;
    fx.translate(cx, FH / 2);
    fx.scale(s, s);
    fx.translate(-cx, -FH / 2);
    fx.drawImage(finalCanvas, 0, 0, FW, FH);
    fx.restore();
    pushFrame(70);
  }

  // ---- Final hold: rest on the card ----
  drawBg();
  fx.drawImage(finalCanvas, 0, 0, FW, FH);
  pushFrame(6000);

  gif.finish();
  return Buffer.from(gif.bytes());
}

module.exports = { createRankCard, createAnimatedRankCard };
