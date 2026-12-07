// Xb — Rank card v3 for bexl server (1100x380 PNG)
// Identity: blue primary, white secondary. Clean premium layout —
// no stripes, no clutter: deep blue gradient, white glass panels,
// solid blue progress bar, refined typography.
// Uses @napi-rs/canvas. If it is not installed, the caller falls back to an embed.
async function createRankCard({ username, avatarUrl, level, rank, currentLevelXp, nextLevelXp, progress, totalXp, messages }) {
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
  ctx.fillText(String(username).slice(0, 20), 316, 116);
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
  let sx = 318;
  ctx.font = 'bold 20px sans-serif';
  for (const s of stats) {
    const w = ctx.measureText(s).width + 36;
    rr(sx, 310, w, 37, 18.5);
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#eff6ff';
    ctx.fillText(s, sx + 18, 336);
    sx += w + 13;
  }
  if (Number(rank) === 1) {
    // TOP RANK as a solid blue badge with white text
    const label = '★  TOP RANK';
    ctx.font = 'bold 20px sans-serif';
    const w = ctx.measureText(label).width + 36;
    rr(W - 48 - w, 310, w, 37, 18.5);
    ctx.fillStyle = '#2563eb';
    ctx.fill();
    ctx.fillStyle = WHITE;
    ctx.fillText(label, W - 48 - w + 18, 336);
  }

  return canvas.toBuffer('image/png');
}

module.exports = { createRankCard };
