'use strict';
// BOSS SIGNATURE ATTACKS: every boss owns one unique attack with its own mechanic. They are timelines ("sigs") the server advances each tick;
// the client gets a 'sig' event at the start (+ 'sigu' position updates, 'sige' at the end) and draws hand-pixeled effects for them.
const TAU = Math.PI * 2, rd = Math.round, dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by), rand = (a, b) => a + Math.random() * (b - a);
function segDist(ax, ay, bx, by, cx, cy) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy; let t = l2 ? ((cx - ax) * dx + (cy - ay) * dy) / l2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(ax + dx * t - cx, ay + dy * t - cy); }
let zid = 900000;
const ENG = {};
function nearest(g, x, y) { let b = null, bd = 1e9; for (const p of g.main.players) if (p.alive) { const d = dist(x, y, p.x, p.y); if (d < bd) { bd = d; b = p; } } return b; }
// ---- helpers shared by the engines
function hit(g, m, pat, p, k, from) { g.hurtPlayer(p, pat.dmg * (k || 1) * m.dmgMul * (1 + 0.15 * m.phase), m.def.name, null, from ? { x: from.x, y: from.y, hp: 0, kbp: 1.2 } : undefined); }
function area(g, m, pat, x, y, r, k) { for (const p of g.main.players) if (p.alive && dist(p.x, p.y, x, y) < r + 14) hit(g, m, pat, p, k, { x, y }); }
function zone(g, m, pat, kind, x, y, r, dur, dps) { g.zones.push({ id: zid++, x, y, r, until: g.time + dur, dps: dps || pat.dmg * 0.5, fx: null, kind, src: m.def.name, next: g.time + 0.3 }); }
function shootRing(g, m, pat, x, y, n, pr, k, off) { for (let i = 0; i < n; i++) g.shoot('m', m.id, x, y, (off || 0) + i / n * TAU, pr, pat.dmg * (k || 0.7) * m.dmgMul * (1 + 0.15 * m.phase), null, m.def.name); }
function boom(g, x, y, r) { g.events.push({ e: 'boom', rm: 'main', x: rd(x), y: rd(y), r }); }

// 1. Slime King: leaps onto you, shockwave, a sticky gel puddle and bouncing jewels
ENG.jubilee = function (m, pat, tg) {
  const T = { x: tg.x, y: tg.y }, r = pat.r || 200, s = this.sigAdd({ kind: 'leap', owner: m.id, at: this.time + 1.0 }); m.air = 1.0;
  this.events.push({ e: 'sig', rm: 'main', k: 'leap', id: s.id, x: rd(T.x), y: rd(T.y), d: 1.0, r, o: m.id });
  s.update = (s, t) => {
    if (t < s.at) { m.x += (T.x - m.x) * 0.16; m.y += (T.y - m.y) * 0.16; return true; }
    m.air = 0; m.x = T.x; m.y = T.y; boom(this, T.x, T.y, r); area(this, m, pat, T.x, T.y, r, 1.2); zone(this, m, pat, 'gel', T.x, T.y, 150, 6, pat.dmg * 0.25);
    for (const p of this.main.players) if (p.alive && dist(p.x, p.y, T.x, T.y) < 150) p.fx.slow = { until: t + 3, mult: 0.45 };
    shootRing(this, m, pat, T.x, T.y, 8, { kind: 'jewel', speed: 300, life: 1.5, radius: 11, color: '#ffd23f' }, 0.6, Math.random() * 6); return false;
  };
};
// 2. Eye of Dread: a sweeping death-ray
ENG.gaze = function (m, pat, tg, ang) {
  const dir = Math.random() < 0.5 ? 1 : -1, a0 = ang - dir * 0.95, a1 = ang + dir * 0.95, wind = 0.9, dur = 2.3, len = 820, w = 36, cd = {};
  const s = this.sigAdd({ kind: 'beam', owner: m.id, t0: this.time + wind }); this.events.push({ e: 'sig', rm: 'main', k: 'beam', id: s.id, o: m.id, a0, a1, wind, dur, len, w });
  s.update = (s, t) => {
    if (t < s.t0) return true; const k = (t - s.t0) / dur; if (k > 1) return false; const a = a0 + (a1 - a0) * k, ex = m.x + Math.cos(a) * len, ey = m.y + Math.sin(a) * len;
    for (const p of this.main.players) if (p.alive && segDist(m.x, m.y, ex, ey, p.x, p.y) < w / 2 + 14 && t >= (cd[p.id] || 0)) { cd[p.id] = t + 0.35; hit(this, m, pat, p, 0.55); } return true;
  };
};
// 3. Elder Ent: thorn roots burst from the ground in a line toward you
ENG.rootquake = function (m, pat, tg, ang) {
  const spots = [], now = this.time, lines = m.phase >= 1 ? [ang - 0.5, ang, ang + 0.5] : [ang];
  for (const a of lines) for (let i = 0; i < (a === ang ? 8 : 6); i++) spots.push({ x: m.x + Math.cos(a) * (140 + i * 112), y: m.y + Math.sin(a) * (140 + i * 112), at: now + 0.8 + i * 0.12, done: false });
  const s = this.sigAdd({ kind: 'roots', owner: m.id, end: now + 0.8 + 8 * 0.12 + 0.8 }); this.events.push({ e: 'sig', rm: 'main', k: 'roots', id: s.id, spots: spots.map((q) => [rd(q.x), rd(q.y), +(q.at - now).toFixed(2)]) });
  s.update = (s, t) => { for (const q of spots) if (!q.done && t >= q.at) { q.done = true; area(this, m, pat, q.x, q.y, 62, 1); } return t < s.end; };
};
// 4/13. orbiting swarm that is launched one by one (scarabs for the Pharaoh, blood bats for Dracula)
const orbitEngine = (opt) => function (m, pat, tg) {
  const N = opt.n + (m.phase >= 1 ? 4 : 0), now = this.time, orbitT = 1.4, R = 115, s = this.sigAdd({ kind: 'orbit', owner: m.id, t0: now, launched: 0, next: now + orbitT });
  this.events.push({ e: 'sig', rm: 'main', k: 'orbit', id: s.id, o: m.id, n: N, d: orbitT, R, kind: opt.kind, color: opt.color });
  s.update = (s, t) => {
    if (t < s.next) return true; if (s.launched >= N) return false; const a = s.launched / N * TAU + (t - s.t0) * 3.2, x = m.x + Math.cos(a) * R, y = m.y + Math.sin(a) * R, p = nearest(this, x, y); s.launched++; s.next = t + 0.1; if (!p) return false;
    this.shoot('m', m.id, x, y, Math.atan2(p.y - y, p.x - x), { kind: opt.kind, speed: opt.speed, life: 2.2, radius: 11, color: opt.color }, pat.dmg * m.dmgMul * (1 + 0.15 * m.phase), null, m.def.name); return true;
  };
};
ENG.scarabs = orbitEngine({ kind: 'scarab', n: 10, speed: 430, color: '#e8b43c' }); ENG.crimson = orbitEngine({ kind: 'bloodbat', n: 12, speed: 470, color: '#c01a3a' });
// 5. Frost Titan: expanding rings of ice spikes, each with a gap you must find
ENG.glacial = function (m, pat) {
  const now = this.time, rings = [170, 290, 410], per = 15, cx = m.x, cy = m.y, spec = rings.map((r, i) => { const gap = Math.random() * TAU, sp = []; for (let j = 0; j < per; j++) { const a = j / per * TAU; let d = Math.abs(((a - gap + Math.PI) % TAU + TAU) % TAU - Math.PI); if (d < 0.46) continue; sp.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } return { r, sp, at: now + 0.95 + i * 0.5, done: false }; });
  const s = this.sigAdd({ kind: 'rings', owner: m.id, end: now + 2.8 }); this.events.push({ e: 'sig', rm: 'main', k: 'rings', id: s.id, rings: spec.map((q) => ({ at: +(q.at - now).toFixed(2), sp: q.sp.map((p) => [rd(p[0]), rd(p[1])]) })) });
  s.update = (s, t) => { for (const q of spec) if (!q.done && t >= q.at) { q.done = true; for (const p of this.main.players) if (p.alive && q.sp.some((c) => dist(p.x, p.y, c[0], c[1]) < 50 + 14)) { hit(this, m, pat, p, 1); p.fx.slow = { until: t + 2, mult: 0.5 }; } } return t < s.end; };
};
// 6/15/16. delayed blasts around you: toxic geysers (Bog Horror), pumpkin bombs (Pumpking), falling gifts that burst into candy (Evil Santa)
const mineEngine = (opt) => function (m, pat, tg) {
  const now = this.time, spots = []; for (let i = 0; i < opt.n; i++) { const a = Math.random() * TAU, rr = i === 0 ? 0 : rand(70, opt.spread); spots.push({ x: tg.x + Math.cos(a) * rr, y: tg.y + Math.sin(a) * rr, at: now + opt.fuse + i * 0.11, done: false }); }
  const s = this.sigAdd({ kind: 'mines', owner: m.id, end: now + opt.fuse + opt.n * 0.11 + 0.9 }); this.events.push({ e: 'sig', rm: 'main', k: 'mines', id: s.id, st: opt.kind, r: opt.r, spots: spots.map((q) => [rd(q.x), rd(q.y), +(q.at - now).toFixed(2)]) });
  s.update = (s, t) => { for (const q of spots) if (!q.done && t >= q.at) { q.done = true; area(this, m, pat, q.x, q.y, opt.r, 1); if (opt.zone) zone(this, m, pat, opt.zone, q.x, q.y, opt.r * 0.9, 4, pat.dmg * 0.4); if (opt.shrap) shootRing(this, m, pat, q.x, q.y, 6, opt.shrap, 0.5, Math.random() * 6); } return t < s.end; };
};
ENG.geysers = mineEngine({ kind: 'geyser', n: 7, spread: 340, fuse: 0.95, r: 78, zone: 'poison' }); ENG.pumpkins = mineEngine({ kind: 'pumpkin', n: 8, spread: 300, fuse: 1.25, r: 92, zone: 'fire' });
ENG.gifts = mineEngine({ kind: 'gift', n: 9, spread: 360, fuse: 1.05, r: 84, shrap: { kind: 'candy', speed: 340, life: 1.0, radius: 9, color: '#ff6a8a' } });
// 7. Magma Wyrm: dives underground (untouchable), the shadow chases you, then erupts
ENG.dive = function (m, pat, tg) {
  const now = this.time, dur = 1.7, s = this.sigAdd({ kind: 'dive', owner: m.id, until: now + dur, x: m.x, y: m.y, sent: 0 }); m.invuln = now + dur + 0.1; m.hide = 1;
  this.events.push({ e: 'sig', rm: 'main', k: 'dive', id: s.id, o: m.id, x: rd(m.x), y: rd(m.y), d: dur });
  s.update = (s, t) => {
    const p = nearest(this, s.x, s.y); if (p) { s.x += (p.x - s.x) * 0.045; s.y += (p.y - s.y) * 0.045; } m.x = s.x; m.y = s.y; s.pos = [rd(s.x), rd(s.y)];
    if (t < s.until) return true; m.hide = 0; m.invuln = 0; boom(this, s.x, s.y, 190); area(this, m, pat, s.x, s.y, 190, 1.3); zone(this, m, pat, 'lava', s.x, s.y, 140, 5, pat.dmg * 0.45); shootRing(this, m, pat, s.x, s.y, 10, { kind: 'lavaball', speed: 330, life: 1.6, radius: 12, color: '#ff8a1a' }, 0.6, Math.random() * 6); return false;
  };
};
// 8. Lich King: a death sigil locks onto one player and detonates; run!
ENG.sigil = function (m, pat) {
  const p = nearest(this, m.x, m.y); if (!p) return; const fuse = 1.8, r = 125, s = this.sigAdd({ kind: 'sigil', owner: m.id, t0: this.time, pid: p.id }); this.events.push({ e: 'sig', rm: 'main', k: 'sigil', id: s.id, pid: p.id, d: fuse, r });
  s.update = (s, t) => { if (t < s.t0 + fuse) return true; const q = [...this.main.players].find((x) => x.id === s.pid) || p; boom(this, q.x, q.y, r); area(this, m, pat, q.x, q.y, r, 1.2); shootRing(this, m, pat, q.x, q.y, 8, { kind: 'bone', speed: 360, life: 1.2, radius: 10, color: '#e8e4d0' }, 0.55, Math.random() * 6); return false; };
};
// 9. Void Horror: a singularity drags everybody in, then collapses into void shards
ENG.singularity = function (m, pat, tg) {
  const T = { x: tg.x, y: tg.y }, dur = 3.0, R = 560, now = this.time, s = this.sigAdd({ kind: 'hole', owner: m.id, t0: now, kbT: 0 }); this.events.push({ e: 'sig', rm: 'main', k: 'hole', id: s.id, x: rd(T.x), y: rd(T.y), d: dur, R });
  s.update = (s, t, dt) => {
    if (t < now + dur) { for (const p of this.main.players) if (p.alive) { const d = dist(p.x, p.y, T.x, T.y); if (d < R && d > 30) { const f = 190 * (1 - d / R * 0.6) * dt; p.x += (T.x - p.x) / d * f; p.y += (T.y - p.y) / d * f; if (t >= s.kbT) { this.send(p, { t: 'kb', vx: rd((T.x - p.x) / d * 170), vy: rd((T.y - p.y) / d * 170), d: 0.12 }); } } } if (t >= s.kbT) s.kbT = t + 0.1; return true; }
    boom(this, T.x, T.y, 210); area(this, m, pat, T.x, T.y, 210, 1.5); shootRing(this, m, pat, T.x, T.y, 12, { kind: 'voidshard', speed: 340, life: 1.5, radius: 10, color: '#b06aff' }, 0.6, Math.random() * 6); return false;
  };
};
// 10. Clockwork Colossus: giant gear saws roll across the arena and cross where you stand
ENG.saws = function (m, pat, tg) {
  const now = this.time, dirs = m.phase >= 1 ? [[1, 0], [0, 1], [0.7, 0.7]] : [[1, 0], [0, 1]], sw = dirs.map(([dx, dy], i) => ({ x: tg.x - dx * 620 + (i === 2 ? -dy * 90 : 0), y: tg.y - dy * 620, dx, dy, cd: {} })), delay = 0.9;
  const s = this.sigAdd({ kind: 'saws', owner: m.id, t0: now + delay, end: now + delay + 3.6, sent: 0 }); this.events.push({ e: 'sig', rm: 'main', k: 'saws', id: s.id, delay, saws: sw.map((q) => [rd(q.x), rd(q.y), q.dx, q.dy]) });
  s.update = (s, t, dt) => { if (t >= s.t0) for (const q of sw) { q.x += q.dx * 340 * dt; q.y += q.dy * 340 * dt; for (const p of this.main.players) if (p.alive && dist(p.x, p.y, q.x, q.y) < 46 + 14 && t >= (q.cd[p.id] || 0)) { q.cd[p.id] = t + 0.5; hit(this, m, pat, p, 0.8, q); } } s.pos = sw.map((q) => [rd(q.x), rd(q.y)]); return t < s.end; };
};
// 11. Celestial Guardian: pillars of light strike in sequence and burn a second time
ENG.judgment = function (m, pat, tg) {
  const now = this.time, spots = []; for (let i = 0; i < 7; i++) { const a = Math.random() * TAU, rr = i === 0 ? 0 : rand(80, 320); spots.push({ x: tg.x + Math.cos(a) * rr, y: tg.y + Math.sin(a) * rr, at: now + 0.9 + i * 0.26, d1: false, d2: false }); }
  const s = this.sigAdd({ kind: 'pillars', owner: m.id, end: now + 0.9 + 7 * 0.26 + 1.4 }); this.events.push({ e: 'sig', rm: 'main', k: 'pillars', id: s.id, spots: spots.map((q) => [rd(q.x), rd(q.y), +(q.at - now).toFixed(2)]) });
  s.update = (s, t) => { for (const q of spots) { if (!q.d1 && t >= q.at) { q.d1 = true; area(this, m, pat, q.x, q.y, 64, 1); } if (!q.d2 && t >= q.at + 0.55) { q.d2 = true; area(this, m, pat, q.x, q.y, 64, 0.6); } } return t < s.end; };
};
// 12/14. a stampede through parallel lanes (holy cows for the Cow God, tidal waves for Neptune): one safe gap
const laneEngine = (opt) => function (m, pat, tg) {
  const now = this.time, dx = tg.x - m.x, dy = tg.y - m.y, l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, px = -uy, py = ux, N = opt.lanes, gap = Math.floor(rand(1, N - 2)), lanes = [];
  for (let i = 0; i < N; i++) { if (i === gap || i === gap + 1) continue; const off = (i - (N - 1) / 2) * 150; lanes.push({ sx: tg.x - ux * 860 + px * off, sy: tg.y - uy * 860 + py * off, off }); }
  const s = this.sigAdd({ kind: 'lanes', owner: m.id, t0: now + 1.0, shot: false }); this.events.push({ e: 'sig', rm: 'main', k: 'lanes', id: s.id, d: 1.0, ux: +ux.toFixed(3), uy: +uy.toFixed(3), lanes: lanes.map((q) => [rd(q.sx), rd(q.sy)]), kind: opt.kind, len: 1700 });
  s.update = (s, t) => { if (t < s.t0) return true; for (const q of lanes) this.shoot('m', m.id, q.sx, q.sy, Math.atan2(uy, ux), { kind: opt.kind, speed: opt.speed, life: 1700 / opt.speed, radius: opt.radius, color: opt.color }, pat.dmg * m.dmgMul * (1 + 0.15 * m.phase), null, m.def.name); return false; };
};
ENG.stampede = laneEngine({ lanes: 8, kind: 'cowspirit', speed: 560, radius: 38, color: '#fff2a0' }); ENG.tidal = laneEngine({ lanes: 8, kind: 'wave', speed: 430, radius: 52, color: '#4ab8f0' });
module.exports = {
  ENG,
  sigInit() { this.sigs = []; this.sigN = 1; this._sigU = 0; },
  sigAdd(s) { s.id = this.sigN++; this.sigs.push(s); return s; },
  sigStart(m, pat, target, ang) { const f = ENG[pat.sig]; if (!f) return; const tg = target || { x: m.x + Math.cos(ang) * 320, y: m.y + Math.sin(ang) * 320 }; f.call(this, m, pat, tg, ang); },
  tickSigs(dt) {
    const t = this.time; let upd = null;
    for (let i = this.sigs.length - 1; i >= 0; i--) {
      const s = this.sigs[i], m = this.mobs.get(s.owner); let keep = false;
      if (m && m.hp > 0) { try { keep = s.update(s, t, dt); } catch (e) { keep = false; } }
      if (s.pos && t >= this._sigU) (upd = upd || []).push([s.id, s.pos]);
      if (!keep) { this.sigs.splice(i, 1); this.events.push({ e: 'sige', rm: 'main', id: s.id }); if (m) { if (s.kind === 'dive') { m.hide = 0; m.invuln = 0; } if (s.kind === 'leap') m.air = 0; } }
    }
    if (t >= this._sigU) { this._sigU = t + 0.1; if (upd) this.events.push({ e: 'sigu', rm: 'main', l: upd }); }
  },
};
