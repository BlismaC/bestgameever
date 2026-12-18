'use strict';
// BOSS SHRINES: stand at a shrine, press T, and offer the boss's summon item. The boss appears nearby with the difficulty of that biome.
const content = require('../content');
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);
module.exports = {
  shrinesInit() { this.shrineCd = {}; },
  useShrine(p, id) {
    const sh = this.world.gen.shrines.find((s) => s.id === id); if (!sh || p.room.island || dist(p.x, p.y, sh.x, sh.y) > 280) return;
    const boss = content.mobs[sh.boss], sid = 'summon_' + sh.boss, it = content.items[sid], rc = content.recipes[sid]; if (!boss || !it) return;
    if (this.time < (this.shrineCd[id] || 0)) return this.sys(p, `The shrine is quiet for ${Math.ceil(this.shrineCd[id] - this.time)}s.`);
    for (const m of this.mobs.values()) if (m.type === sh.boss) return this.sys(p, `${boss.name} is already awake!`);
    const slot = p.inv.findIndex((s) => s && s.id === sid);
    if (slot < 0) {
      const need = Object.entries(rc.cost).map(([k, n]) => `${n}x ${content.items[k].name}`).join(', ');
      this.send(p, { t: 'banner2', title: boss.name.toUpperCase() + ' SHRINE', text: `Offer a ${it.name}. Craft it at a Workbench (island, press H): ${need}`, kind: 'discover' }); return;
    }
    p.inv[slot].count--; if (p.inv[slot].count <= 0) p.inv[slot] = null; this.sendInv(p);
    const a = Math.random() * 6.28, m = this.spawnMob(sh.boss, sh.x + Math.cos(a) * 520, sh.y + Math.sin(a) * 520, { noShiny: true }); if (!m) return; this.bossCine(m);
    this.shrineCd[id] = this.time + 45; this.events.push({ e: 'boom', rm: 'main', x: Math.round(sh.x), y: Math.round(sh.y), r: 140 });
    this.broadcast({ t: 'chat', sys: 1, m: `${p.name} made an offering at the shrine — ${boss.name} awakens!` });
  },
};
