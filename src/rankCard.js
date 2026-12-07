// Xb — Professional rank card image for bexl server (934x282 PNG)
// Uses @napi-rs/canvas. If it is not installed, the caller falls back to an embed.
async function createRankCard({ username, avatarUrl, level, rank, currentLevelXp, nextLevelXp, progress, totalXp }) {
  const { createCanvas, loadImage } = require('@napi-rs/canvas');

  const W = 934;
  const H = 282;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');

  // Background — dark professional gradient
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#0b1020');
  bg.addColorStop(0.55, '#101a33');
  bg.addColorStop(1, '#0a2e35');
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(0, 0, W, H, 28);
  ctx.fill();

  // Accent glow bar (turquoise — bexl / Xb identity)
  const accent = ctx.createLinearGradient(0, 0, W, 0);
  accent.addColorStop(0, '#14b8a6');
  accent.addColorStop(1, '#22d3ee');
  ctx.fillStyle = accent;
  ctx.fillRect(0, 0, W, 8);

  // Avatar (circle)
  const ax = 141;
  const ay = 141;
  const ar = 92;
  ctx.save();
  ctx.beginPath();
  ctx.arc(ax, ay, ar + 6, 0, Math.PI * 2);
  ctx.fillStyle = '#14b8a6';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(ax, ay, ar, 0, Math.PI * 2);
  ctx.clip();
  try {
    const avatar = await loadImage(avatarUrl);
    ctx.drawImage(avatar, ax - ar, ay - ar, ar * 2, ar * 2);
  } catch {
    ctx.fillStyle = '#1f2b4d';
    ctx.fillRect(ax - ar, ay - ar, ar * 2, ar * 2);
  }
  ctx.restore();

  // Username
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(username.slice(0, 22), 270, 105);

  // Server / bot tag
  ctx.fillStyle = '#7dd3fc';
  ctx.font = '24px sans-serif';
  ctx.fillText('bexl  •  Xb Rank Card', 272, 142);

  // Level + Rank
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillText(`LEVEL  ${level}`, 560, 78);
  ctx.fillStyle = '#facc15';
  ctx.fillText(`RANK  #${rank}`, 760, 78);

  // XP text
  ctx.fillStyle = '#cbd5e1';
  ctx.font = '26px sans-serif';
  const xpText = `${currentLevelXp} / ${nextLevelXp} XP   •   Total: ${totalXp} XP`;
  ctx.fillText(xpText, 270, 205);

  // Progress bar
  const barX = 270;
  const barY = 222;
  const barW = 555;
  const barH = 34;
  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 17);
  ctx.fill();
  const filled = Math.max(barH, Math.min(barW, barW * Math.max(0, Math.min(1, progress))));
  ctx.fillStyle = accent;
  ctx.beginPath();
  ctx.roundRect(barX, barY, filled, barH, 17);
  ctx.fill();

  // Progress %
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 22px sans-serif';
  ctx.fillText(`${Math.floor(Math.max(0, Math.min(1, progress)) * 100)}%`, barX + barW + 14, barY + 25);

  return canvas.toBuffer('image/png');
}

module.exports = { createRankCard };
