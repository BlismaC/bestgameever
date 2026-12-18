'use strict';
// The authoritative game simulation. One instance = one server.
const crypto = require('crypto');
const C = require('./config');
const content = require('./content');
const World = require('./world');
const easter = require('./easter');
const runCommand = require('./commands');
const Grid = require('./grid');
const Movement = require('../shared/movement');

let NID = 1;
const nid = () => NID++;
const rand = (a, b) => a + Math.random() * (b - a);
const randi = (a, b) => Math.floor(rand(a, b + 1));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
const rd = (n) => Math.round(n);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const EARLY_XP = [22, 48, 85, 130, 190, 270];
const xpNeeded = (l) => (l <= 6 ? EARLY_XP[l - 1] : Math.floor(40 * Math.pow(l, 1.6)));
function angDiff(a, b) { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return Math.abs(d); }
function pickWeighted(obj, filter) {
  let total = 0; const e = [];
  for (const [k, w] of Object.entries(obj)) { if (filter && !filter(k)) continue; e.push([k, w]); total += w; }
  if (!total) return null;
  let r = Math.random() * total;
  for (const [k, w] of e) { r -= w; if (r <= 0) return k; }
  return e[e.length - 1][0];
}
const IC = C.ISLAND_SIZE / 2;

class Room {
  constructor(id, owner) {
    this.id = id; this.owner = owner; this.island = id !== 'main'; this.ownerName = '';
    this.structs = new Grid(220); this.structMap = new Map(); this.active = [];
    this.players = new Set(); this.guests = new Map(); this.dirty = false; this.emptySince = 0;
  }
}

// shortest distance from point (cx,cy) to the segment (ax,ay)-(bx,by): swept hit tests so fast projectiles cannot tunnel through targets
function segDist(ax, ay, bx, by, cx, cy) { const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy; let t = l2 ? ((cx - ax) * dx + (cy - ay) * dy) / l2 : 0; t = t < 0 ? 0 : t > 1 ? 1 : t; return Math.hypot(ax + dx * t - cx, ay + dy * t - cy); }
const PROJ_PARRY = false;   // player projectiles used to cancel against enemy projectiles (made spammed shots vanish) - off by default
class Game {
  constructor(store) {
    this.store = store;
    this.world = new World(C.SEED);
    this.size = C.WORLD_SIZE;
    this.time = 0; this.dayTime = 0.25; this.tickN = 0;
    this.players = new Map(); this.byAcc = new Map();
    this.mobs = new Map(); this.projectiles = []; this.drops = new Map(); this.events = [];
    this.main = new Room('main', null); this.rooms = new Map([['main', this.main]]); this.loading = new Map();
    this.mobGrid = new Grid(240);
    this.nextBossAt = C.BOSS_INTERVAL; this.spawnTimer = 0; this.despawnTimer = 0; this.lbTimer = 0; this.resTimer = 0; this.saveTimer = 20; this.evTimer = 90;
    this.resPendingEvents = []; this.ev = null;
    this.npcs = content.npcs.filter((n) => !n.dimOnly).map((n) => ({ ...n, x: Math.round(this.size / 2 + Math.cos(n.ang) * 190), y: Math.round(this.size / 2 + Math.sin(n.ang) * 190), tip: 0 }));
    this.islNpcs = content.npcs.filter((n) => !n.dimOnly).map((n) => ({ ...n, x: Math.round(C.ISLAND_SIZE / 2 + Math.cos(n.ang + 0.5) * 300), y: Math.round(C.ISLAND_SIZE / 2 + Math.sin(n.ang + 0.5) * 300), tip: 0 }));
    this.initSystems();
  }
  npcList(room) { return room.island ? this.islNpcs : this.npcs; }
  initSystems() { this.sigInit(); this.shrinesInit(); this.questsInit && 0; this.townInit(); this.attacksInit(); this.dimsInit(); this.marketInit(); this.seasonsInit(); }

  isNight() { return Math.cos(2 * Math.PI * (this.dayTime - 0.25)) < -0.2; }
  inSafe(x, y) { if (this.world.gen.dimAt(x, y) === 'town') return true; return dist(x, y, this.size / 2, this.size / 2) < C.SAFE_RADIUS; }
  inBounds(x, y) { const r = this.world.gen.rectAt(x, y); return x >= r.x0 && y >= r.y0 && x <= r.x1 && y <= r.y1; }
  clampRect(x, y, m, ref) { const r = this.world.gen.rectAt(ref ? ref.x : x, ref ? ref.y : y); return [clamp(x, r.x0 + m, r.x1 - m), clamp(y, r.y0 + m, r.y1 - m)]; }
  mvCfg() { const P = C.PLAYER; return { speed: P.speed, dashSpeed: P.dashSpeed, dashTime: P.dashTime, dashCooldown: P.dashCooldown }; }

  // ------------------------------------------------------------ accounts, profiles, joining
  accId(token) { return crypto.createHash('sha256').update('rf1:' + String(token)).digest('hex').slice(0, 24); }
  newInv() { const inv = new Array(C.PLAYER.invSize).fill(null); inv[0] = { id: 'wood_sword', count: 1, mod: null }; inv[1] = { id: 'wood_pickaxe', count: 1, mod: null }; inv[2] = { id: 'wood_axe', count: 1, mod: null }; inv[3] = { id: 'apple', count: 3 }; return inv; }
  sanitizeLook(l) {
    l = l || {}; const n = (v, m) => (Number.isInteger(v) && v >= 0 && v < m ? v : 0);
    return { s: n(l.s, 6), h: n(l.h, 8), c: n(l.c, 8), p: n(l.p, 6), st: n(l.st, 5) };
  }
  async join(ws, m) {
    await this.marketReady;
    const token = String(m.token || '');
    if (token.length < 16 || token.length > 80) return null;
    const acc = this.accId(token);
    const old = this.byAcc.get(acc);
    if (old) { try { old.ws.close(); } catch (e) {} await this.leave(old); }
    const name = String(m.name || '').replace(/[^\w \-\.!?]/g, '').trim().slice(0, 16) || 'Wanderer';
    let prof = null; try { prof = await this.store.get('p:' + acc); } catch (e) { console.error('[profile load]', e.message); }
    const P = C.PLAYER;
    const p = {
      id: nid(), acc, own: acc.slice(0, 8), ws, name, title: '', look: this.sanitizeLook(m.look), room: this.main, x: 0, y: 0, angle: 0, atk: false,
      hp: P.hp, maxHp: P.hp, level: 1, xp: 0, score: 0, kills: 0, inv: this.newInv(), sel: 0, nextAtk: 0,
      dashLeft: 0, dashCd: 0, dashDx: 0, dashDy: 0, seq: 0, epoch: 1, queue: [], budget: 0.15,
      equip: { helmet: null, chest: null, legs: null }, ar: null, mount: null, pal: null, breath: 10, rtt: 0, mail: [], gifted: {}, vampire: false, gills: false, returnMain: null, drownRolled: false,
      fx: {}, buffs: {}, healCd: 0, alive: true, respawnAt: 0, lastHurt: 0, invuln: 0, joined: true, lastChat: -10, visits: [], invites: new Map(), tp: null, returnPos: null, spd: 1,
    };
    if (prof) {
      p.level = prof.level || 1; p.xp = prof.xp || 0; p.score = prof.score || 0; p.kills = prof.kills || 0; p.maxHp = prof.maxHp || P.hp; p.hp = p.maxHp; p.visits = prof.visits || [];
      p.mail = Array.isArray(prof.mail) ? prof.mail.slice(0, 200) : []; p.gifted = prof.gifted || {}; p.vampire = !!prof.vampire; p.gills = !!prof.gills;
      if (prof.equip) for (const sl of ['helmet', 'chest', 'legs']) { const it = content.items[prof.equip[sl]]; if (it && it.type === 'armor' && it.slot === sl) p.equip[sl] = it.id; }
      if (Array.isArray(prof.inv)) { p.inv = new Array(P.invSize).fill(null); prof.inv.slice(0, P.invSize).forEach((s, i) => { if (s && content.items[s[0]]) p.inv[i] = { id: s[0], count: Math.max(1, s[1] | 0), mod: s[2] && content.modById[s[2]] ? s[2] : null }; }); }
    }
    this.players.set(p.id, p); this.byAcc.set(acc, p); this.main.players.add(p);
    this.spawnPlayer(p);
    this.send(p, {
      t: 'init', season: this.season, id: p.id, acc: p.own, seed: C.SEED, size: this.size, name: C.GAME_NAME, persistent: this.store.kind,
      cfg: { build: C.BUILD_RANGE, craft: C.CRAFT_RANGE, tick: C.TICK_RATE, speed: P.speed, dashSpeed: P.dashSpeed, dashTime: P.dashTime, dashCooldown: P.dashCooldown, radius: P.radius, hotbar: P.hotbar, invSize: P.invSize, safe: C.SAFE_RADIUS, view: C.VIEW_RADIUS, isl: C.ISLAND_SIZE, islR: C.ISLAND_R, tp: C.TP_TIME },
      dep: this.world.res.filter((r) => !r.alive).map((r) => r.id), npcs: this.npcs.map((n) => [n.id, n.x, n.y]), look: p.look,
    });
    p.best = (prof && prof.bestiary) || {}; this.send(p, { t: 'bestiary', k: p.best });
    this.palInit(p, prof); this.questInit(p, prof); this.recalcArmor(p); this.sendRoom(p); this.sendPals(p);
    this.send(p, { t: 'season', id: this.season }); if (this.plea) this.pleaOn(); if (p.vampire) this.send(p, { t: 'vamp', on: 1 });
    if (p.mail.length) this.claimMail(p);
    this.broadcast({ t: 'chat', sys: 1, m: `${p.name} joined the realm.` });
    easter.onJoin(this, p);
    if (!prof) this.sys(p, 'Welcome! Talk to Gale the Guide (T) in town. Press H to visit your private island.');
    return p;
  }
  async leave(p) {
    if (!this.players.has(p.id)) return;
    this.cancelTp(p);
    await this.saveProfile(p);
    p.room.players.delete(p); this.players.delete(p.id); if (this.byAcc.get(p.acc) === p) this.byAcc.delete(p.acc);
    this.broadcast({ t: 'chat', sys: 1, m: `${p.name} left.` });
  }
  async saveProfile(p) {
    try {
      await this.store.set('p:' + p.acc, { ...this.palSave(p), ...this.questSave(p), bestiary: p.best || {}, mail: p.mail, gifted: p.gifted, vampire: p.vampire, gills: p.gills, equip: p.equip, name: p.name, level: p.level, xp: p.xp, score: p.score, kills: p.kills, maxHp: p.maxHp, visits: p.visits, inv: p.inv.map((s) => (s ? [s.id, s.count, s.mod || 0] : null)) });
    } catch (e) { console.error('[profile save]', e.message); }
  }
  async saveAll() {
    const jobs = [];
    for (const p of this.players.values()) jobs.push(this.saveProfile(p));
    for (const r of this.rooms.values()) if (r.island && r.dirty) jobs.push(this.saveRoom(r));
    jobs.push(this.marketSave());
    await Promise.all(jobs);
  }
  spawnPlayer(p) {
    if (false && p.deathDim && !p.room.island) { const dm = p.deathDim === 'castle_hall' ? 'castle_land' : p.deathDim; p.deathDim = null; const D = this.world.gen.DIMS[dm]; if (D) { p.x = D.spawn[0] + rand(-50, 50); p.y = D.spawn[1] + rand(-30, 30); p.hp = p.maxHp; p.alive = true; p.fx = {}; p.invuln = this.time + 2; p.epoch++; p.queue.length = 0; p.dashLeft = 0; return; } }
    if (p.room.island) { p.x = IC + rand(-60, 60); p.y = IC + rand(-60, 60); }
    else { const a = Math.random() * Math.PI * 2, r = rand(0, 200); p.x = this.size / 2 + Math.cos(a) * r; p.y = this.size / 2 + Math.sin(a) * r; }
    p.hp = p.maxHp; p.alive = true; p.fx = {}; p.invuln = this.time + 2; p.epoch++; p.queue.length = 0; p.dashLeft = 0;
  }
  send(p, obj) {
    const ws = p.ws; if (!ws || ws.readyState !== 1 || ws.bufferedAmount > 1e6) return;
    try { ws.send(JSON.stringify(obj)); } catch (e) { /* closed */ }
  }
  broadcast(obj) { const s = JSON.stringify(obj); for (const p of this.players.values()) if (p.ws && p.ws.readyState === 1) { try { p.ws.send(s); } catch (e) {} } }
  sys(p, m) { this.send(p, { t: 'chat', sys: 1, m }); }
  sendInv(p) { this.send(p, { t: 'inv', inv: p.inv.map((s) => (s ? [s.id, s.count, s.mod || 0] : 0)), sel: p.sel, eq: [p.equip.helmet || 0, p.equip.chest || 0, p.equip.legs || 0], ar: p.ar }); }

  handle(p, m) {
    switch (m.t) {
      case 'mv': this.onMove(p, m); break;
      case 'sel': { const i = m.i | 0; if (i >= 0 && i < C.PLAYER.hotbar) { p.sel = i; this.sendInv(p); } break; }
      case 'use': this.useItem(p); break;
      case 'craft': this.craft(p, String(m.id)); break;
      case 'swap': { const a = m.a | 0, b = m.b | 0, n = p.inv.length; if (a >= 0 && b >= 0 && a < n && b < n) { const t = p.inv[a]; p.inv[a] = p.inv[b]; p.inv[b] = t; this.sendInv(p); } break; }
      case 'drop': { const i = m.i | 0; const s = p.inv[i]; if (s && !p.room.island) { this.spawnDrop(s.id, s.count, p.x + Math.cos(p.angle) * 50, p.y + Math.sin(p.angle) * 50, 1.5, s.mod); p.inv[i] = null; this.sendInv(p); } break; }
      case 'equip': this.equipItem(p, m.i | 0); break;
      case 'pal_call': this.palCall(p, String(m.id)); break;
      case 'pal_dismiss': this.palDismiss(p); break;
      case 'pal_rename': this.palRename(p, String(m.id), m.name); break;
      case 'pal_release': this.palRelease(p, String(m.id)); break;
      case 'pals': this.sendPals(p); break;
      case 'qresend': this.sendQuest(p, true); break;
      case 'cineskip': this.cineSkip(p); break;
      case 'npcping': { const n = this.npcs.find((x) => x.id === String(m.id)); if (n) n.busy = this.time + 4; break; }
      case 'npcclose': { const n = this.npcs.find((x) => x.id === String(m.id)); if (n) n.busy = 0; break; }
      case 'shrine': this.useShrine(p, String(m.id)); break;
      case 'portal': this.usePortal(p); break;
      case 'plea_talk': this.pleaTalk(p); break;
      case 'dialog_choice': this.dialogChoice(p, String(m.id), m.c | 0); break;
      case 'bat': this.batToggle(p); break;
      case 'mk_open': case 'mk_list': case 'mk_buy': case 'mk_cancel': case 'au_create': case 'au_bid': case 'au_buy': case 'mail_claim': this.marketMsg(p, m); break;
      case 'unequip': if (['helmet', 'chest', 'legs'].includes(m.slot)) this.unequipSlot(p, m.slot); break;
      case 'trash': { const i = m.i | 0; if (p.inv[i]) { p.inv[i] = null; this.sendInv(p); } break; }
      case 'chat': this.chat(p, String(m.m || '')); break;
      case 'ping': if (typeof m.rtt === 'number') p.rtt = clamp(m.rtt, 0, 400); this.send(p, { t: 'pong', n: m.n }); break;
      case 'place': this.place(p, +m.x, +m.y); break;
      case 'pickup': this.pickupStruct(p, +m.x, +m.y); break;
      case 'home': this.startTp(p); break;
      case 'invite': this.invite(p, String(m.name || '')); break;
      case 'accept': this.acceptInvite(p, String(m.owner || '')); break;
      case 'visit': this.visit(p, String(m.owner || '')); break;
      case 'perm': this.setPerm(p, String(m.gid || ''), !!m.chests, !!m.build); break;
      case 'kick': this.kick(p, String(m.gid || '')); break;
      case 'npc': this.openNpc(p, String(m.id || '')); break;
      case 'buy': this.buy(p, String(m.npc || ''), String(m.item || ''), m.n | 0); break;
      case 'sell': this.sell(p, m.i | 0); break;
      case 'reforge': this.reforge(p, m.i | 0); break;
      case 'nurse': this.nurse(p); break;
      case 'chest_open': this.chestOpen(p, m.id | 0); break;
      case 'chest_put': this.chestPut(p, m.id | 0, m.i | 0); break;
      case 'chest_take': this.chestTake(p, m.id | 0, m.i | 0); break;
    }
  }
  onMove(p, m) {
    if (!Array.isArray(m.i)) return;
    for (const a of m.i.slice(0, 12)) {
      if (!Array.isArray(a)) continue;
      const s = a[0] | 0, k = a[1] & 15, dt = clamp((+a[2] || 0) / 1000, 0, 0.05), d = a[3] ? 1 : 0, ang = (+a[4] || 0) / 100;
      if (s <= p.seq && p.queue.length === 0) continue;
      if (p.queue.length < 60) p.queue.push({ s, k, dt, d, a: isFinite(ang) ? ang : 0 });
    }
    p.atk = !!m.atk; if (m.atk) p.atkLatch = true;
  }
  chat(p, msg) {
    msg = msg.replace(/[\u0000-\u001f]/g, '').trim().slice(0, C.CHAT_MAX);
    if (!msg || this.time - p.lastChat < 0.4) return;
    p.lastChat = this.time;
    if (easter.onChat(this, p, msg)) return;
    if (msg[0] === '/') { if (!runCommand(this, p, msg)) this.sys(p, 'Unknown command. /help'); return; }
    this.broadcast({ t: 'chat', from: (p.title ? p.title + ' ' : '') + p.name, m: msg });
  }

  // ------------------------------------------------------------ inventory & items
  addItem(p, id, count, mod) {
    const def = content.items[id]; if (!def) return count;
    if (def.type === 'weapon' && mod === undefined) mod = content.rollModifier(0.7);
    const max = def.stack || 99; let left = count;
    for (const s of p.inv) { if (left <= 0) break; if (s && s.id === id && s.count < max && !def.weapon) { const n = Math.min(max - s.count, left); s.count += n; left -= n; } }
    for (let i = 0; i < p.inv.length && left > 0; i++) { if (!p.inv[i]) { const n = Math.min(max, left); p.inv[i] = { id, count: n, mod: def.weapon ? (mod || null) : undefined }; left -= n; } }
    if (left !== count) this.sendInv(p);
    return left;
  }
  countItem(p, id) { let n = 0; for (const s of p.inv) if (s && s.id === id) n += s.count; return n; }
  removeItem(p, id, count) {
    for (let i = 0; i < p.inv.length && count > 0; i++) {
      const s = p.inv[i]; if (!s || s.id !== id) continue;
      const n = Math.min(s.count, count); s.count -= n; count -= n; if (s.count <= 0) p.inv[i] = null;
    }
  }
  nearStation(p, type) {
    if (type === 'campfire') { let ok = false; for (const r of [p.room]) r.structs.near(p.x, p.y, C.CRAFT_RANGE, (s) => { if (s.def.provides === 'campfire' && dist(p.x, p.y, s.x, s.y) <= C.CRAFT_RANGE) ok = true; }); return ok; }
    let ok = false;
    p.room.structs.near(p.x, p.y, C.CRAFT_RANGE, (s) => { if (!ok && s.def.provides === type && dist(p.x, p.y, s.x, s.y) <= C.CRAFT_RANGE) ok = true; });
    return ok;
  }
  craft(p, id) {
    const r = content.recipes[id]; if (!r || !p.alive) return;
    if (r.station && !this.nearStation(p, r.station)) { this.sys(p, `Requires a ${content.structures[r.station].name} nearby.`); this.send(p, { t: 'crafted', ok: 0, why: `Stand next to a ${content.structures[r.station].name}` }); return; }
    for (const [k, n] of Object.entries(r.cost)) if (this.countItem(p, k) < n) { this.sys(p, 'Missing materials.'); this.send(p, { t: 'crafted', ok: 0, why: 'Missing materials' }); return; }
    for (const [k, n] of Object.entries(r.cost)) this.removeItem(p, k, n);
    const left = this.addItem(p, r.out, r.count);
    if (left > 0) this.spawnDrop(r.out, left, p.x, p.y);
    this.sendInv(p); this.send(p, { t: 'crafted', ok: 1, id: r.out, n: r.count, id2: id }); this.questEvent(p, 'craft');
  }
  healCdFor(heal) { return clamp(heal * 0.32, 2, 40); }
  useItem(p) {
    const s = p.inv[p.sel]; if (!s || !p.alive) return;
    const def = content.items[s.id]; if (!def) return;
    if (def.mount) { p.mount = p.mount === def.mount ? null : def.mount; this.sys(p, p.mount ? `Mounted ${def.name}${this.isFlying(p) ? ' (flying!)' : ''}.` : 'Dismounted.'); return; }
    if (def.type === 'armor') { this.equipItem(p, p.sel); return; }
    if (!def.use) return;
    const u = def.use;
    if (u.vampire) { if (p.vampire) { this.sys(p, 'You are already a vampire.'); return; } this.vampireStart(p); }
    if (u.cure) { if (!p.vampire) { this.sys(p, 'You are not cursed.'); return; } this.vampireCure(p); }
    if (u.gills) { if (p.gills) { this.sys(p, 'You already have gills.'); return; } p.gills = true; this.sys(p, '🔱 The pearl melts into your skin. You can breathe underwater and swim at full speed — forever.'); }
    if (u.gift) this.openGift(p);
    if (u.heal && this.time < p.healCd) { this.sys(p, `Potion Sickness! Wait ${Math.ceil(p.healCd - this.time)}s before healing again.`); return; }
    if (u.summon) {
      if (p.room.island) { this.sys(p, 'Not on your island.'); return; }
      const a = p.angle;
      const smb = this.spawnMob(u.summon, p.x + Math.cos(a) * 500, p.y + Math.sin(a) * 500); if (!smb) return; this.bossCine(smb);
      this.broadcast({ t: 'chat', sys: 1, m: `${p.name} summoned ${content.mobs[u.summon].name}!` });
    }
    if (u.heal) { p.hp = Math.min(p.maxHp, p.hp + u.heal); p.healCd = this.time + this.healCdFor(u.heal); this.events.push({ e: 'heal', rm: p.room.id, x: rd(p.x), y: rd(p.y - 30), v: u.heal }); }
    if (u.buffs) for (const b of u.buffs) p.buffs[b.id] = { until: this.time + b.dur };
    if (u.xp) this.giveXp(p, u.xp);
    s.count--; if (s.count <= 0) p.inv[p.sel] = null;
    this.sendInv(p);
  }
  giveXp(p, n, quiet) {
    p.xp += n; p.score += n; if (n > 0) this.send(p, { t: 'xp', n, lv: p.level, q: quiet ? 1 : 0 });
    while (p.level < 100 && p.xp >= xpNeeded(p.level)) {
      p.xp -= xpNeeded(p.level); p.level++; p.maxHp += C.PLAYER.hpPerLevel; p.hp = p.maxHp;
      this.sys(p, `⬆ Level ${p.level}!`); this.send(p, { t: 'levelup', lv: p.level, mhp: p.maxHp, hp: C.PLAYER.hpPerLevel }); this.events.push({ e: 'boom', rm: 'main', x: Math.round(p.x), y: Math.round(p.y), r: 90 });
      this.questEvent(p, 'level', 0);
    }
  }
  slotValue(s) { const d = content.items[s.id]; const m = s.mod ? content.modById[s.mod] : null; return Math.max(1, Math.round((d.value || 1) * (1 + (m ? m.value / 100 : 0)))); }

  // ------------------------------------------------------------ drops
  spawnDrop(item, count, x, y, delay = 0.4, mod) {
    const def = content.items[item]; if (!def || count <= 0) return;
    if (def.type === 'weapon' && mod === undefined) mod = content.rollModifier(0.6);
    const d = { id: nid(), item, count, mod: mod || null, x: x + rand(-18, 18), y: y + rand(-18, 18), at: this.time + delay, expires: this.time + 150 };
    this.drops.set(d.id, d);
  }
  rollDrops(table, x, y, mul = 1, zone = 0) {
    const bump = Math.floor(zone * 2);
    for (const e of table || []) {
      if (Math.random() > (e.chance === undefined ? 1 : e.chance)) continue;
      if (e.roll === 'weapon') { const w = content.randomWeapon(Math.min(7, e.tier[0] + bump), Math.min(7, e.tier[1] + bump)); if (w) this.spawnDrop(w, 1, x, y); }
      else { const n = randi(e.min === undefined ? 1 : e.min, e.max === undefined ? 1 : e.max) * (e.item === 'coin' ? 1 + zone : mul); if (n > 0) this.spawnDrop(e.item, Math.round(n), x, y); }
    }
  }

  // ------------------------------------------------------------ rooms: overworld + private islands
  canBuild(p, room) { return !room.island || room.owner === p.acc || !!(room.guests.get(p.acc) && room.guests.get(p.acc).build); }
  canChest(p, room) { return !room.island || room.owner === p.acc || !!(room.guests.get(p.acc) && room.guests.get(p.acc).chests); }
  sendRoom(p) {
    const r = p.room, isOwner = r.island && r.owner === p.acc;
    this.send(p, {
      t: 'room', kind: r.island ? 'island' : 'main', npcs: this.npcList(r).map((n) => [n.id, n.x, n.y]), own: r.owner ? r.owner.slice(0, 8) : null, ownerName: r.ownerName, you: isOwner ? 'owner' : (r.island ? 'guest' : null),
      canBuild: this.canBuild(p, r), canChest: this.canChest(p, r),
      guests: isOwner ? [...r.guests].map(([id, g]) => ({ id, name: g.name, chests: !!g.chests, build: !!g.build })) : [],
      visits: p.visits, tp: p.tp ? p.tp.at - this.time : 0,
    });
  }
  addStruct(room, type, x, y, o = {}) {
    const sd = content.structures[type]; if (!sd) return null;
    const st = { id: nid(), type, def: sd, x: Math.round(x), y: Math.round(y), r: sd.r, hp: o.hp || sd.hp, maxHp: sd.hp, owner: o.owner || '', next: 0, armedAt: 0, room };
    if (sd.type === 'chest') st.items = Array.isArray(o.items) ? o.items.map((s) => (s && content.items[s[0]] ? { id: s[0], count: s[1], mod: s[2] || null } : null)) : new Array(20).fill(null);
    while (st.items && st.items.length < 20) st.items.push(null);
    room.structs.add(st); room.structMap.set(st.id, st);
    if (sd.type === 'spike' || sd.type === 'trap' || sd.type === 'fire') room.active.push(st);
    return st;
  }
  removeStruct(st) {
    const room = st.room; room.structs.remove(st); room.structMap.delete(st.id);
    const i = room.active.indexOf(st); if (i >= 0) { room.active[i] = room.active[room.active.length - 1]; room.active.pop(); }
    if (room.island) room.dirty = true;
    this.events.push({ e: 'sdel', rm: room.id, x: st.x, y: st.y, id: st.id });
  }
  async loadIsland(owner) {
    const rid = 'isl:' + owner;
    if (this.rooms.has(rid)) return this.rooms.get(rid);
    if (this.loading.has(rid)) return this.loading.get(rid);
    const pr = (async () => {
      let data = null; try { data = await this.store.get('i:' + owner); } catch (e) { console.error('[island load]', e.message); }
      const room = new Room(rid, owner); room.ownerName = (data && data.ownerName) || '';
      if (data) { for (const g of data.guests || []) room.guests.set(g.id, { name: g.name, chests: !!g.chests, build: !!g.build }); for (const s of data.structs || []) this.addStruct(room, s.type, s.x, s.y, s); }
      this.rooms.set(rid, room); this.loading.delete(rid); return room;
    })();
    this.loading.set(rid, pr); return pr;
  }
  async saveRoom(room) {
    if (!room.island) return; room.dirty = false;
    const data = {
      ownerName: room.ownerName, guests: [...room.guests].map(([id, g]) => ({ id, name: g.name, chests: !!g.chests, build: !!g.build })),
      structs: [...room.structMap.values()].map((s) => ({ type: s.type, x: s.x, y: s.y, hp: s.hp, owner: s.owner, items: s.items ? s.items.map((x) => (x ? [x.id, x.count, x.mod || 0] : null)) : undefined })),
    };
    try { await this.store.set('i:' + room.owner, data); } catch (e) { console.error('[island save]', e.message); room.dirty = true; }
  }
  moveToRoom(p, room, pos) {
    p.room.players.delete(p); p.room = room; room.players.add(p); room.emptySince = 0;
    if (pos) { p.x = pos.x; p.y = pos.y; p.epoch++; p.queue.length = 0; p.dashLeft = 0; p.fx = {}; } else this.spawnPlayer(p);
    p.invuln = this.time + 1.5; this.closeChestFor(p); this.sendRoom(p);
  }
  closeChestFor(p) { this.send(p, { t: 'chest_close' }); }
  startTp(p) {
    if (!p.alive) return;
    if (p.tp) { this.cancelTp(p, 'Teleport cancelled.'); return; }
    if (p.room.island) { this.leaveIsland(p); return; }
    p.tp = { at: this.time + C.TP_TIME, hurt: p.lastHurt };
    this.send(p, { t: 'tp', d: C.TP_TIME }); this.sys(p, 'Teleporting home... stay safe!');
  }
  cancelTp(p, msg) { if (!p.tp) return; p.tp = null; this.send(p, { t: 'tp', d: 0 }); if (msg) this.sys(p, msg); }
  async goHome(p) {
    p.tp = null; this.send(p, { t: 'tp', d: 0 });
    const room = await this.loadIsland(p.acc); room.ownerName = p.name; room.dirty = true;
    if (!this.players.has(p.id)) return;
    p.returnPos = { x: p.x, y: p.y }; this.moveToRoom(p, room);
    this.sys(p, 'Welcome home! Build anything. Nothing here can hurt you.');
  }
  leaveIsland(p) {
    if (!p.room.island) return;
    const pos = p.returnPos || { x: this.size / 2, y: this.size / 2 + 120 };
    this.moveToRoom(p, this.main, pos);
  }
  async enterIsland(p, owner) {
    const room = await this.loadIsland(owner);
    if (!this.players.has(p.id)) return;
    if (owner !== p.acc && !room.guests.has(p.acc)) { this.sys(p, "You aren't invited to that island."); return; }
    if (!p.room.island) p.returnPos = { x: p.x, y: p.y };
    this.moveToRoom(p, room);
  }
  invite(p, name) {
    const t = [...this.players.values()].find((o) => o !== p && o.name.toLowerCase() === name.toLowerCase());
    if (!t) { this.sys(p, `No player named "${name}" is online.`); return; }
    t.invites.set(p.acc, { until: this.time + 90, from: p.name });
    this.send(t, { t: 'invite', from: p.name, owner: p.acc });
    this.sys(p, `Invited ${t.name} to your island.`);
  }
  async acceptInvite(p, owner) {
    const inv = p.invites.get(owner); if (!inv || this.time > inv.until) { this.sys(p, 'That invitation expired.'); return; }
    p.invites.delete(owner);
    const room = await this.loadIsland(owner);
    if (!room.guests.has(p.acc)) { room.guests.set(p.acc, { name: p.name, chests: false, build: false }); room.dirty = true; }
    if (!p.visits.find((v) => v.owner === owner)) p.visits.push({ owner, name: inv.from });
    for (const o of room.players) if (o.acc === owner) this.sendRoom(o);
    await this.enterIsland(p, owner);
  }
  async visit(p, owner) { if (!p.visits.find((v) => v.owner === owner)) return; await this.enterIsland(p, owner); }
  setPerm(p, gid, chests, build) {
    const room = this.rooms.get('isl:' + p.acc); if (!room) return; const g = room.guests.get(gid); if (!g) return;
    g.chests = chests; g.build = build; room.dirty = true;
    for (const o of room.players) if (o.acc === gid || o === p) this.sendRoom(o);
  }
  kick(p, gid) {
    const room = this.rooms.get('isl:' + p.acc); if (!room || !room.guests.delete(gid)) return; room.dirty = true;
    for (const o of [...room.players]) if (o.acc === gid) { this.leaveIsland(o); this.sys(o, 'You were removed from that island.'); }
    const g = this.byAcc.get(gid); if (g) g.visits = g.visits.filter((v) => v.owner !== p.acc);
    this.sendRoom(p);
  }

  // ------------------------------------------------------------ chests
  chestFor(p, id) {
    const st = p.room.structMap.get(id);
    if (!st || st.type !== 'chest' || dist(p.x, p.y, st.x, st.y) > 260 || !this.canChest(p, p.room)) return null;
    return st;
  }
  sendChest(p, st) { this.send(p, { t: 'chest', id: st.id, slots: st.items.map((s) => (s ? [s.id, s.count, s.mod || 0] : 0)) }); }
  chestOpen(p, id) { const st = this.chestFor(p, id); if (!st) { this.sys(p, "You can't open that chest."); return; } this.sendChest(p, st); }
  chestPut(p, id, i) {
    const st = this.chestFor(p, id), s = p.inv[i]; if (!st || !s) return;
    const def = content.items[s.id]; let moved = false;
    if (!def.weapon) for (const c of st.items) if (c && c.id === s.id && c.count < (def.stack || 99)) { const n = Math.min((def.stack || 99) - c.count, s.count); c.count += n; s.count -= n; moved = true; if (s.count <= 0) break; }
    if (s.count > 0) { const j = st.items.findIndex((x) => !x); if (j >= 0) { st.items[j] = { id: s.id, count: s.count, mod: s.mod || null }; s.count = 0; moved = true; } }
    if (s.count <= 0) p.inv[i] = null;
    if (moved) { p.room.dirty = true; this.sendInv(p); this.sendChest(p, st); }
  }
  chestTake(p, id, i) {
    const st = this.chestFor(p, id), s = st && st.items[i]; if (!st || !s) return;
    const left = this.addItem(p, s.id, s.count, s.mod || null);
    if (left <= 0) st.items[i] = null; else s.count = left;
    p.room.dirty = true; this.sendChest(p, st);
  }

  // ------------------------------------------------------------ town NPCs
  npcNear(p, kind) { return this.npcList(p.room).find((n) => (!kind || n.kind === kind) && dist(p.x, p.y, n.x, n.y) < 220); }
  openNpc(p, id) {
    const n = this.npcList(p.room).find((x) => x.id === id); if (!n || dist(p.x, p.y, n.x, n.y) > 220) return;
    this.trickOrTreat(p, n);
    if (n.kind === 'gift') { this.giftNpc(p, n); return; }
    if (n.kind === 'market' || n.kind === 'auction' || n.kind === 'mail') { if (n.kind === 'mail') this.claimMail(p); this.send(p, { t: 'market_open', tab: n.kind === 'auction' ? 'auction' : n.kind === 'mail' ? 'mail' : 'market' }); this.marketMsg(p, { t: 'mk_open' }); return; }
    let text = n.text; if (n.kind === 'guide') { text = n.tips[n.tip++ % n.tips.length]; }
    n.busy = this.time + 4;   // the resident stops walking while you talk / shop
    this.send(p, { t: 'npc', id: n.id, kind: n.kind, name: n.name, text, shop: n.shop ? this.shopRows(n).map((r) => [r.id, r.price, r.stock, r.sp]) : null, look: n.look, hat: n.hat, coins: this.countItem(p, 'coin'), cost: n.kind === 'nurse' ? 15 + p.level * 2 : 0 });
  }
  shopRows(n) {   // limited stock for rare goods, two discounted "specials", everything restocks every few minutes
    if (!n._sh || this.time > n._sh.until) {
      const rows = (n.shop || []).map(([id, price]) => { const it = content.items[id]; const lim = id === 'pal_sphere' ? 12 : id === 'pal_sphere_great' ? 5 : id === 'pal_sphere_ultra' ? 2 : it && it.type === 'armor' ? 2 : null; return { id, price, stock: lim, sp: 0 }; });
      const cand = rows.filter((r) => r.price >= 20); for (let k = 0; k < Math.min(2, cand.length); k++) { const r = cand[Math.floor(Math.random() * cand.length)]; if (!r.sp) { r.sp = 1; r.price = Math.max(1, Math.round(r.price * 0.8)); } }
      n._sh = { rows, until: this.time + 240 };
    } return n._sh.rows;
  }
  buy(p, npcId, item, n) {
    const npc = this.npcList(p.room).find((x) => x.id === npcId); if (!npc || !npc.shop || dist(p.x, p.y, npc.x, npc.y) > 220) return;
    const rows = this.shopRows(npc), row = rows.find((r) => r.id === item); if (!row) return; n = clamp(n, 1, 99);
    if (row.stock !== null && row.stock <= 0) { this.sys(p, 'Sold out - come back later!'); return; } if (row.stock !== null) n = Math.min(n, row.stock);
    const price = row.price * n; if (this.countItem(p, 'coin') < price) { this.sys(p, 'Not enough coins.'); return; }
    const left = this.addItem(p, item, n); if (left >= n) { this.sys(p, 'Inventory full.'); return; }
    this.removeItem(p, 'coin', price - 0); if (left > 0) { this.addItem(p, 'coin', left * row.price); } if (row.stock !== null) row.stock -= (n - left);
    this.sendInv(p); this.send(p, { t: 'coins', c: this.countItem(p, 'coin') }); this.send(p, { t: 'shop', id: npc.id, shop: rows.map((r) => [r.id, r.price, r.stock, r.sp]) });
  }
  sell(p, i) {
    const s = p.inv[i]; if (!s || s.id === 'coin' || !this.npcNear(p, 'shop')) return;
    const price = Math.max(1, Math.round(this.slotValue(s) * 0.35)) * s.count;
    p.inv[i] = null; this.addItem(p, 'coin', price); this.sendInv(p); this.send(p, { t: 'coins', c: this.countItem(p, 'coin') });
    this.sys(p, `Sold for ${price} coins.`);
  }
  reforgeCost(s) { return Math.max(25, Math.round(this.slotValue(s) * 0.5)); }
  reforge(p, i) {
    const s = p.inv[i]; if (!s || !content.items[s.id].weapon || !this.npcNear(p, 'reforge')) return;
    const cost = this.reforgeCost(s); if (this.countItem(p, 'coin') < cost) { this.sys(p, `Reforging costs ${cost} coins.`); return; }
    this.removeItem(p, 'coin', cost);
    let nm = s.mod; for (let t = 0; t < 8 && nm === s.mod; t++) nm = content.rollModifier(0.92);
    p.inv[i] = { ...s, mod: nm || null }; this.sendInv(p); this.send(p, { t: 'coins', c: this.countItem(p, 'coin') });
    const md = nm ? content.modById[nm].n + ' ' : ''; this.sys(p, `Reforged: ${md}${content.items[s.id].name}`);
    this.send(p, { t: 'reforged', i });
  }
  nurse(p) {
    if (!this.npcNear(p, 'nurse')) return; const cost = 15 + p.level * 2;
    if (this.countItem(p, 'coin') < cost) { this.sys(p, `Healing costs ${cost} coins.`); return; }
    this.removeItem(p, 'coin', cost); p.hp = p.maxHp; p.fx = {}; this.sendInv(p); this.send(p, { t: 'coins', c: this.countItem(p, 'coin') });
    this.events.push({ e: 'heal', rm: 'main', x: rd(p.x), y: rd(p.y - 30), v: p.maxHp });
  }

  // ------------------------------------------------------------ structures (placing, damage, effects)
  place(p, x, y) {
    if (!p.alive || !isFinite(x) || !isFinite(y)) return;
    const slot = p.inv[p.sel]; const sd = slot && content.structures[slot.id]; if (!sd) return;
    if (this.time < (p.nextPlace || 0)) return; p.nextPlace = this.time + 0.2;
    const room = p.room;
    if (dist(p.x, p.y, x, y) > C.BUILD_RANGE + 20) return;
    if (room.island) {
      if (!this.canBuild(p, room)) { this.sys(p, "You don't have permission to build here."); return; }
      if (dist(x, y, IC, IC) > C.ISLAND_R - 30) return;
    } else {
      if (sd.homeOnly) { this.sys(p, `${sd.name} can only be placed on your private island (press H).`); return; }
      if (this.world.gen.dimAt(x, y)) { this.sys(p, "You can't build in this place."); return; }
      if (x < 60 || y < 60 || x > this.size - 60 || y > this.size - 60) return;
      if (this.inSafe(x, y)) { this.sys(p, "You can't build in the safe zone."); return; }
    }
    const lim = room.island ? sd.limitHome : sd.limitMain;
    let count = 0; for (const s of room.structMap.values()) if (s.owner === p.own && s.type === slot.id) count++;
    if (count >= lim) { this.sys(p, `Build limit reached for ${sd.name} (${count}/${lim}).`); return; }
    let bad = false;
    if (!room.island) this.world.near(x, y, sd.r + 90, (n) => { if (n.alive && n.solid && dist(x, y, n.x, n.y) < sd.r + n.r * 0.8) bad = true; });
    room.structs.near(x, y, sd.r + 90, (o) => { if (dist(x, y, o.x, o.y) < sd.r + o.r - 8) bad = true; });
    if (sd.solid) for (const o of room.players) if (o.alive && dist(x, y, o.x, o.y) < sd.r + C.PLAYER.radius) bad = true;
    if (bad) return;
    const st = this.addStruct(room, slot.id, x, y, { owner: p.own });
    if (room.island) room.dirty = true;
    slot.count--; if (slot.count <= 0) p.inv[p.sel] = null; this.sendInv(p);
    this.events.push({ e: 'sadd', rm: room.id, x: st.x, y: st.y, s: [st.id, st.type, st.x, st.y, st.hp, st.maxHp, st.owner] });
  }
  hurtStruct(st, amount) {
    if (st.room.island) return;
    st.hp -= amount;
    this.events.push({ e: 'shit', rm: 'main', x: st.x, y: st.y, id: st.id, hp: Math.max(0, Math.round(st.hp)), max: st.maxHp });
    if (st.hp <= 0) this.removeStruct(st);
  }
  pickupStruct(p, x, y) {
    if (!p.alive) return;
    if (!isFinite(x) || !isFinite(y)) { x = p.x; y = p.y; }
    const room = p.room, isOwner = room.island && room.owner === p.acc;
    let best = null, bd = 90;
    room.structs.near(x, y, 90, (s) => { const d = dist(x, y, s.x, s.y); if (d < bd && dist(p.x, p.y, s.x, s.y) < C.BUILD_RANGE + 40 && (s.owner === p.own || isOwner)) { bd = d; best = s; } });
    if (!best) return;
    if (best.items && best.items.some(Boolean)) { this.sys(p, 'Empty the chest first.'); return; }
    if (this.addItem(p, best.type, 1) > 0) return;
    this.removeStruct(best);
  }
  collideStructs(e, radius, room) {
    let hit = null;
    room.structs.near(e.x, e.y, radius + 70, (s) => {
      if (!s.def.solid) return;
      const dx = e.x - s.x, dy = e.y - s.y, min = radius + s.r * 0.92, d2 = dx * dx + dy * dy;
      if (d2 < min * min && d2 > 0.0001) { const d = Math.sqrt(d2), push = (min - d) / d; e.x += dx * push; e.y += dy * push; hit = s; }
    });
    return hit;
  }
  knockPlayer(p, from, amount) {
    if (p.room.island || p.dashLeft > 0) return;
    let dx = p.x - from.x, dy = p.y - from.y; const d = Math.hypot(dx, dy) || 1; dx /= d; dy /= d;
    const pw = clamp(200 + amount * 2.4, 200, 560) * (from.kbp || (from.boss ? 1.5 : 1)) * (this.isFlying(p) ? 0.6 : 1), dur = 0.14;
    p.kb = { vx: dx * pw, vy: dy * pw, until: this.time + dur }; this.send(p, { t: 'kb', vx: Math.round(p.kb.vx), vy: Math.round(p.kb.vy), d: dur });
  }
  collidePlayer(p) {
    const R = C.PLAYER.radius;
    if (p.room.island) {
      this.collideStructs(p, R, p.room);
      const dx = p.x - IC, dy = p.y - IC, d = Math.hypot(dx, dy), lim = C.ISLAND_R - 30; if (d > lim) { p.x = IC + dx / d * lim; p.y = IC + dy / d * lim; }
    } else if (this.isFlying(p)) { [p.x, p.y] = this.clampRect(p.x, p.y, 30); }
    else { this.world.collide(p, R); this.collideStructs(p, R, this.main); }
    if (!p.room.island) for (const m of this.mobs.values()) if (m.boss) {   // you cannot walk through bosses
      const dx = p.x - m.x, dy = p.y - m.y, min = m.r * 0.78 + R, d2 = dx * dx + dy * dy; if (d2 < min * min && d2 > 1e-4) { const d = Math.sqrt(d2), k = (min - d) / d; p.x += dx * k; p.y += dy * k; }
    }
  }
  crushStructs(m) {
    if (this.time < (m.nextCrush || 0)) return; m.nextCrush = this.time + 0.5;
    this.main.structs.near(m.x, m.y, m.r + 60, (s) => { if (dist(m.x, m.y, s.x, s.y) < m.r + s.r) this.hurtStruct(s, 140); });
  }
  runStructures(dt) {
    for (const room of this.rooms.values()) {
      if (!room.players.size && room.island) continue;
      for (const s of room.active) {
        const d = s.def;
        if (d.type === 'fire') {
          for (const p of room.players) if (p.alive && dist(p.x, p.y, s.x, s.y) < d.healRange) { p.hp = Math.min(p.maxHp, p.hp + d.heal * dt); p.buffs.campfire = { until: this.time + 1.5 }; }
        } else if (room.island) continue;
        else if (d.type === 'spike') {
          if (this.time < s.next) continue;
          let hit = false;
          for (const p of room.players) if (p.alive && p.own !== s.owner && dist(p.x, p.y, s.x, s.y) < s.r + C.PLAYER.radius + 6) { this.hurtPlayer(p, d.dmg, d.name); hit = true; }
          const owner = this.byOwn(s.owner);
          this.mobGrid.near(s.x, s.y, s.r + 80, (m) => { if (m.hp > 0 && m.air <= 0 && dist(m.x, m.y, s.x, s.y) < s.r + m.r + 4) { this.hurtMob(m, d.dmg * (m.boss ? 0.5 : 1), owner); hit = true; } });
          if (hit) s.next = this.time + 0.7;
        } else if (d.type === 'trap') {
          if (this.time < s.armedAt) continue;
          let tripped = false;
          for (const p of room.players) if (p.alive && p.own !== s.owner && dist(p.x, p.y, s.x, s.y) < s.r + 12) { p.fx.slow = { until: this.time + d.root, mult: 0.03 }; this.hurtPlayer(p, d.dmg, d.name); tripped = true; }
          const owner = this.byOwn(s.owner);
          this.mobGrid.near(s.x, s.y, s.r + 40, (m) => { if (!m.boss && m.hp > 0 && m.air <= 0 && dist(m.x, m.y, s.x, s.y) < s.r + 8) { m.fx.slow = { until: this.time + d.root, mult: 0.03 }; this.hurtMob(m, d.dmg, owner); tripped = true; } });
          if (tripped) { s.armedAt = this.time + d.rearm; this.events.push({ e: 'trap', rm: 'main', x: s.x, y: s.y }); }
        }
      }
    }
  }
  byOwn(own) { for (const p of this.players.values()) if (p.own === own) return p; return null; }

  // ------------------------------------------------------------ mobs
  spawnMob(type, x, y, opts = {}) {
    const def = content.mobs[type]; if (!def) return null;
    [x, y] = this.clampRect(x, y, 60);
    const m = {
      id: nid(), type, def, x, y, angle: Math.random() * 6.28, hp: def.hp, maxHp: def.hp, r: def.radius, fx: {},
      nextAtk: 0, wanderUntil: 0, wa: 0, kvx: 0, kvy: 0, fleeUntil: 0, fleeFrom: null, lastHit: 0, boss: !!def.boss, pat: (def.patterns || []).map(() => this.time + rand(3, 5)),
      phase: 0, shiny: false, dmgMul: 1, dropMul: 1, idle: 0, hist: [], draw: null, air: opts.air || 0, evt: !!opts.evt, pend: null, hasTarget: false,
    };
    const z = this.world.zone(x, y); m.zone = z; m.xpMul = 1 + z * 2.2;
    if (def.wildPal) { m.lv = Math.max(1, Math.min(60, 1 + Math.round(z * 30) + randi(0, 3))); m.maxHp = m.hp = Math.round(def.hp * (1 + m.lv * 0.12)); m.dmgMul = 1; }
    else if (def.boss) { m.maxHp = m.hp = Math.round(def.hp * (1 + z * 0.6)); m.dmgMul = 1 + z * 0.4; }
    else { m.maxHp = m.hp = Math.round(def.hp * (1 + z * 4.2)); m.dmgMul = 1 + z * 2.0; }
    if (def.wildPal && Math.random() < 0.04) { m.shiny = true; m.maxHp = m.hp = Math.round(m.hp * 1.4); }
    else if (!def.boss && !opts.noShiny && !opts.evt && Math.random() < C.SHINY_CHANCE) { m.shiny = true; m.maxHp = m.hp = m.hp * 2; m.dmgMul *= 1.5; m.dropMul = 3; }
    this.mobs.set(m.id, m);
    return m;
  }
  nearestPlayer(x, y, range, ignoreSafe = true) {
    let best = null, bd = range;
    for (const p of this.main.players) {
      if (!p.alive) continue;
      if (ignoreSafe && this.inSafe(p.x, p.y)) continue;
      const d = dist(x, y, p.x, p.y); if (d < bd) { bd = d; best = p; }
    }
    return best;
  }
  killMob(m) {
    this.mobs.delete(m.id);
    this.rollDrops(m.def.drops, m.x, m.y, m.dropMul, m.zone || 0);
    const killer = this.players.get(m.lastHit);
    if (killer) {
      const gain = Math.round((m.def.xp || 5) * (m.xpMul || 1) * (m.shiny ? 3 : 1)); this.giveXp(killer, gain); killer.kills++;
      killer.streak = this.time - (killer.streakT || -99) < 4 ? (killer.streak || 0) + 1 : 1; killer.streakT = this.time;
      if (killer.streak >= 2) { const bonus = Math.max(1, Math.round(gain * 0.12 * Math.min(killer.streak, 6))); this.giveXp(killer, bonus, true); this.send(killer, { t: 'streak', n: killer.streak, xp: bonus }); }
      this.events.push({ e: 'kill', rm: 'main', x: Math.round(m.x), y: Math.round(m.y), xp: gain });
      if (m.def.id && m.def.id.endsWith('slime')) this.questEvent(killer, 'slime');
      killer.best = killer.best || {}; killer.best[m.def.id] = (killer.best[m.def.id] || 0) + 1; this.send(killer, { t: 'bk', id: m.def.id, n: killer.best[m.def.id] });
      easter.onKill(this, killer, m);
      if (m.shiny) this.sys(killer, '✨ You slew a shiny ' + m.def.name + '!');
    }
    if (m.evt && this.ev && !m.boss) this.ev.progress++;
    if (m.boss) this.broadcast({ t: 'chat', sys: 1, m: `☠ ${m.def.name} was defeated${killer ? ' by ' + killer.name : ''}!` });
    if (m.def.special) this.onSpecialBossKilled(m, killer);
    this.events.push({ e: 'boom', rm: 'main', x: rd(m.x), y: rd(m.y), r: m.r });
  }
  hurtMob(m, amount, p, knockAng, knock, crit) {
    if (m.cutUntil > this.time || m.invuln > this.time) return;
    if (p && p._whip) this.tagMob(m, p);
    if (m.hp <= 0 || m.air > 0) return;
    m.hp -= amount; if (p) { m.lastHit = p.id; if (p.ar && p.ar.lifesteal) p.hp = Math.min(p.maxHp, p.hp + amount * p.ar.lifesteal); if (p.vampire) p.hp = Math.min(p.maxHp, p.hp + amount * 0.1); }
    this.events.push({ e: 'dmg', rm: 'main', x: rd(m.x), y: rd(m.y - m.r), v: Math.round(amount), c: crit ? 1 : 0 });
    if (knock) { const k = m.boss ? knock * 0.08 : knock; m.kvx += Math.cos(knockAng) * k; m.kvy += Math.sin(knockAng) * k; }
    if (m.def.behavior === 'passive' && p) { m.fleeUntil = this.time + 3; m.fleeFrom = p; }
    if (m.hp <= 0) this.killMob(m);
  }
  defense(p) { return (p.buffs.ironskin ? 8 : 0) + (p.ar ? p.ar.def : 0); }
  hurtPlayer(p, amount, srcName, fx, attacker) {
    if (!p.alive || this.time < p.invuln || p.room.island || this.inSafe(p.x, p.y)) return;
    amount = Math.max(1, amount * 60 / (60 + this.defense(p) * 1.3) * (this.palHas(p, 'tough') ? 0.92 : 1));
    if (attacker && p.ar && p.ar.thorns && attacker.hp > 0) this.hurtMob(attacker, amount * p.ar.thorns, p, Math.atan2(attacker.y - p.y, attacker.x - p.x), 120);
    p.hp -= amount; p.lastHurt = this.time;
    if (attacker && typeof attacker.x === 'number') this.knockPlayer(p, attacker, amount);
    this.events.push({ e: 'dmg', rm: 'main', x: rd(p.x), y: rd(p.y - 30), v: Math.round(amount), me: p.id });
    if (fx) this.applyFx(p, fx);
    if (p.hp <= 0) this.killPlayer(p, srcName);
  }
  killPlayer(p, by) {
    p.deathDim = p.room.island ? null : this.world.gen.dimAt(p.x, p.y); p.alive = false; p.hp = 0; p.respawnAt = this.time + C.RESPAWN_TIME; p.atk = false; p.mount = null; this.cancelTp(p);
    this.send(p, { t: 'dead', by: by || 'the world', in: C.RESPAWN_TIME });
    this.broadcast({ t: 'chat', sys: 1, m: `${p.name} was slain by ${by || 'the world'}.` });
    this.events.push({ e: 'boom', rm: 'main', x: rd(p.x), y: rd(p.y), r: 30 });
  }
  applyFx(e, fx) {
    for (const [k, v] of Object.entries(fx)) {
      if (k === 'lifesteal') continue;
      if (k === 'burn' && e.ar && e.ar.fireRes) continue;
      const mult = e.boss ? 0.5 : 1;
      if (k === 'burn' || k === 'poison') e.fx[k] = { until: this.time + v.dur, dps: v.dps || 0 };
      else if (k === 'slow') e.fx.slow = { until: this.time + v.dur * mult, mult: v.mult };
    }
  }
  tickFx(e, dt, isPlayer, srcPlayerId) {
    for (const k of Object.keys(e.fx)) {
      const f = e.fx[k];
      if (this.time > f.until) { delete e.fx[k]; continue; }
      if ((k === 'burn' || k === 'poison') && f.dps) {
        const amt = f.dps * dt;
        if (isPlayer) { if (!this.inSafe(e.x, e.y) && !e.room.island) { e.hp -= amt; if (e.hp <= 0 && e.alive) this.killPlayer(e, k === 'burn' ? 'burning' : 'poison'); } }
        else { e.hp -= amt; if (srcPlayerId) e.lastHit = srcPlayerId; if (e.hp <= 0) this.killMob(e); }
      }
    }
  }
  slowMult(e) { return e.fx.slow ? e.fx.slow.mult : 1; }
  fxFlags(e) { return (e.fx.burn ? 1 : 0) | (e.fx.poison ? 2 : 0) | (e.fx.slow ? 4 : 0); }

  // ------------------------------------------------------------ combat
  // Lag compensation: a player sees mobs ~(rtt/2 + interpolation delay) in the past, so melee tests use where the mob WAS on their screen.
  rewindFor(p) { return clamp((p.rtt || 0) / 2000 + 0.08, 0.05, 0.3); }
  posAt(m, rew) {
    const h = m.hist, tt = this.time - rew; if (!h.length || tt >= h[h.length - 1][0]) return { x: m.x, y: m.y };
    if (tt <= h[0][0]) return { x: h[0][1], y: h[0][2] };
    for (let i = h.length - 1; i > 0; i--) if (h[i - 1][0] <= tt) { const a = h[i - 1], b = h[i], f = (tt - a[0]) / Math.max(1e-6, b[0] - a[0]); return { x: a[1] + (b[1] - a[1]) * f, y: a[2] + (b[2] - a[2]) * f }; }
    return { x: m.x, y: m.y };
  }
  weaponStats(p) {
    const s = p.inv[p.sel], def = s && content.items[s.id], w = def && def.weapon ? def.weapon : content.HAND;
    const m = s && s.mod ? content.modById[s.mod] : null;
    let mul = 1 + (p.level - 1) * 0.04; if (p.buffs.wrath) mul *= 1.2; if (p.buffs.well_fed) mul *= 1.05; if (p.ar) mul *= 1 + p.ar.dmg / 100;
    const wcl = this.wclass(def, w); if (p.ar) mul *= 1 + (p.ar[wcl] || 0) / 100;
    const archId = def && def.arch;
    const spdKey = wcl === 'melee' ? 'meleeSpd' : wcl === 'ranged' ? 'rangedSpd' : 'magicSpd', spd = 1 + ((p.ar && p.ar[spdKey]) || 0) / 100;
    return { w, cls: wcl, arch: archId, spd, dmg: w.dmg * (1 + (m ? m.dmg / 100 : 0)) * mul, crit: (w.crit || 0) + (m ? m.crit : 0) + (p.ar ? p.ar.crit : 0), kb: (1 + (m ? m.kb / 100 : 0)) * (wcl === 'melee' ? 1 + ((p.ar && p.ar.knock) || 0) / 100 : 1) };
  }
  attack(p) { const st0 = this.weaponStats(p); p._whip = st0.arch === 'whip'; try { this.attack2(p); } finally { p._whip = false; } }
  tagMob(m, p) { const fresh = !(m.tag && m.tag.until > this.time); m.tag = { by: p.id, until: this.time + 6 }; if (fresh) this.events.push({ e: 'tag', rm: 'main', x: Math.round(m.x), y: Math.round(m.y - m.r) }); }
  attack2(p) {
    if (!p.alive || p.room.island) return;
    const st = this.weaponStats(p), w = st.w;
    p.nextAtk = this.time + w.cooldown / st.spd;   // armor of the matching class shortens the swing / shot cooldown
    const a = p.angle;
    this.events.push({ e: 'swing', rm: 'main', id: p.id, a: Math.round(a * 100) / 100, r: w.melee ? w.melee.range : 0, arc: w.melee ? w.melee.arc : 0, x: rd(p.x), y: rd(p.y) });
    if (w.melee) this.meleeHit(p, w, st, a);
    if (w.projectile) {
      const ar0 = p.ar || {}, extra = (st.cls === 'ranged' || st.cls === 'magic') && ar0.multishot && Math.random() * 100 < ar0.multishot ? 1 : 0;   // Ranger armor: chance for an extra projectile
      const pr0 = w.projectile, pr = ar0.projSpeed ? { ...pr0, speed: pr0.speed * (1 + ar0.projSpeed / 100) } : pr0, n = (pr0.count || 1) + extra, spreadN = Math.max(pr0.spread || 0, extra ? 0.16 : 0);
      for (let i = 0; i < n; i++) {
        const off = n > 1 ? (i / (n - 1) - 0.5) * spreadN : (Math.random() - 0.5) * pr.spread, crit = Math.random() * 100 < st.crit;
        const ld = Math.min(0.12, (p.rtt || 0) / 2000), sx0 = p.x + (p._vx || 0) * ld, sy0 = p.y + (p._vy || 0) * ld;
        this.shoot('p', p.id, sx0 + Math.cos(a) * 30, sy0 + Math.sin(a) * 30, a + off, pr.colors ? { ...pr, color: pr.colors[i % pr.colors.length] } : pr, st.dmg * (crit ? 2 : 1), w.fx, p.name, crit);
      }
    }
  }
  wclass(def, w) { if (!w) return 'melee'; if (w.melee) return 'melee'; if (w.projectile) return ['staff', 'wand', 'tome'].includes(def && def.arch) ? 'magic' : 'ranged'; return 'melee'; }
  meleeHit(p, w, st, a) {
    const m = w.melee, half = (m.arc * Math.PI / 180) / 2, knock = m.knock * st.kb;
    const inArc = (tx, ty, tr) => {
      const d = dist(p.x, p.y, tx, ty); if (d - tr > m.range) return false;
      if (d < tr + 10) return true;
      return angDiff(Math.atan2(ty - p.y, tx - p.x), a) <= half + Math.atan2(tr, d);
    };
    // swords & co. knock hostile projectiles out of the air
    const kept = [];
    for (const pj of this.projectiles) {
      if (pj.owner === 'm' && !pj.heavy && inArc(pj.x, pj.y, pj.r)) { this.events.push({ e: 'parry', rm: 'main', x: rd(pj.x), y: rd(pj.y), c: pj.color }); continue; }
      kept.push(pj);
    }
    this.projectiles = kept;
    const roll = () => { const c = Math.random() * 100 < st.crit; return [st.dmg * (c ? 2 : 1), c]; };
    const rew = this.rewindFor(p);
    for (const mob of this.mobs.values()) {
      if (mob.air > 0) continue; const q = this.posAt(mob, rew);
      if (!inArc(q.x, q.y, mob.r)) continue;
      const [dd, c] = roll(); this.hurtMob(mob, dd, p, a, knock, c);
      if (w.fx) { this.applyFx(mob, w.fx); mob.lastHit = p.id; if (w.fx.lifesteal) p.hp = Math.min(p.maxHp, p.hp + dd * w.fx.lifesteal); }
    }
    if (C.PVP) for (const o of this.main.players) {
      if (o === p || !o.alive || this.inSafe(o.x, o.y) || this.inSafe(p.x, p.y)) continue;
      if (inArc(o.x, o.y, C.PLAYER.radius)) {
        const [dd] = roll(); this.hurtPlayer(o, dd, p.name, w.fx);
        if (!o.alive) { p.kills++; this.giveXp(p, 20 + o.level * 10); }
        if (w.fx && w.fx.lifesteal) p.hp = Math.min(p.maxHp, p.hp + dd * w.fx.lifesteal);
      }
    }
    this.world.near(p.x, p.y, m.range + 60, (r) => { if (r.alive && inArc(r.x, r.y, r.r)) this.gather(p, w, st, r); });
  }
  gather(p, w, st, r) {
    const def = content.nodes[r.type];
    const need = def.kind === 'tree' ? 'axe' : (def.kind === 'rock' || def.kind === 'ore') ? 'pickaxe' : null;
    if (need && w.tool !== need) {   // auto-equip the right tool from the hotbar: no more "wrong tool" frustration
      const alt = p.inv.findIndex((s, k) => k < 9 && s && content.items[s.id] && content.items[s.id].weapon && content.items[s.id].weapon.tool === need);
      if (alt >= 0) { p.sel = alt; this.sendInv(p); w = content.items[p.inv[alt].id].weapon; st = this.weaponStats(p); this.send(p, { t: 'toolswap', i: alt }); }
      else { if (this.time - (p.toolMsg || 0) > 2.5) { p.toolMsg = this.time; this.sys(p, need === 'axe' ? 'You need an AXE to chop trees.' : 'You need a PICKAXE to mine that.'); } return; }
    }
    const power = need ? Math.max(1, st.dmg * 1.6) : 8;
    r.hp -= power;
    this.events.push({ e: 'hit', rm: 'main', id: r.id, hp: Math.max(0, Math.round(r.hp)), max: r.maxHp, x: rd(r.x), y: rd(r.y) });
    if (w.toolTier >= def.tierReq) {
      for (const d of def.drops) {
        if (Math.random() > (d.chance === undefined ? 1 : d.chance)) continue;
        const left = this.addItem(p, d.item, randi(d.min, d.max)); if (left > 0) this.spawnDrop(d.item, left, p.x, p.y);
      }
    } else if (Math.random() < 0.15) this.sys(p, `Your tool is too weak for ${def.name} (needs tier ${def.tierReq}).`);
    if (r.hp <= 0) this.breakNode(p, r, def, w.toolTier);
  }
  shoot(owner, ownerId, x, y, ang, pr, dmg, fx, srcName, crit) {
    this.projectiles.push({
      id: nid(), owner, ownerId, x, y, px: x, py: y, vx: Math.cos(ang) * pr.speed, vy: Math.sin(ang) * pr.speed, r: pr.radius, kind: pr.kind || 'orb',
      dmg, hp: Math.max(1, dmg), life: pr.beh === 'boomerang' ? 9 : pr.life, color: pr.color || '#fff', pierce: pr.beh === 'boomerang' ? 99 : (pr.pierce || 0), explode: pr.explode || 0, heavy: !!pr.heavy,
      fx: fx || pr.fx || null, hit: new Set(), src: srcName || '', crit: !!crit,
      sphere: pr.sphere || 0, beh: pr.beh || null, turn: pr.turn || 3, amp: pr.amp || 24, freq: pr.freq || 6, spd: pr.speed, life0: pr.life, age: 0, back: false, sx: x, sy: y, dx: Math.cos(ang), dy: Math.sin(ang),
    });
  }
  homingTarget(pj) {
    // a homing shot LOCKS one target when it starts to home (no more swerving to whatever is nearest this tick) and only picks targets in front of it
    const ok = (e) => e && (pj.owner === 'p' ? this.mobs.has(e.id) && e.hp > 0 && !(e.air > 0) : e.alive) && dist(pj.x, pj.y, e.x, e.y) < 760;
    if (ok(pj.tgt)) return pj.tgt;
    pj.tgt = null; const head = Math.atan2(pj.vy, pj.vx); let best = null, bd = 520;
    const cone = (e) => Math.abs(angDiff(Math.atan2(e.y - pj.y, e.x - pj.x), head)) < 1.45;
    if (pj.owner === 'p') { for (const m of this.mobs.values()) { if (m.air > 0 || m.hp <= 0 || m.def.wildPal || !cone(m)) continue; const d = dist(pj.x, pj.y, m.x, m.y); if (d < bd) { bd = d; best = m; } } }
    else for (const o of this.main.players) { if (!o.alive || !cone(o)) continue; const d = dist(pj.x, pj.y, o.x, o.y); if (d < bd) { bd = d; best = o; } }
    pj.tgt = best; return best;
  }
  steerProjectile(pj, dt) {
    pj.age += dt;
    if (pj.beh === 'wave') { const off = Math.sin(pj.age * pj.freq) * pj.amp, d = pj.spd * pj.age; pj.x = pj.sx + pj.dx * d - pj.dy * off; pj.y = pj.sy + pj.dy * d + pj.dx * off; return; }
    if (pj.beh === 'homing') {
      const t = this.homingTarget(pj);
      if (t) { const ca = Math.atan2(pj.vy, pj.vx); let d = Math.atan2(t.y - pj.y, t.x - pj.x) - ca; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; const na = ca + clamp(d, -pj.turn * dt, pj.turn * dt); pj.vx = Math.cos(na) * pj.spd; pj.vy = Math.sin(na) * pj.spd; }
    } else if (pj.beh === 'boomerang') {
      if (!pj.back && pj.age > pj.life0 * 0.5) { pj.back = true; pj.hit.clear(); }
      if (pj.back) {
        const o = this.players.get(pj.ownerId);
        if (!o || !o.alive || dist(pj.x, pj.y, o.x, o.y) < 30 || pj.age > pj.life0 * 3) { pj.life = 0; pj.explode = 0; return; }
        const a = Math.atan2(o.y - pj.y, o.x - pj.x); pj.vx = Math.cos(a) * pj.spd * 1.15; pj.vy = Math.sin(a) * pj.spd * 1.15;
      }
    }
    pj.x += pj.vx * dt; pj.y += pj.vy * dt;
  }
  explode(pj, x, y) {
    const R = pj.explode; this.events.push({ e: 'boom', rm: 'main', x: rd(x), y: rd(y), r: R });
    const owner = pj.owner === 'p' ? this.players.get(pj.ownerId) : null;
    if (pj.owner === 'p') {
      for (const m of this.mobs.values()) if (m.air <= 0 && dist(m.x, m.y, x, y) < R + m.r) this.hurtMob(m, pj.dmg * 0.8, owner, Math.atan2(m.y - y, m.x - x), 200);
      if (C.PVP) for (const o of this.main.players) if (o.id !== pj.ownerId && o.alive && dist(o.x, o.y, x, y) < R + 20) this.hurtPlayer(o, pj.dmg * 0.6, pj.src);
    } else for (const o of this.main.players) if (o.alive && dist(o.x, o.y, x, y) < R + 20) this.hurtPlayer(o, pj.dmg * 0.8, pj.src, pj.fx);
  }
  updateProjectiles(dt) {
    // projectile vs projectile: magic / arrows can shoot down enemy projectiles
    const hostile = [], friendly = [];
    for (const pj of this.projectiles) (pj.owner === 'm' ? hostile : friendly).push(pj);
    if (PROJ_PARRY && hostile.length && friendly.length) for (const f of friendly) for (const h of hostile) {
      if (f.hp <= 0 || h.hp <= 0) continue;
      if (dist(f.x, f.y, h.x, h.y) < f.r + h.r) {
        const fd = f.hp, hd = h.hp; f.hp -= hd; h.hp -= fd;
        if (f.heavy) f.hp = Math.max(f.hp, 1);
        if (h.heavy) h.hp = Math.max(h.hp, 1);
        this.events.push({ e: 'parry', rm: 'main', x: rd((f.x + h.x) / 2), y: rd((f.y + h.y) / 2), c: h.hp <= 0 ? h.color : f.color });
      }
    }
    const out = [];
    for (const pj of this.projectiles) {
      if (pj.hp <= 0) continue;
      pj.px = pj.x; pj.py = pj.y;
      this.steerProjectile(pj, dt); if (pj.beh !== 'boomerang') pj.life -= dt;
      let dead = pj.life <= 0 || !this.inBounds(pj.x, pj.y);
      if (!dead) {
        if (pj.owner === 'p') {
          const owner = this.players.get(pj.ownerId);
          for (const m of this.mobs.values()) {
            if (m.air > 0 || pj.hit.has(m.id) || segDist(pj.px, pj.py, pj.x, pj.y, m.x, m.y) > m.r + pj.r + 4) continue;
            pj.hit.add(m.id);
            if (pj.sphere) { this.tameAttempt(owner, m, pj.sphere); dead = true; break; }
            if (!pj.explode) {
              this.hurtMob(m, pj.dmg, owner, Math.atan2(pj.vy, pj.vx), 80, pj.crit); this.events.push({ e: 'imp', rm: 'main', x: rd(pj.x), y: rd(pj.y), k: pj.kind, c: pj.color });
              if (pj.fx) { this.applyFx(m, pj.fx); if (owner && pj.fx.lifesteal) owner.hp = Math.min(owner.maxHp, owner.hp + pj.dmg * pj.fx.lifesteal); }
            }
            if (pj.pierce-- <= 0) { dead = true; break; }
          }
          if (!dead && C.PVP) for (const o of this.main.players) {
            if (o.id === pj.ownerId || !o.alive || pj.hit.has(o.id) || this.inSafe(o.x, o.y) || dist(pj.x, pj.y, o.x, o.y) > C.PLAYER.radius + pj.r) continue;
            pj.hit.add(o.id);
            if (!pj.explode) { this.events.push({ e: 'imp', rm: 'main', x: rd(pj.x), y: rd(pj.y), k: pj.kind, c: pj.color }); this.hurtPlayer(o, pj.dmg, pj.src, pj.fx); if (!o.alive && owner) { owner.kills++; this.giveXp(owner, 20 + o.level * 10); } }
            if (pj.pierce-- <= 0) { dead = true; break; }
          }
        } else {
          for (const o of this.main.players) {
            if (!o.alive || segDist(pj.px, pj.py, pj.x, pj.y, o.x, o.y) > C.PLAYER.radius * 0.62 + pj.r * 0.7) continue;   // forgiving: only a clear hit counts
            if (!pj.explode) { this.events.push({ e: 'imp', rm: 'main', x: rd(pj.x), y: rd(pj.y), k: pj.kind, c: pj.color }); this.hurtPlayer(o, pj.dmg, pj.src, pj.fx, { x: pj.x - pj.vx * 0.04, y: pj.y - pj.vy * 0.04, hp: 0, kbp: 0.55 }); }
            dead = true; break;
          }
        }
      }
      if (dead) { if (pj.explode) this.explode(pj, pj.x, pj.y); } else out.push(pj);
    }
    this.projectiles = out;
  }

  // ------------------------------------------------------------ mob AI
  updateMob(m, dt) {
    const d = m.def, t = this.time;
    if (m.air > 0) { m.air -= dt; if (m.air <= 0) this.events.push({ e: 'land', rm: 'main', x: rd(m.x), y: rd(m.y), r: m.r }); return; }
    this.tickFx(m, dt, false, m.lastHit); if (!this.mobs.has(m.id)) return;
    const slow = this.slowMult(m);
    if (m.kvx || m.kvy) { m.x += m.kvx * dt; m.y += m.kvy * dt; const k = Math.max(0, 1 - dt * 7); m.kvx *= k; m.kvy *= k; if (Math.abs(m.kvx) + Math.abs(m.kvy) < 5) m.kvx = m.kvy = 0; }
    if (m.boss) this.updateBoss(m, dt, slow);
    else {
      let target = null;
      if (d.behavior !== 'passive') target = this.nearestPlayer(m.x, m.y, d.aggro || 400);
      m.hasTarget = !!target;
      if (target) {
        const ang = Math.atan2(target.y - m.y, target.x - m.x), dd = dist(m.x, m.y, target.x, target.y);
        if (m.chargeUntil > t) {                      // lunge / leap / dive: just happens, no warning
          const sp = d.speed * slow * m.chargeMul; m.angle = m.chargeAng; m.x += Math.cos(m.chargeAng) * sp * dt; m.y += Math.sin(m.chargeAng) * sp * dt;
          if (dd < m.r * 0.9 + C.PLAYER.radius + 6 && t >= m.nextAtk) { m.nextAtk = t + 0.8; this.hurtPlayer(target, (d.dmg || 24) * m.dmgMul * 1.25, d.name, d.fx, m); }
        } else {
          m.angle = ang;
          if (d.behavior === 'ranged') {
            const R = d.ranged, spd = d.speed * slow;
            if (dd < R.keep - 60) { m.x -= Math.cos(ang) * spd * dt; m.y -= Math.sin(ang) * spd * dt; }
            else if (dd > R.keep + 40) { m.x += Math.cos(ang) * spd * dt; m.y += Math.sin(ang) * spd * dt; }
            if (dd < R.range && t >= m.nextAtk) {
              m.nextAtk = t + R.cd; const n = R.count || 1;
              for (let i = 0; i < n; i++) { const off = n > 1 ? (i / (n - 1) - 0.5) * (R.spread || 0.3) : (Math.random() - 0.5) * 0.08; this.shoot('m', m.id, m.x + Math.cos(ang) * m.r * 0.6, m.y + Math.sin(ang) * m.r * 0.6, ang + off, R.proj, R.proj.dmg * m.dmgMul, R.proj.fx, d.name); }
            }
          } else {
            const spd = d.speed * slow;
            if (dd > m.r + C.PLAYER.radius) { m.x += Math.cos(ang) * spd * dt; m.y += Math.sin(ang) * spd * dt; }
            if (dd < m.r * 0.9 + C.PLAYER.radius + 3 && t >= m.nextAtk) { m.nextAtk = t + 0.9; this.hurtPlayer(target, d.dmg * m.dmgMul, d.name, d.fx, m); }
          }
          this.runAbilities(m, target, dd, ang, t);
        }
      } else if (m.fleeUntil > t && m.fleeFrom) {
        const ang = Math.atan2(m.y - m.fleeFrom.y, m.x - m.fleeFrom.x); m.angle = ang;
        m.x += Math.cos(ang) * d.speed * 1.6 * dt; m.y += Math.sin(ang) * d.speed * 1.6 * dt;
      } else {
        if (t > m.wanderUntil) { m.wanderUntil = t + rand(1.5, 4); m.wa = Math.random() < 0.35 ? -1 : Math.random() * 6.28; }
        if (m.wa >= 0) { m.angle = m.wa; m.x += Math.cos(m.wa) * d.speed * 0.35 * dt; m.y += Math.sin(m.wa) * d.speed * 0.35 * dt; }
      }
    }
    this.world.collide(m, m.r * 0.6);
    if (m.boss) this.crushStructs(m);
    else { const hs = this.collideStructs(m, m.r * 0.6, this.main); if (hs && m.hasTarget && t >= (m.nextStruct || 0)) { m.nextStruct = t + 1; this.hurtStruct(hs, (d.dmg || 8) * m.dmgMul * 1.2); } }
  }
  updateBoss(m, dt, slow) {
    const d = m.def, t = this.time;
    const target = this.nearestPlayer(m.x, m.y, 1800);
    if (m.cutUntil > t) { if (target) m.angle = Math.atan2(target.y - m.y, target.x - m.x); return; }
    [m.x, m.y] = this.clampRect(m.x, m.y, m.r * 0.5, m);
    const frac = m.hp / m.maxHp; let ph = 0; for (const th of d.phases || []) if (frac <= th) ph++;
    if (ph > m.phase) { m.phase = ph; this.broadcast({ t: 'chat', sys: 1, m: `⚠ ${d.name} enters phase ${ph + 1}!` }); this.bossPhaseLine(m, ph); }
    if (!target) { m.idle += dt; m.pend = null; if (m.idle > 90) this.mobs.delete(m.id); m.hp = Math.min(m.maxHp, m.hp + m.maxHp * 0.02 * dt); return; }
    m.idle = 0;
    const ang = Math.atan2(target.y - m.y, target.x - m.x), dd = dist(m.x, m.y, target.x, target.y);
    if (!m.pend) m.angle = ang;
    // telegraphed attack: boss stands still, the warning plays, then it strikes in the LOCKED direction
    if (m.pend && t >= m.pend.at) { const pd = m.pend; m.pend = null; this.runPattern(m, pd.pat, target, pd.ang, true); }
    const spdMul = (1 + 0.2 * m.phase) * slow, enr = 1 + 0.18 * m.phase;
    if (!m.pend) {
      if (m.chargeUntil > t) { m.x += Math.cos(m.chargeAng) * d.speed * m.chargeMul * dt; m.y += Math.sin(m.chargeAng) * d.speed * m.chargeMul * dt; }
      else if (dd > m.r + 40) { m.x += Math.cos(ang) * d.speed * spdMul * dt; m.y += Math.sin(ang) * d.speed * spdMul * dt; }
    }
    for (const p of this.main.players) if (p.alive && dist(m.x, m.y, p.x, p.y) < m.r * 0.85 + C.PLAYER.radius + 4 && t >= m.nextAtk) { m.nextAtk = t + 0.9; this.hurtPlayer(p, d.dmg * m.dmgMul * enr, d.name, null, m); }
    if (!m.pend && !(m.chargeUntil > t)) (d.patterns || []).forEach((pat, i) => {
      if (m.pend || t < m.pat[i] || (pat.phase || 0) > m.phase) return;
      m.pat[i] = t + pat.cd * Math.max(0.45, 1 - 0.2 * m.phase) * rand(0.95, 1.15);
      if (pat.tele) { m.pend = { at: t + pat.tele, pat, ang }; this.telegraph(m, pat, ang, target); }
      else this.runPattern(m, pat, target, ang, false);
    });
    if (m.spiral && t < m.spiral.until && t >= m.spiral.next) {
      const sp = m.spiral.pat; m.spiral.next = t + 0.1; m.spiral.a += 0.45;
      for (let i = 0; i < (sp.count || 2); i++) this.shoot('m', m.id, m.x, m.y, m.spiral.a + (i * Math.PI * 2) / (sp.count || 2), sp, sp.dmg * m.dmgMul * (1 + 0.15 * m.phase), sp.fx, d.name);
    }
    if (m.slam && t >= m.slam.at) {
      const s = m.slam; m.slam = null;
      this.events.push({ e: 'boom', rm: 'main', x: rd(s.x), y: rd(s.y), r: s.r });
      for (const p of this.main.players) if (p.alive && dist(p.x, p.y, s.x, s.y) < s.r) this.hurtPlayer(p, s.dmg * m.dmgMul, d.name, null, { x: s.x, y: s.y, hp: 0, kbp: 1.3 });
    }
    if (m.rain && m.rain.length) for (let i = m.rain.length - 1; i >= 0; i--) {   // "rain" = many delayed strike circles (blood rain, lightning, coal ...)
      const s = m.rain[i]; if (t < s.at) continue; m.rain.splice(i, 1);
      this.events.push({ e: 'boom', rm: 'main', x: rd(s.x), y: rd(s.y), r: s.r });
      for (const p of this.main.players) if (p.alive && dist(p.x, p.y, s.x, s.y) < s.r) this.hurtPlayer(p, s.dmg * m.dmgMul * (1 + 0.15 * m.phase), d.name, s.fx);
    }
    if (m.pullAt && t >= m.pullAt.at) {   // whirlpool: drags everybody toward the centre, then hits
      const pa = m.pullAt; m.pullAt = null;
      for (const p of this.main.players) if (p.alive && dist(p.x, p.y, pa.x, pa.y) < pa.r * 3) { p.x += (pa.x - p.x) * 0.6; p.y += (pa.y - p.y) * 0.6; p.fx.slow = { until: t + 1.2, mult: 0.5 }; }
    }
  }
  telegraph(m, pat, ang, target) {
    const ev = { e: 'tele', rm: 'main', x: rd(m.x), y: rd(m.y), d: pat.tele, id: m.id, r: m.r };
    if (pat.type === 'charge') this.events.push({ ...ev, k: 'charge', a: Math.round(ang * 100) / 100, len: rd(m.def.speed * pat.speed * pat.dur + m.r), w: rd(m.r * 1.5) });
    else if (pat.type === 'aim') this.events.push({ ...ev, k: 'aim', a: Math.round(ang * 100) / 100, spread: pat.spread || 0, n: pat.count || 1 });
    else this.events.push({ ...ev, k: 'pulse', col: pat.color || '#ff6a3a' });
  }
  runPattern(m, pat, target, ang, wasTele) {
    const d = m.def;
    switch (pat.type) {
      case 'sig': this.sigStart(m, pat, target, ang); break;
      case 'charge': m.chargeUntil = this.time + pat.dur; m.chargeAng = ang; m.chargeMul = pat.speed; break;
      case 'aim': { const n = pat.count || 1; for (let i = 0; i < n; i++) { const off = n > 1 ? (i / (n - 1) - 0.5) * pat.spread : 0; this.shoot('m', m.id, m.x, m.y, ang + off, pat, pat.dmg * m.dmgMul * (1 + 0.15 * m.phase), pat.fx, d.name); } break; }
      case 'burst': { const n = pat.count || 12, base = Math.random() * 6.28; for (let i = 0; i < n; i++) this.shoot('m', m.id, m.x, m.y, base + (i / n) * Math.PI * 2, pat, pat.dmg * m.dmgMul * (1 + 0.15 * m.phase), pat.fx, d.name); break; }
      case 'spiral': m.spiral = { until: this.time + pat.dur, next: this.time, a: Math.random() * 6.28, pat }; break;
      case 'summon': {
        let minions = 0; for (const o of this.mobs.values()) if (!o.boss && o.minionOf === m.id) minions++;
        if (minions > 8) break;
        for (let i = 0; i < pat.n; i++) { const s = this.spawnMob(pat.mob, m.x + rand(-160, 160), m.y + rand(-160, 160), { noShiny: true }); if (s) s.minionOf = m.id; }
        break;
      }
      case 'blink': { const th = Math.random() * 6.28; const [nx, ny] = this.clampRect(target.x + Math.cos(th) * (pat.dist || 220), target.y + Math.sin(th) * (pat.dist || 220), m.r, target); this.events.push({ e: 'blink', rm: 'main', x: rd(m.x), y: rd(m.y), x2: rd(nx), y2: rd(ny), c: d.color }); m.x = nx; m.y = ny; if (pat.strike) { m.slam = { at: this.time + 0.4, x: nx, y: ny, r: m.r + 120, dmg: pat.dmg }; this.events.push({ e: 'ring', rm: 'main', x: rd(nx), y: rd(ny), r: m.r + 120, d: 0.4 }); } break; }
      case 'rain': {
        m.rain = m.rain || []; const near = [...this.main.players].filter((q) => q.alive && dist(q.x, q.y, m.x, m.y) < 1100); if (!near.length) break;
        for (let i = 0; i < (pat.n || 6); i++) { const q = near[i % near.length], x = q.x + rand(-260, 260), y = q.y + rand(-260, 260), at = this.time + (pat.delay || 1) + i * 0.1; m.rain.push({ at, x, y, r: pat.radius, dmg: pat.dmg, fx: pat.fx }); this.events.push({ e: 'ring', rm: 'main', x: rd(x), y: rd(y), r: pat.radius, d: (pat.delay || 1) + i * 0.1 }); }
        break;
      }
      case 'lob': this.mobLob(m, pat, target); break;
      case 'pull': m.pullAt = { at: this.time + (pat.delay || 1), x: m.x, y: m.y, r: pat.radius }; this.events.push({ e: 'ring', rm: 'main', x: rd(m.x), y: rd(m.y), r: pat.radius * 3, d: pat.delay || 1 }); m.slam = { at: this.time + (pat.delay || 1) + 0.15, x: m.x, y: m.y, r: pat.radius, dmg: pat.dmg }; break;
      case 'slam': m.slam = { at: this.time + (pat.delay || 1), x: target.x, y: target.y, r: pat.radius, dmg: pat.dmg }; this.events.push({ e: 'ring', rm: 'main', x: rd(target.x), y: rd(target.y), r: pat.radius, d: pat.delay || 1 }); break;
    }
  }

  runAbilities(m, target, dd, ang, t) {
    const ab = m.def.abilities; if (!ab) return;
    if (!m.ab) m.ab = ab.map((a) => t + rand(1.2, 3) + a.cd * 0.25);
    for (let i = 0; i < ab.length; i++) {
      const a = ab[i]; if (t < m.ab[i]) continue;
      if (a.range && dd > a.range) continue; if (a.minRange && dd < a.minRange) continue;
      m.ab[i] = t + a.cd * rand(0.9, 1.25); this.execAbility(m, a, target, ang); break;
    }
  }
  execAbility(m, a, target, ang) {
    const d = m.def, t = this.time;
    switch (a.type) {
      case 'shoot': { const n = a.count || 1; for (let i = 0; i < n; i++) { const off = n > 1 ? (i / (n - 1) - 0.5) * (a.spread || 0.3) : 0; this.shoot('m', m.id, m.x, m.y, ang + off, a.proj, a.proj.dmg * m.dmgMul, a.proj.fx, d.name); } break; }
      case 'burst': { const n = a.count || 10, base = Math.random() * 6.28; for (let i = 0; i < n; i++) this.shoot('m', m.id, m.x, m.y, base + (i / n) * Math.PI * 2, a.proj, a.proj.dmg * m.dmgMul, a.proj.fx, d.name); break; }
      case 'summon': { let minions = 0; for (const o of this.mobs.values()) if (o.minionOf === m.id) minions++; if (minions >= 5) break; for (let i = 0; i < (a.n || 2); i++) { const s2 = this.spawnMob(a.mob, m.x + rand(-100, 100), m.y + rand(-100, 100), { noShiny: true }); if (s2) s2.minionOf = m.id; } break; }
      case 'blink': { const th = Math.random() * 6.28; const [nx, ny] = this.clampRect(target.x + Math.cos(th) * a.dist, target.y + Math.sin(th) * a.dist, 80, target); this.events.push({ e: 'blink', rm: 'main', x: rd(m.x), y: rd(m.y), x2: rd(nx), y2: rd(ny), c: d.color }); m.x = nx; m.y = ny; m.hist.length = 0; break; }
      case 'lob': this.mobLob(m, a, target); break;
      case 'dash': case 'leap': m.chargeUntil = t + a.dur; m.chargeAng = ang; m.chargeMul = a.speed; break;
    }
  }

  // ------------------------------------------------------------ armor, mounts, pals
  isFlying(p) { return !!(p.mount && content.mounts[p.mount] && content.mounts[p.mount].flying); }
  recalcArmor(p) {
    const ar = { def: 0, dmg: 0, crit: 0, speed: 0, regen: 0, lifesteal: 0, thorns: 0, fireRes: 0, melee: 0, ranged: 0, magic: 0, summon: 0, meleeSpd: 0, rangedSpd: 0, magicSpd: 0, knock: 0, multishot: 0, projSpeed: 0, palSpd: 0, palMine: 0, set: null, cls: null };
    const pieces = ['helmet', 'chest', 'legs'].map((sl) => (p.equip[sl] ? content.items[p.equip[sl]] : null));
    const clsCount = {};
    for (const it of pieces) if (it) {   // every piece gives 1/3 of its set's stats (mix and match!)
      ar.def += it.defense; clsCount[it.cls] = (clsCount[it.cls] || 0) + 1;
      for (const [k, v] of Object.entries(content.armor.sets[it.set].bonus.stats)) if (k !== 'def' && k !== 'fireRes' && k in ar) ar[k] += v / 3;
    }
    if (pieces.every(Boolean) && pieces[0].set === pieces[1].set && pieces[1].set === pieces[2].set) {   // full set: +50% of the stats, the defense bonus and fire immunity
      const set = content.armor.sets[pieces[0].set]; ar.set = set.name;
      for (const [k, v] of Object.entries(set.bonus.stats)) { if (k === 'def') ar.def += v; else if (k === 'fireRes') ar.fireRes = 1; else if (k in ar) ar[k] += v * 0.5; }
    }
    ar.cls = Object.entries(clsCount).sort((a, b) => b[1] - a[1]).map((e) => e[0])[0] || null;
    for (const k of Object.keys(ar)) if (typeof ar[k] === 'number' && k !== 'fireRes') ar[k] = Math.round(ar[k] * 100) / 100;
    p.ar = ar; this.sendInv(p);
  }
  equipItem(p, i) {
    const sl = p.inv[i], it = sl && content.items[sl.id]; if (!it || it.type !== 'armor') return;
    const old = p.equip[it.slot]; p.equip[it.slot] = sl.id; p.inv[i] = old ? { id: old, count: 1, mod: null } : null; this.recalcArmor(p);
  }
  unequipSlot(p, slot) {
    if (!p.equip[slot]) return; const id = p.equip[slot];
    if (this.addItem(p, id, 1, null) > 0) { this.sys(p, 'Inventory full.'); return; }
    p.equip[slot] = null; this.recalcArmor(p);
  }
  breakNode(p, r, def, toolTier) {
    if (p && p.q) this.questEvent(p, def.kind === 'tree' ? 'chop' : (def.kind === 'rock' || def.kind === 'ore') ? 'mine' : 'x');
    r.alive = false; r.respawnAt = this.time + def.respawn;
    this.resPendingEvents.push({ t: 'rs', id: r.id, alive: 0 });
    if (toolTier >= def.tierReq) for (const d of def.drops) this.spawnDrop(d.item, randi(d.min, d.max) * 2, r.x, r.y, 0.2);
    if (r.hidden) { this.spawnDrop(r.hidden, 1, r.x, r.y, 0.3); this.sys(p, '✨ Something glinted inside the boulder!'); r.hidden = null; }
    this.giveXp(p, Math.round((4 + def.tierReq * 3) * (p.level < 8 ? 1.6 : 1)));
  }
  startEvent(id, x, y) { const e = content.events[id]; if (!e) return false; this.ev = { id, def: e, cx: x, cy: y, until: this.time + e.duration, progress: 0, spawnT: 3 }; { const cd = this.eventCine(id); this.ev.startAt = this.time + cd; this.ev.until += cd; } this.broadcast({ t: 'chat', sys: 1, m: `⚠ ${e.banner}` }); this.broadcast({ t: 'banner', text: e.banner, color: e.color }); return true; }

  // ------------------------------------------------------------ spawning & world events
  runSpawner(dt) {
    this.spawnTimer -= dt; this.despawnTimer -= dt;
    const night = this.isNight();
    if (this.spawnTimer <= 0) {
      this.spawnTimer = 2.5;
      let total = 0; for (const m of this.mobs.values()) if (!m.boss && !m.evt && !m.def.wildPal) total++;
      if (total < C.MOB_CAP) for (const p of this.main.players) {
        if (!p.alive || Math.random() > 0.55) continue;
        let near = 0; for (const m of this.mobs.values()) if (!m.boss && !m.evt && !m.def.wildPal && dist(m.x, m.y, p.x, p.y) < 1400) near++;
        if (near >= C.MOBS_PER_PLAYER + (night ? 2 : 0)) continue;
        const a = Math.random() * 6.28, r = rand(750, 1150), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (!this.inBounds(x, y) || x < this.world.gen.rectAt(x, y).x0 + 60) continue;
        const biome = content.biomes[this.world.biomeAt(x, y)], zn = this.world.zone(x, y);
        const type = pickWeighted(biome.mobs, (k) => { const dm = content.mobs[k]; if ((dm.minZone || 0) > zn) return false; const w = dm.when || 'any'; if (w === 'night' && !night) return false; if (w === 'day' && night) return false; return true; });
        let tp = type;
        if (!tp) continue;
        if (content.mobs[tp].behavior !== 'passive' && this.inSafe(x, y)) continue;
        this.spawnMob(tp, x, y);
      }
    }
    if (this.despawnTimer <= 0) {
      this.despawnTimer = 2;
      for (const m of this.mobs.values()) {
        if (m.boss) continue;
        let close = false; for (const p of this.main.players) if (dist(m.x, m.y, p.x, p.y) < 2200) { close = true; break; }
        if (!close) this.mobs.delete(m.id);
      }
    }
    // very rare natural bosses
    if (this.time >= this.nextBossAt) {
      this.nextBossAt = this.time + C.BOSS_INTERVAL;
      const alive = [...this.main.players].filter((p) => p.alive && !this.inSafe(p.x, p.y));
      let bossCount = 0; for (const m of this.mobs.values()) if (m.boss) bossCount++;
      if (alive.length && bossCount < 1 && Math.random() < 0.5) {
        const p = alive[Math.floor(Math.random() * alive.length)], biome = content.biomes[this.world.biomeAt(p.x, p.y)];
        const pool = [...(biome.bosses || [])]; if (night && Math.random() < 0.5) pool.push('lich_king');
        if (pool.length) {
          const id = pool[Math.floor(Math.random() * pool.length)], a = Math.random() * 6.28;
          if (this.spawnMob(id, p.x + Math.cos(a) * 850, p.y + Math.sin(a) * 850)) this.broadcast({ t: 'chat', sys: 1, m: `⚠ ${content.mobs[id].name} has awakened near ${p.name}!` });
        }
      }
    }
  }
  runEvents(dt) {
    const night = this.isNight();
    if (!this.ev) {
      this.evTimer -= dt; if (this.evTimer > 0) return; this.evTimer = 60;
      const ps = [...this.main.players].filter((p) => p.alive && !this.inSafe(p.x, p.y)); if (!ps.length) return;
      const p = ps[Math.floor(Math.random() * ps.length)], biome = this.world.biomeAt(p.x, p.y);
      for (const [id, e] of Object.entries(content.events)) {
        if (e.when === 'night' && !night) continue; if (e.when === 'day' && night) continue; if (e.season && e.season !== this.season) continue; if (!e.biomes.includes(biome)) continue;
        if (Math.random() < e.chance) {
          this.ev = { id, def: e, cx: p.x, cy: p.y, until: this.time + e.duration, progress: 0, spawnT: 3 }; { const cd = this.eventCine(id); this.ev.startAt = this.time + cd; this.ev.until += cd; }
          this.broadcast({ t: 'chat', sys: 1, m: `⚠ ${e.banner}` });
          this.broadcast({ t: 'banner', text: e.banner, color: e.color });
          return;
        }
      }
      return;
    }
    const ev = this.ev, e = ev.def;
    if (this.time > ev.until) { this.broadcast({ t: 'chat', sys: 1, m: `${e.name} has ended.` }); for (const m of this.mobs.values()) if (m.evt) m.evt = false; this.ev = null; return; }
    if (ev.progress >= ev.goal || ev.progress >= e.goal) {
      const near = this.nearestPlayer(ev.cx, ev.cy, 2600, false) || [...this.main.players][0];
      if (near) { const a = Math.random() * 6.28, b = this.spawnMob(e.boss, near.x + Math.cos(a) * 700, near.y + Math.sin(a) * 700); if (b) { this.bossCine(b); this.broadcast({ t: 'chat', sys: 1, m: `⚠ ${content.mobs[e.boss].name} has been summoned!` }); this.broadcast({ t: 'banner', text: `${content.mobs[e.boss].name} approaches!`, color: e.color }); } }
      for (const m of this.mobs.values()) if (m.evt) m.evt = false;
      this.ev = null; return;
    }
    ev.spawnT -= dt;
    if (ev.spawnT <= 0) {
      ev.spawnT = e.interval;
      let alive = 0; for (const m of this.mobs.values()) if (m.evt) alive++;
      const ps = [...this.main.players].filter((p) => p.alive && dist(p.x, p.y, ev.cx, ev.cy) < 2200 && !this.inSafe(p.x, p.y));
      if (alive < e.maxAlive && ps.length) {
        const p = ps[Math.floor(Math.random() * ps.length)], a = Math.random() * 6.28, r = rand(450, 850);
        const type = pickWeighted(e.spawn); this.spawnMob(type, p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, { evt: true, noShiny: true, air: e.air ? rand(1.6, 3.2) : 0 });
      }
    }
  }

  // ------------------------------------------------------------ main tick
  tick(dt) {
    this.time += dt; this.tickN++;
    this.dayTime = (this.dayTime + dt / C.DAY_LENGTH) % 1;
    this.tickDims(dt); this.tickSeasons(dt); this.tickMarket(dt); this.tickWildPals(dt); this.tickAttacks(dt); this.tickTownNpcs(dt); this.tickQuests(dt); this.tickSigs(dt);
    const P = C.PLAYER, cfg = this.mvCfg();
    for (const p of this.players.values()) {
      if (!p.alive) { if (this.time >= p.respawnAt) { this.spawnPlayer(p); this.send(p, { t: 'spawn' }); } continue; }
      this.tickFx(p, dt, true); if (!p.alive) continue;
      for (const id of Object.keys(p.buffs)) if (this.time > p.buffs[id].until) delete p.buffs[id];
      let mult = this.slowMult(p); if (p.buffs.swiftness) mult *= 1.35; if (p.buffs.sugar_rush) mult *= 1.25; if (p.vampire) mult *= 1.1; if (p.ar) mult *= 1 + p.ar.speed; const mt = p.mount && content.mounts[p.mount]; if (mt) mult *= mt.speed; p.spd = mult; if (p._lx !== undefined) { p._vx = (p.x - p._lx) / dt; p._vy = (p.y - p._ly) / dt; } p._lx = p.x; p._ly = p.y;
      if (p.kb && this.time < p.kb.until) { p.x += p.kb.vx * dt; p.y += p.kb.vy * dt; this.collidePlayer(p); }
      const flying = this.isFlying(p), floating = flying || this.isFloating(p); this.tickVampire(p, dt, this.isNight()); if (p.gills) p.buffs.gills = { until: this.time + 9999 };
      p.budget = Math.min(0.3, p.budget + dt);
      while (p.queue.length) {
        const inp = p.queue[0], idt = Math.min(inp.dt, 0.05);
        if (p.budget < idt - 1e-6) break;
        p.queue.shift(); p.budget -= idt;
        if (!p.entering) Movement.step(p, inp.k, inp.d, inp.a, idt, cfg, mult * (p.room.island ? 1 : Movement.waterMult(this.world.gen, p.x, p.y, floating)), () => this.collidePlayer(p));
        p.seq = inp.s; p.angle = inp.a;
      }
      if (p.queue.length > 40) p.queue.splice(0, p.queue.length - 10);
      if ((p.atk || p.atkLatch) && this.time >= p.nextAtk) { const sl = p.inv[p.sel]; if (sl && content.items[sl.id] && content.items[sl.id].sphere) { if (!p.room.island) this.throwSphere(p, content.items[sl.id]); else p.nextAtk = this.time + 0.5; } else if (!(sl && content.structures[sl.id])) this.attack(p); }
      p.atkLatch = false;
      if (!p.room.island) { const wd = floating ? 0 : this.world.gen.waterAt(p.x, p.y); if (wd === 2) { p.breath = Math.max(0, p.breath - dt); if (p.breath <= 0 && this.drownCheck(p)) continue; if (p.breath <= 0) { p.hp -= 16 * dt; p.lastHurt = this.time; if (p.hp <= 0) { this.killPlayer(p, 'drowning'); continue; } } } else { p.breath = Math.min(10, p.breath + dt * 3.5); if (p.breath > 6) p.drownRolled = false; } }
      this.palTick(p, dt);
      let regen = p.ar ? p.ar.regen : 0;
      if (this.time - p.lastHurt > P.regenDelay) regen += P.regen;
      if (p.buffs.regeneration) regen += 2.4; if (p.buffs.well_fed) regen += 0.8; if (p.buffs.campfire) regen += 1.2;
      if (regen && p.hp < p.maxHp) p.hp = Math.min(p.maxHp, p.hp + regen * dt);
      if (p.tp) { if (p.lastHurt > p.tp.hurt) this.cancelTp(p, 'Teleport interrupted!'); else if (this.time >= p.tp.at) this.goHome(p); }
    }
    for (const m of [...this.mobs.values()]) { this.updateMob(m, dt); m.hist.push([this.time, m.x, m.y]); if (m.hist.length > 14) m.hist.shift(); }
    this.mobGrid.clear(); for (const m of this.mobs.values()) this.mobGrid.add(m);
    this.runStructures(dt);
    this.updateProjectiles(dt);
    for (const dr of this.drops.values()) {
      if (this.time > dr.expires) { this.drops.delete(dr.id); continue; }
      if (this.time < dr.at) continue;
      for (const p of this.main.players) {
        if (!p.alive || dist(p.x, p.y, dr.x, dr.y) > P.pickupRadius) continue;
        const left = this.addItem(p, dr.item, dr.count, dr.mod || null);
        if (left < dr.count) { if (left <= 0) this.drops.delete(dr.id); else dr.count = left; this.events.push({ e: 'pick', rm: 'main', x: rd(dr.x), y: rd(dr.y), item: dr.item }); break; }
      }
    }
    this.resTimer -= dt;
    if (this.resTimer <= 0) { this.resTimer = 1; for (const r of this.world.res) if (!r.alive && this.time >= r.respawnAt) { r.alive = true; r.hp = r.maxHp; this.resPendingEvents.push({ t: 'rs', id: r.id, alive: 1 }); } }
    if (this.resPendingEvents.length) { for (const e of this.resPendingEvents) this.broadcast(e); this.resPendingEvents.length = 0; }
    this.runSpawner(dt); this.runEvents(dt);
    this.lbTimer -= dt;
    if (this.lbTimer <= 0) { this.lbTimer = 2; this.broadcast({ t: 'lb', top: [...this.players.values()].sort((a, b) => b.score - a.score).slice(0, 8).map((p) => [p.name, p.score, p.level]) }); }
    this.saveTimer -= dt;
    if (this.saveTimer <= 0) {
      this.saveTimer = 30; this.saveAll();
      for (const [id, r] of this.rooms) if (r.island && !r.players.size) { if (!r.emptySince) r.emptySince = this.time; else if (this.time - r.emptySince > 90) { this.saveRoom(r).then(() => { if (!r.players.size) this.rooms.delete(id); }); } }
    }
    this.sendSnapshots();
  }

  sendSnapshots() {
    const R = C.VIEW_RADIUS, R2 = R * R;
    const inR = (x, y, px, py) => { const dx = x - px, dy = y - py; return dx * dx + dy * dy < R2; };
    const evCenter = this.ev ? this.ev : null;
    for (const p of this.players.values()) {
      const room = p.room, isl = room.island;
      const pl = [], ml = [], pr = [], dr = [], ev = [];
      for (const o of room.players) {
        if (o === p || !o.alive || (!isl && !inR(o.x, o.y, p.x, p.y))) continue;
        if (o._rt !== this.tickN) { const s = o.inv[o.sel], lk = o.look; o._rt = this.tickN; o._row = [o.id, rd(o.x), rd(o.y), Math.round(o.angle * 100) / 100, Math.ceil(o.hp), o.maxHp, (o.title ? o.title + ' ' : '') + o.name, s ? s.id : '', o.level, this.fxFlags(o), o.dashLeft > 0 ? 1 : 0, [lk.s, lk.h, lk.c, lk.p, lk.st], [o.equip.helmet || 0, o.equip.chest || 0, o.equip.legs || 0], o.mount || 0, o.pal ? ((this.palActiveRec(o) || {}).sp || 0) : 0]; }
        pl.push(o._row);
      }
      if (!isl) {
        this.mobGrid.near(p.x, p.y, R, (m) => { if (!inR(m.x, m.y, p.x, p.y)) return; if (m._rt !== this.tickN) { m._rt = this.tickN; m._row = [m.id, m.type, rd(m.x), rd(m.y), Math.round(m.angle * 100) / 100, Math.ceil(m.hp), m.maxHp, this.fxFlags(m) | (m.shiny ? 8 : 0), m.phase, m.air > 0 ? Math.round(m.air * 10) : 0, m.lv || 0, m.tag && m.tag.until > this.time ? 1 : 0, m.hide ? 1 : 0]; } ml.push(m._row); });
        for (const j of this.projectiles) if (inR(j.x, j.y, p.x, p.y)) { if (j._rt !== this.tickN) { j._rt = this.tickN; j._row = [j.id, rd(j.x), rd(j.y), j.r, j.color, j.owner === 'm' ? 1 : 0, j.kind, rd(j.vx), rd(j.vy), j.owner === 'p' ? j.ownerId : 0]; } pr.push(j._row); }
        for (const d of this.drops.values()) if (inR(d.x, d.y, p.x, p.y)) dr.push([d.id, d.item, d.count, rd(d.x), rd(d.y), d.mod || 0]);
      }
      let st = null;
      if (this.tickN % 6 === 0) { st = []; room.structs.near(p.x, p.y, R, (s2) => { if (isl || inR(s2.x, s2.y, p.x, p.y)) st.push([s2.id, s2.type, rd(s2.x), rd(s2.y), Math.ceil(s2.hp), s2.maxHp, s2.owner]); }); }
      for (const e of this.events) { if (e.rm !== room.id) continue; if (!isl && e.x !== undefined && !inR(e.x, e.y, p.x, p.y)) continue; ev.push(e); }
      const bl = [];
      for (const id of Object.keys(p.buffs)) { const left = p.buffs[id].until - this.time; if (left > 0) bl.push([id, Math.ceil(left)]); }
      if (p.fx.burn) bl.push(['burning', Math.ceil(p.fx.burn.until - this.time)]); if (p.fx.poison) bl.push(['poisoned', Math.ceil(p.fx.poison.until - this.time)]);
      if (p.fx.slow) bl.push([p.fx.slow.mult < 0.1 ? 'rooted' : 'slowed', Math.ceil(p.fx.slow.until - this.time)]);
      if (p.healCd > this.time) bl.push(['potion_sickness', Math.ceil(p.healCd - this.time)]);
      const out = {
        t: 's', dt: Math.round(this.dayTime * 1000) / 1000,
        you: { x: Math.round(p.x * 100) / 100, y: Math.round(p.y * 100) / 100, hp: Math.ceil(p.hp), mhp: p.maxHp, xp: p.xp, xpn: xpNeeded(p.level), lv: p.level, spd: p.spd || 1, al: p.alive ? 1 : 0, sc: p.score, seq: p.seq, dl: Math.round(p.dashLeft * 1000) / 1000, dc: Math.round(p.dashCd * 1000) / 1000, ep: p.epoch, hc: p.healCd > this.time ? Math.round((p.healCd - this.time) * 10) / 10 : 0, br: Math.round(p.breath * 10) / 10, fl: this.isFlying(p) ? 1 : this.isFloating(p) ? 2 : 0, mt: p.mount || 0, pl: p.pal ? (this.palActiveRec(p) || {}).sp || 0 : 0, plv: p.pal ? (this.palActiveRec(p) || {}).lv || 0 : 0, dd: p.dashLeft > 0 ? [Math.round(p.dashDx * 1000) / 1000, Math.round(p.dashDy * 1000) / 1000] : 0, b: bl },
        p: pl, m: ml, pr, d: dr, ev, ...(st ? { st } : {}),
      };
      if (evCenter && !isl && dist(p.x, p.y, evCenter.cx, evCenter.cy) < 3000) out.evt = [evCenter.def.name, evCenter.progress, evCenter.def.goal, Math.max(0, Math.round(evCenter.until - this.time)), evCenter.def.color];
      this.send(p, out);
    }
    this.events.length = 0;
  }
}
Object.assign(Game.prototype, require('./systems/pals'), require('./systems/dims'), require('./systems/seasons'), require('./systems/market'), require('./systems/attacks'), require('./systems/town'), require('./systems/quests'), require('./systems/shrines'), require('./systems/signatures'), require('./systems/cinema'));
module.exports = Game;
