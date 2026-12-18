'use strict';
// THE FIRST FIVE MINUTES: a goal chain that is always visible (tracker + arrow), every step pays out immediately (XP, levels, items, a class armor set
// choice, a tame-able Pal), plus biome discovery rewards for exploring. Uses only existing systems (trees, slimes, ore, taming, armor, island, crafting).
const content = require('../content');
const rand = (a, b) => a + Math.random() * (b - a), dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by), rd = Math.round;
const CLS = { melee: ['squire', 'copper_sword', 'Vanguard'], ranged: ['scout', 'copper_bow', 'Ranger'], magic: ['apprentice', 'copper_staff', 'Mage'], summon: ['tamer', 'copper_whip', 'Caller'] };
const QUESTS = [
  { id: 'chop', type: 'chop', title: 'Gather Wood', text: 'Chop trees with your Axe', goal: 5, xp: 30, tool: 'axe', target: 'tree', rewardText: '+30 XP · 10 Wood', reward: (g, p) => g.addItem(p, 'wood', 10) },
  { id: 'slimes', type: 'slime', title: 'First Blood', text: 'Defeat slimes with your Sword', goal: 3, xp: 55, tool: 'sword', target: 'slime', rewardText: '+55 XP', onStart: (g, p) => g.questSlimes(p, true) },
  { id: 'class', type: 'choice', title: 'Choose Your Path', text: 'Pick the fighting style that suits you', goal: 1, xp: 40, rewardText: 'A full armor set + weapon!', onStart: (g, p) => g.questClassDialog(p) },
  { id: 'ore', type: 'mine', title: 'Dig Deep', text: 'Mine rocks or ore with your Pickaxe', goal: 5, xp: 70, tool: 'pickaxe', target: 'rock', rewardText: '+70 XP · 5 Pal Spheres', reward: (g, p) => g.addItem(p, 'pal_sphere', 5) },
  { id: 'pal', type: 'tame', title: 'A Wild Friend', text: 'Tame the wild Pal! Hurt it a little, then throw a Pal Sphere (hold + click)', goal: 1, xp: 120, tool: 'sphere', target: 'pal', rewardText: '+120 XP · your first Pal!', onStart: (g, p) => g.questPal(p) },
  { id: 'home', type: 'home', title: 'Your Own Island', text: 'Press H to travel to your private island', goal: 1, xp: 80, rewardText: '+80 XP · Wood & Stone', reward: (g, p) => { g.addItem(p, 'wood', 30); g.addItem(p, 'stone', 20); } },
  { id: 'craft', type: 'craft', title: 'Craft Something', text: 'Press C and craft a Workbench', goal: 1, xp: 110, rewardText: '+110 XP · a Chest', reward: (g, p) => g.addItem(p, 'chest', 1) },
  { id: 'town', type: 'town', title: 'Willow Town', text: 'Walk through the Town Portal in the middle of the main town', goal: 1, xp: 150, target: 'townportal', rewardText: '+150 XP · 150 coins', reward: (g, p) => g.addItem(p, 'coin', 150) },
  { id: 'explore', type: 'explore', title: 'Into the Unknown', text: 'Explore! Walk far enough to discover a new biome', goal: 1, xp: 200, rewardText: '+200 XP · 3 Healing Potions', reward: (g, p) => g.addItem(p, content.items.potion_heal ? 'potion_heal' : 'apple', 3) },
];
module.exports = {
  QUESTS,
  questInit(p, prof) {
    const q = prof && prof.quest; p.q = q ? { i: Math.min(QUESTS.length, q.i | 0), n: q.n | 0 } : { i: 0, n: 0 };
    if (!q && prof && (prof.level || 1) >= 6) p.q.i = QUESTS.length;          // returning veterans skip the intro
    p.disc = new Set((prof && prof.discovered) || []); p.qNext = 0; p.streak = 0; p.streakT = 0;
    if (p.q.i < QUESTS.length) this.questStart(p, true);
  },
  questSave(p) { return { quest: p.q, discovered: [...p.disc] }; },
  questStart(p, first) {
    const q = QUESTS[p.q.i]; if (!q) return;
    if (q.onStart) q.onStart(this, p);
    this.send(p, { t: 'banner2', title: first && p.q.i === 0 ? 'WELCOME TO REALMFORGE' : 'NEW GOAL', text: q.title + ' — ' + q.text, kind: 'goal' }); this.sendQuest(p, true);
  },
  questEvent(p, type, amt = 1) {
    const q = p.q && QUESTS[p.q.i]; if (!q || q.type !== type) return;
    p.q.n += amt; if (p.q.n >= q.goal) this.questComplete(p); else this.sendQuest(p, true);
  },
  questComplete(p) {
    const q = QUESTS[p.q.i]; if (!q) return;
    this.giveXp(p, q.xp, true); if (q.reward) q.reward(this, p); this.sendInv(p);
    this.send(p, { t: 'qdone', title: q.title, rewardText: q.rewardText, xp: q.xp });
    this.events.push({ e: 'boom', rm: 'main', x: rd(p.x), y: rd(p.y), r: 60 });
    p.q.i++; p.q.n = 0;
    if (p.q.i >= QUESTS.length) this.send(p, { t: 'quest', done: 1 }); else setTimeout(() => { if (p.alive !== undefined) this.questStart(p); }, 2600);
  },
  questTarget(p, q) {
    const gen = this.world.gen; let best = null, bd = 2600;
    const pick = (x, y) => { const d = dist(p.x, p.y, x, y); if (d < bd) { bd = d; best = [rd(x), rd(y)]; } };
    if (q.target === 'tree' || q.target === 'rock') this.world.near(p.x, p.y, 2400, (r) => { if (!r.alive) return; const k = content.nodes[r.type].kind; if (q.target === 'tree' ? k === 'tree' : (k === 'rock' || k === 'ore')) pick(r.x, r.y); });
    else if (q.target === 'slime') { for (const m of this.mobs.values()) if (m.def.id.endsWith('slime')) pick(m.x, m.y); }
    else if (q.target === 'pal') { const m = p.q.palId && this.mobs.get(p.q.palId); if (m) pick(m.x, m.y); }
    else if (q.target === 'townportal') { const po = gen.portals.find((x) => x.id === 'town_gate'); if (po) pick(po.x, po.y); }
    return best;
  },
  sendQuest(p, force) {
    const q = p.q && QUESTS[p.q.i]; if (!q) return; const t = this.questTarget(p, q);
    const sig = `${p.q.i}|${p.q.n}|${t ? Math.round(t[0] / 40) + ',' + Math.round(t[1] / 40) : ''}`; if (!force && sig === p._qsig) return; p._qsig = sig;
    this.send(p, { t: 'quest', i: p.q.i, tot: QUESTS.length, title: q.title, text: q.text, n: p.q.n, goal: q.goal, tool: q.tool || null, rewardText: q.rewardText, tx: t ? t[0] : null, ty: t ? t[1] : null });
  },
  // ---- step helpers
  questSlimes(p, burst) {
    let near = 0; for (const m of this.mobs.values()) if (m.def.id === 'slime' && dist(m.x, m.y, p.x, p.y) < 1100) near++;
    for (let k = near; k < 3; k++) {
      for (let tries = 0; tries < 30; tries++) {
        const a = Math.random() * 6.28, r = rand(320, burst ? 480 : 640), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
        if (!this.inBounds(x, y) || this.world.gen.waterAt(x, y) || this.world.gen.dimAt(x, y)) continue;
        const m = this.spawnMob('slime', x, y, { noShiny: true });
        if (m) { m.maxHp = m.hp = Math.round(m.maxHp * 0.3); m.dmgMul = 0.4; m.tut = p.id; if (burst && k === 2) { m.shiny = true; this.send(p, { t: 'banner2', title: '✦ RARE FIND', text: 'A golden Slime appeared nearby — it is worth triple XP!', kind: 'discover' }); } } break;
      }
    }
  },
  questPal(p) {
    const old = p.q.palId && this.mobs.get(p.q.palId); if (old) return;
    for (let tries = 0; tries < 10; tries++) {
      const a = Math.random() * 6.28, r = rand(560, 820), x = p.x + Math.cos(a) * r, y = p.y + Math.sin(a) * r;
      if (!this.inBounds(x, y) || this.world.gen.waterAt(x, y) || this.world.gen.dimAt(x, y)) continue;
      const m = this.spawnMob(['wild_dustmole', 'wild_mossback', 'wild_sparklit'][Math.floor(Math.random() * 3)], x, y, { noShiny: true });
      if (m) { m.lv = 2; m.maxHp = m.hp = 70; m.speed *= 0.55; m.tut = p.id; p.q.palId = m.id; return; }
    }
  },
  questClassDialog(p) {
    this.send(p, { t: 'dialog', id: 'class', who: 'Gale the Guide', look: (content.npcs.find((n) => n.id === 'guide') || {}).look, text: "Well fought! Every hero has a style. Choose yours and I'll hand you a full armor set and a weapon to match. (Each piece gives a third of its set bonus, so you can mix them later.)", choices: ['Vanguard — melee, tough', 'Ranger — bows & crossbows', 'Mage — staves & tomes', 'Caller — fight with your Pal'] });
  },
  questClassPick(p, c) {
    const key = ['melee', 'ranged', 'magic', 'summon'][c | 0]; if (!key || !p.q || QUESTS[p.q.i].id !== 'class') return;
    const [setId, wid] = CLS[key], set = content.armor.sets[setId]; if (!set) return;
    for (const slot of ['helmet', 'chest', 'legs']) { this.addItem(p, set.pieces[slot], 1); const i = p.inv.findIndex((s) => s && s.id === set.pieces[slot]); if (i >= 0) this.equipItem(p, i); }
    if (content.items[wid]) this.addItem(p, wid, 1, content.modById.godly ? 'godly' : null);
    this.sendInv(p); this.sys(p, `⚔ You are now a ${CLS[key][2]}! Your ${CLS[key][2]} armor is equipped.`); this.questEvent(p, 'choice');
  },
  // ---- every tick: time based steps, discovery, helpers
  tickQuests(dt) {
    this.qT = (this.qT || 0) + dt; if (this.qT < 0.5) return; this.qT = 0;
    for (const p of this.byAcc.values()) {
      if (!p.alive || !p.q || !p.room) continue; const gen = this.world.gen, dim = gen.dimAt(p.x, p.y);
      const q = QUESTS[p.q.i];
      if (q) {
        if (q.type === 'home' && p.room.island) this.questEvent(p, 'home');
        else if (q.type === 'town' && dim === 'town') this.questEvent(p, 'town');
        else if (q.type === 'slime' && Math.random() < 0.5) this.questSlimes(p, false);
        else if (q.type === 'tame') { const m = p.q.palId && this.mobs.get(p.q.palId); if (!m || dist(m.x, m.y, p.x, p.y) > 2600) { p.q.palId = null; this.questPal(p); } }
        else if (q.type === 'explore' && !dim && !p.room.island && gen.biomeAt(p.x, p.y) !== 'plains') this.questEvent(p, 'explore');
        this.sendQuest(p, false);
      }
      if (!dim && !p.room.island) {   // biome discovery
        const b = gen.biomeAt(p.x, p.y);
        if (!p.disc.has(b)) { p.disc.add(b); if (b !== 'plains') { const zn = gen.zoneAt(p.x, p.y), xp = Math.round(40 + zn * 160), bd = content.biomes[b]; this.giveXp(p, xp, true); this.send(p, { t: 'discover', name: bd ? bd.name : b, xp, n: p.disc.size }); } }
      }
    }
  },
};
