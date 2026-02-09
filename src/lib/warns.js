const path = require('path');
const { readJsonSync, writeJsonAtomicSync } = require('./jsonStore');
const { makeWarnId, nowIso } = require('./modHelpers');

const DATA_DIR = path.join(process.cwd(), 'data');
const WARNS_FILE = path.join(DATA_DIR, 'warns.json');
const CONFIG_FILE = path.join(DATA_DIR, 'guildConfig.json');

function getAllWarns() {
  return readJsonSync(WARNS_FILE, { warns: [] });
}
function saveAllWarns(obj) {
  writeJsonAtomicSync(WARNS_FILE, obj);
}

function getGuildConfigAll() {
  return readJsonSync(CONFIG_FILE, { guilds: {} });
}
function saveGuildConfigAll(obj) {
  writeJsonAtomicSync(CONFIG_FILE, obj);
}

function getGuildConfig(guildId) {
  const all = getGuildConfigAll();
  const cfg = all.guilds[guildId] || {};
  return {
    defaultPoints: cfg.defaultPoints ?? 1,
    maxPoints: cfg.maxPoints ?? 10,
    autoActions: Array.isArray(cfg.autoActions) ? cfg.autoActions : [
      { points: 5, action: 'timeout', minutes: 60 },
      { points: 8, action: 'kick' },
      { points: 10, action: 'ban' },
    ],
    logChannelId: cfg.logChannelId ?? null,
  };
}

function setGuildConfig(guildId, patch) {
  const all = getGuildConfigAll();
  if (!all.guilds[guildId]) all.guilds[guildId] = {};
  all.guilds[guildId] = { ...all.guilds[guildId], ...patch };
  saveGuildConfigAll(all);
  return getGuildConfig(guildId);
}

function addWarn({ guildId, userId, moderatorId, reason, points = 1, evidence = null }) {
  const all = getAllWarns();
  const warn = {
    id: makeWarnId(),
    guildId,
    userId,
    moderatorId,
    reason,
    points: Number(points) || 1,
    evidence,
    createdAt: nowIso(),
  };
  all.warns.push(warn);
  saveAllWarns(all);
  return warn;
}

function listWarns(guildId, userId) {
  const all = getAllWarns();
  return all.warns.filter(w => w.guildId === guildId && w.userId === userId)
    .sort((a,b) => a.createdAt.localeCompare(b.createdAt));
}

function sumPoints(guildId, userId) {
  return listWarns(guildId, userId).reduce((acc, w) => acc + (Number(w.points) || 0), 0);
}

function deleteWarn(guildId, warnId) {
  const all = getAllWarns();
  const before = all.warns.length;
  all.warns = all.warns.filter(w => !(w.guildId === guildId && w.id === warnId));
  saveAllWarns(all);
  return before !== all.warns.length;
}

function clearWarns(guildId, userId) {
  const all = getAllWarns();
  const before = all.warns.length;
  all.warns = all.warns.filter(w => !(w.guildId === guildId && w.userId === userId));
  saveAllWarns(all);
  return before - all.warns.length;
}

function nextAutoAction(cfg, totalPoints) {
  const sorted = [...cfg.autoActions].sort((a,b) => (a.points||0) - (b.points||0));
  let chosen = null;
  for (const a of sorted) if ((a.points || 0) <= totalPoints) chosen = a;
  return chosen;
}

module.exports = {
  getGuildConfig,
  setGuildConfig,
  addWarn,
  listWarns,
  sumPoints,
  deleteWarn,
  clearWarns,
  nextAutoAction,
};
