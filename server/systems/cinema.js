'use strict';
// CUTSCENES: every boss and every world event is introduced by an original, scripted cinematic (drawn on the client, see public/js/cine.js).
// The server just freezes the boss / delays the event, protects the viewers, and lets everybody skip together.
const content = require('../content');
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const DUR = { evt_blood_moon: 14, evt_pumpkin_moon: 13, evt_frost_moon: 13, evt_slime_rain: 9, evt_sandstorm: 9.5, evt_blizzard: 9.5, dracula: 13, neptune: 12.5 };
module.exports = {
  cineDur(id) { return DUR[id] || 11; },
  cineSend(players, kind, id, x, y, dur) { let n = 0; for (const p of players) { this.send(p, { t: 'cine', k: kind, id, x: Math.round(x), y: Math.round(y), dur }); p.invuln = Math.max(p.invuln || 0, this.time + dur + 1.5); n++; } return n; },
  bossCine(m) {
    if (!m || !m.def || !m.def.boss) return 0; const dur = this.cineDur(m.type), ps = [...this.main.players].filter((p) => p.alive && dist(p.x, p.y, m.x, m.y) < 1900); if (!ps.length) return 0;
    const n = this.cineSend(ps, 'boss', m.type, m.x, m.y, dur); m.cutUntil = Math.max(m.cutUntil || 0, this.time + dur * 0.93); m.cineV = new Set(ps.map((p) => p.id)); m.cineS = new Set(); return dur;
  },
  eventCine(id) { const dur = this.cineDur('evt_' + id); this.cineSend([...this.main.players].filter((p) => p.alive), 'event', 'evt_' + id, 0, 0, dur); return dur; },
  cineSkip(p) { for (const m of this.mobs.values()) if (m.cineV && m.cineV.has(p.id) && m.cutUntil > this.time) { m.cineS.add(p.id); if ([...m.cineV].every((id) => m.cineS.has(id))) m.cutUntil = Math.min(m.cutUntil, this.time + 0.4 + (m.special ? 8 : 0)); } },
};
