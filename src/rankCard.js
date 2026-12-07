// Xb — Rank card v2 for bexl server (1100x380 PNG)
// Layered premium design: deep gradient, glow orbs, glass stat panels,
// gradient avatar ring with a level badge, and a glossy XP progress bar.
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
  const TEAL = grad(0, 0, W, 0, [[0, '#2dd4bf'], [0.5, '#14b8a6'], [1, '#22d3ee']]);
  const GOLD = grad(0, 0, W, 0, [[0, '#fde68a'], [0.5, '#facc15'], [1, '#f59e0b']]);

  // ---- Background ----
  rr(0, 0, W, H, 36);
  ctx.fillStyle = grad(0, 0, W, H, [[0, '#070d1f'], [0.45, '#0c1834'], [0.8, '#082f36'], [1, '#064e4a']]);
  ctx.fill();
  ctx.save();
  rr(0, 0, W, H, 36);
  ctx.clip();
  // Glow orbs
  for (const [x, y, r, color] of [[980, 30, 190, 'rgba(45,212,191,0.20)'], [120, 360, 170, 'rgba(34,211,238,0.13)'], [620, -60, 150, 'rgba(250,204,21,0.07)']]) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  // Subtle dot pattern (right side)
  ctx.fillStyle = 'rgba(255,255,255,0.05)';
  for (let dx = 700; dx < W - 10; dx += 26) {
    for (let dy = 18; dy < 120; dy += 26) {
      ctx.beginPath();
      ctx.arc(dx, dy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  // Diagonal sheen
  ctx.fillStyle = 'rgba(255,255,255,0.035)';
  ctx.beginPath();
  ctx.moveTo(430, 0);
  ctx.lineTo(700, 0);
  ctx.lineTo(520, H);
  ctx.lineTo(330, H);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  // Top accent line + inner border
  ctx.fillStyle = TEAL;
  ctx.fillRect(36, 0, W - 72, 6);
  rr(1.5, 1.5, W - 3, H - 3, 35);
  ctx.strokeStyle = 'rgba(94,234,212,0.35)';
  ctx.lineWidth = 3;
  ctx.stroke();

  // ---- Avatar with gradient ring + level badge ----
  const ax = 168;
  const ay = 178;
  const ar = 104;
  ctx.save();
  ctx.shadowColor = 'rgba(45,212,191,0.45)';
  ctx.shadowBlur = 34;
  ctx.beginPath();
  ctx.arc(ax, ay, ar + 9, 0, Math.PI * 2);
  ctx.fillStyle = TEAL;
  ctx.fill();
  ctx.restore();
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.clip();
  try {
    const avatar = await loadImage(avatarUrl);
    ctx.drawImage(avatar, ax - ar, ay - ar, ar * 2, ar * 2);
  } catch {
    ctx.fillStyle = '#1e2b4d';
    ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
    ctx.fillStyle = '#5eead4';
    ctx.font = 'bold 84px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText((username || '?').charAt(0).toUpperCase(), ax, ay + 30);
    ctx.textAlign = 'left';
  }
  ctx.restore();
  // Level badge overlapping the ring
  const bx = ax + 74;
  const by = ay + 76;
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(bx, by, 40, 0, Math.PI * 2);
  ctx.fillStyle = grad(bx - 40, by - 40, bx + 40, by + 40, [[0, '#134e4a'], [1, '#0f766e']]);
  ctx.fill();
  ctx.restore();
  ctx.beginPath();
  ctx.arc(bx, by, 40, 0, Math.PI * 2);
  ctx.strokeStyle = '#5eead4';
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 36px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(String(level), bx, by + 4);
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = '#99f6e4';
  ctx.fillText('LEVEL', bx, by + 26);
  ctx.textAlign = 'left';

  // ---- Username + server pill ----
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 3;
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(String(username).slice(0, 20), 316, 118);
  ctx.restore();
  // Pill: bexl • Xb
  const pillText = 'bexl   •   Xb RANK CARD';
  ctx.font = 'bold 21px sans-serif';
  const pillW = ctx.measureText(pillText).width + 44;
  rr(318, 140, pillW, 40, 20);
  ctx.fillStyle = 'rgba(20,184,166,0.18)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(45,212,191,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#5eead4';
  ctx.fillText(pillText, 340, 168);

  // ---- Stat panels (glass) ----
  const panel = (x, label, value, color) => {
    rr(x, 52, 168, 104, 20);
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.14)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = 'rgba(203,213,225,0.85)';
    ctx.font = 'bold 19px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(label, x + 84, 86);
    ctx.fillStyle = color;
    ctx.font = 'bold 46px sans-serif';
    ctx.fillText(value, x + 84, 136);
    ctx.textAlign = 'left';
  };
  panel(724, 'LEVEL', String(level), '#ffffff');
  panel(908, 'RANK', `#${rank}`, '#facc15');

  // ---- XP section ----
  ctx.fillStyle = 'rgba(226,232,240,0.92)';
  ctx.font = 'bold 23px sans-serif';
  ctx.fillText('PROGRESS TO NEXT LEVEL', 318, 226);
  ctx.fillStyle = '#facc15';
  ctx.font = 'bold 30px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${Math.floor(p * 100)}%`, W - 48, 228);
  ctx.textAlign = 'left';

  // Bar track with ticks
  const barX = 318;
  const barY = 246;
  const barW = W - 48 - barX;
  const barH = 40;
  rr(barX, barY, barW, barH, 20);
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  ctx.fill();
  ctx.save();
  rr(barX, barY, barW, barH, 20);
  ctx.clip();
  const fillW = Math.max(barH, barW * p);
  if (p > 0) {
    ctx.fillStyle = TEAL;
    ctx.fillRect(barX, barY, fillW, barH);
    // Gloss
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(barX, barY, fillW, barH / 2);
    // Moving-stripe texture
    ctx.fillStyle = 'rgba(255,255,255,0.10)';
    for (let sx = barX - barH; sx < barX + fillW; sx += 34) {
      ctx.beginPath();
      ctx.moveTo(sx, barY + barH);
      ctx.lineTo(sx + 16, barY);
      ctx.lineTo(sx + 30, barY);
      ctx.lineTo(sx + 14, barY + barH);
      ctx.closePath();
      ctx.fill();
    }
    // End glow dot
    ctx.beginPath();
    ctx.arc(barX + fillW - 4, barY + barH / 2, 13, 0, Math.PI * 2);
    ctx.fillStyle = '#ccfbf1';
    ctx.fill();
  }
  ctx.restore();
  rr(barX, barY, barW, barH, 20);
  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // ---- Bottom stat pills ----
  const stats = [
    `${currentLevelXp} / ${nextLevelXp} XP`,
    `TOTAL  ${totalXp} XP`,
  ];
  if (messages != null) stats.push(`${messages} MESSAGES`);
  let sx = 318;
  ctx.font = 'bold 21px sans-serif';
  for (const s of stats) {
    const w = ctx.measureText(s).width + 38;
    rr(sx, 312, w, 38, 19);
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.13)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(s, sx + 19, 339);
    sx += w + 14;
  }
  // Gold accent for rank #1
  if (Number(rank) === 1) {
    ctx.fillStyle = GOLD;
    ctx.font = 'bold 22px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('★ TOP RANK', W - 48, 339);
    ctx.textAlign = 'left';
  }

  return canvas.toBuffer('image/png');
}

module.exports = { createRankCard };
