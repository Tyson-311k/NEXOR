// Xb — Leveling system for bexl server
// XP is earned by chatting (writing messages). Data is stored per guild+user
// in data/levels.json so levels survive restarts.
const fs = require('fs');
const path = require('path');

// DATA_DIR can be set in hosting (e.g. a Railway Volume mounted at /app/data)
// so levels survive redeploys. Defaults to ./data next to the project.
const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'levels.json');

function load() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
  } catch {
    return {};
  }
}

function save(db) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
}

// XP needed to go from `level` to `level + 1`
function xpForNextLevel(level) {
  return 5 * level * level + 50 * level + 100;
}

// Total cumulative XP required to reach `level`
function totalXpForLevel(level) {
  let total = 0;
  for (let l = 0; l < level; l++) total += xpForNextLevel(l);
  return total;
}

function getUser(db, guildId, userId) {
  if (!db[guildId]) db[guildId] = {};
  if (!db[guildId][userId]) db[guildId][userId] = { xp: 0, level: 0, messages: 0 };
  return db[guildId][userId];
}

function levelFromXp(xp) {
  let level = 0;
  while (xp >= totalXpForLevel(level + 1)) level++;
  return level;
}

// Add XP. Returns { record, leveledUp, oldLevel, newLevel }
function addXp(guildId, userId, amount) {
  const db = load();
  const record = getUser(db, guildId, userId);
  const oldLevel = record.level;
  record.xp += amount;
  record.messages += 1;
  record.level = levelFromXp(record.xp);
  save(db);
  return { record, leveledUp: record.level > oldLevel, oldLevel, newLevel: record.level };
}

// Rank info for the card: current level, XP inside this level, XP needed, rank #
function getRank(guildId, userId) {
  const db = load();
  const record = getUser(db, guildId, userId);
  const levelStart = totalXpForLevel(record.level);
  const nextLevelXp = xpForNextLevel(record.level);
  const currentLevelXp = record.xp - levelStart;
  const entries = Object.entries(db[guildId] || {}).sort((a, b) => b[1].xp - a[1].xp);
  const rank = entries.findIndex(([id]) => id === userId) + 1;
  return {
    xp: record.xp,
    level: record.level,
    messages: record.messages,
    currentLevelXp,
    nextLevelXp,
    progress: nextLevelXp === 0 ? 0 : currentLevelXp / nextLevelXp,
    rank: rank || entries.length + 1,
    totalUsers: entries.length,
  };
}

function getLeaderboard(guildId, limit = 10) {
  const db = load();
  return Object.entries(db[guildId] || {})
    .map(([userId, r]) => ({ userId, ...r }))
    .sort((a, b) => b.xp - a.xp)
    .slice(0, limit);
}

module.exports = { addXp, getRank, getLeaderboard, xpForNextLevel, totalXpForLevel };
