const crypto = require('crypto');

function nowIso() {
  return new Date().toISOString();
}

function makeWarnId() {
  const ymd = new Date().toISOString().slice(0,10).replace(/-/g,'');
  const rnd = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `W-${ymd}-${rnd}`;
}

function clampInt(n, min, max, fallback=min) {
  const x = Number.parseInt(n, 10);
  if (Number.isNaN(x)) return fallback;
  return Math.max(min, Math.min(max, x));
}

function canActOnMember(me, target) {
  if (!me || !target) return false;
  if (target.id === me.id) return false;
  return me.roles.highest.comparePositionTo(target.roles.highest) > 0;
}

module.exports = { nowIso, makeWarnId, clampInt, canActOnMember };
