// Bosses. Gentler early game, bigger later. Every boss has a unique drop table.
// Patterns: charge | aim | burst | spiral | summon | slam.  tele = seconds the boss stands still, WARNING you (arrows/rings) before the attack lands.
// Bosses are called by random events (events.js) or by crafted summon items. natural:true bosses may very rarely roam into view.
const B = {
  slime_king: { name: 'Slime King', emoji: '👑', color: '#4f8fe0', radius: 80, hp: 700, speed: 80, dmg: 10, xp: 200, boss: true,
    patterns: [{ type: 'charge', cd: 7, dur: 0.9, speed: 3, tele: 1.1 }, { type: 'summon', cd: 10, mob: 'slime', n: 2 }],
    phases: [0.5],
    drops: [{ item: 'coin', min: 40, max: 70 }, { item: 'slime_gel', min: 10, max: 20 }, { item: 'royal_gel_blade', chance: 0.4 }, { item: 'bouncy_gel_staff', chance: 0.4 }, { item: 'copper', min: 4, max: 8 }],
    summon: { name: 'Gelatinous Crown', emoji: '🫧', cost: { slime_gel: 20, copper: 5 } } },
  eye_of_dread: { name: 'Eye of Dread', emoji: '👁️', color: '#c0262d', radius: 70, hp: 1800, speed: 110, dmg: 16, xp: 400, boss: true, when: 'night',
    patterns: [{ type: 'charge', cd: 5, dur: 0.8, speed: 4.2, tele: 1.0 }, { type: 'aim', cd: 3, count: 3, spread: 0.35, speed: 380, life: 1.6, radius: 9, dmg: 10, kind: 'eye', color: '#ff5a5a', tele: 0.5 }, { type: 'summon', cd: 12, mob: 'demon_eye', n: 2 }],
    phases: [0.5],
    drops: [{ item: 'coin', min: 80, max: 130 }, { item: 'lens', min: 4, max: 8 }, { item: 'dread_lens', chance: 0.4 }, { item: 'eye_scythe', chance: 0.4 }, { roll: 'weapon', tier: [1, 2], chance: 0.5 }],
    summon: { name: 'Suspicious Eye', emoji: '👁️', cost: { lens: 6, slime_gel: 10 } } },
  elder_ent: { name: 'Elder Ent', emoji: '🌳', color: '#3a7a3a', radius: 90, hp: 1600, speed: 55, dmg: 16, xp: 500, boss: true,
    patterns: [{ type: 'aim', cd: 3, count: 4, spread: 0.5, speed: 380, life: 1.6, radius: 10, dmg: 10, kind: 'thorn', color: '#6fbf3a', tele: 0.6 }, { type: 'burst', cd: 8, count: 14, speed: 280, life: 2, radius: 9, dmg: 9, kind: 'thorn', color: '#8fdc4a', tele: 0.9 }, { type: 'summon', cd: 14, mob: 'spider', n: 2 }],
    phases: [0.6, 0.3],
    drops: [{ item: 'coin', min: 100, max: 160 }, { item: 'emerald', min: 3, max: 6 }, { item: 'iron', min: 8, max: 14 }, { item: 'wood', min: 30, max: 50 }, { item: 'thorn_bow', chance: 0.4 }, { item: 'ent_club', chance: 0.4 }],
    summon: { name: 'Ancient Acorn', emoji: '🌰', cost: { wood: 60, emerald: 3 } } },
  pharaoh: { name: 'The Sun Pharaoh', emoji: '🏺', color: '#e6c34a', radius: 85, hp: 2600, speed: 75, dmg: 20, xp: 800, boss: true,
    patterns: [{ type: 'slam', cd: 6, delay: 1.3, radius: 170, dmg: 28 }, { type: 'burst', cd: 7, count: 16, speed: 290, life: 2.2, radius: 9, dmg: 10, kind: 'fire', color: '#ffd23f', tele: 0.9 }, { type: 'summon', cd: 12, mob: 'mummy', n: 2 }],
    phases: [0.6, 0.3],
    drops: [{ item: 'coin', min: 160, max: 240 }, { item: 'gold', min: 15, max: 25 }, { item: 'amethyst', min: 3, max: 6 }, { item: 'sun_scepter', chance: 0.4 }, { item: 'khopesh', chance: 0.4 }],
    summon: { name: 'Golden Scarab', emoji: '🪲', cost: { gold: 12, bone: 20 } } },
  frost_titan: { name: 'Frost Titan', emoji: '🥶', color: '#9be7ff', radius: 100, hp: 4200, speed: 65, dmg: 26, xp: 1200, boss: true,
    patterns: [{ type: 'charge', cd: 8, dur: 1.2, speed: 3, tele: 1.2 }, { type: 'burst', cd: 7, count: 16, speed: 310, life: 2, radius: 10, dmg: 12, kind: 'ice', color: '#bff3ff', fx: { slow: { mult: 0.5, dur: 2 } }, tele: 0.9 }, { type: 'slam', cd: 7, delay: 1.2, radius: 190, dmg: 38 }],
    phases: [0.66, 0.33],
    drops: [{ item: 'coin', min: 220, max: 320 }, { item: 'sapphire', min: 4, max: 8 }, { item: 'titanium', min: 2, max: 4 }, { item: 'ice', min: 10, max: 20 }, { item: 'glacier_hammer', chance: 0.4 }, { item: 'blizzard_staff', chance: 0.4 }],
    summon: { name: 'Frozen Heart', emoji: '🩵', cost: { ice: 25, sapphire: 4, silver: 10 } } },
  bog_horror: { name: 'Bog Horror', emoji: '🦑', color: '#5a7a3a', radius: 95, hp: 3600, speed: 60, dmg: 24, xp: 1100, boss: true,
    patterns: [{ type: 'aim', cd: 2.6, count: 3, spread: 0.4, speed: 360, life: 1.8, radius: 11, dmg: 11, kind: 'poison', color: '#7bff5a', fx: { poison: { dps: 5, dur: 5 } }, tele: 0.6 }, { type: 'summon', cd: 11, mob: 'spider', n: 3 }, { type: 'slam', cd: 8, delay: 1.2, radius: 180, dmg: 34 }],
    phases: [0.6, 0.3],
    drops: [{ item: 'coin', min: 200, max: 300 }, { item: 'cursed', min: 4, max: 8 }, { item: 'jade', min: 5, max: 10 }, { item: 'bog_lash', chance: 0.4 }, { item: 'rotwood_bow', chance: 0.4 }],
    summon: { name: 'Rotten Idol', emoji: '🗿', cost: { cursed: 5, jade: 8, leather: 20 } } },
  magma_wyrm: { name: 'Magma Wyrm', emoji: '🐲', color: '#ff5a1a', radius: 110, hp: 8000, speed: 95, dmg: 34, xp: 2500, boss: true,
    patterns: [{ type: 'spiral', cd: 9, dur: 3, count: 2, speed: 360, life: 2.4, radius: 10, dmg: 14, kind: 'fire', color: '#ff7a1a', fx: { burn: { dps: 6, dur: 3 } }, tele: 1.0 }, { type: 'charge', cd: 8, dur: 1.2, speed: 3.4, tele: 1.2 }, { type: 'burst', cd: 7, count: 22, speed: 330, life: 2.2, radius: 11, dmg: 15, kind: 'fire', color: '#ff4a0a', tele: 1.0 }],
    phases: [0.66, 0.33],
    drops: [{ item: 'coin', min: 400, max: 600 }, { item: 'dragon', min: 4, max: 8 }, { item: 'hellstone', min: 8, max: 14 }, { item: 'titanium', min: 3, max: 6 }, { item: 'wyrm_lance', chance: 0.4 }, { item: 'hellfire_bow', chance: 0.3 }],
    summon: { name: 'Wyrm Fang', emoji: '🦷', cost: { dragon: 3, obsidian: 15, hellstone: 8 } } },
  lich_king: { name: 'Lich King', emoji: '☠️', color: '#6a3ab0', radius: 80, hp: 6500, speed: 80, dmg: 26, xp: 2000, boss: true, when: 'night',
    patterns: [{ type: 'burst', cd: 6, count: 18, speed: 320, life: 2.2, radius: 10, dmg: 13, kind: 'soul', color: '#b06aff', tele: 1.0 }, { type: 'summon', cd: 10, mob: 'skeleton', n: 3 }, { type: 'aim', cd: 2.4, count: 3, spread: 0.3, speed: 480, life: 1.6, radius: 10, dmg: 14, kind: 'soul', color: '#7a3aff', tele: 0.5 }],
    phases: [0.6, 0.3],
    drops: [{ item: 'coin', min: 350, max: 500 }, { item: 'cursed', min: 5, max: 10 }, { item: 'shadow', min: 4, max: 8 }, { item: 'lich_scythe', chance: 0.4 }, { item: 'soul_tome', chance: 0.4 }],
    summon: { name: 'Phylactery Shard', emoji: '🔮', cost: { cursed: 8, shadow: 6, bone: 40 } } },
  void_horror: { name: 'Void Horror', emoji: '🌌', color: '#2a0a55', radius: 120, hp: 22000, speed: 85, dmg: 44, xp: 6000, boss: true, natural: false,
    patterns: [{ type: 'spiral', cd: 8, dur: 3.5, count: 2, speed: 400, life: 2.5, radius: 11, dmg: 20, kind: 'void', color: '#9a4aff', tele: 1.0 }, { type: 'slam', cd: 6, delay: 1.0, radius: 200, dmg: 55 }, { type: 'summon', cd: 11, mob: 'shadow_wraith', n: 2 }, { type: 'burst', cd: 7, count: 26, speed: 360, life: 2.4, radius: 11, dmg: 20, kind: 'void', color: '#7a2aff', tele: 1.0 }],
    phases: [0.7, 0.4, 0.2],
    drops: [{ item: 'coin', min: 900, max: 1300 }, { item: 'void', min: 5, max: 10 }, { item: 'void_edge', chance: 0.5 }, { item: 'eclipse_staff', chance: 0.5 }],
    summon: { station: 'void_anvil', name: 'Eye of the Abyss', emoji: '👁️', cost: { shadow: 10, cursed: 10, ruby: 5 } } },
  clockwork_colossus: { name: 'Clockwork Colossus', emoji: '🤖', color: '#8a96a8', radius: 115, hp: 16000, speed: 75, dmg: 40, xp: 5000, boss: true, natural: false,
    patterns: [{ type: 'aim', cd: 1.6, count: 5, spread: 0.6, speed: 600, life: 1.6, radius: 9, dmg: 16, kind: 'bolt', color: '#ff4df0', tele: 0.6 }, { type: 'charge', cd: 8, dur: 1.3, speed: 3.3, tele: 1.2 }, { type: 'slam', cd: 7, delay: 1.1, radius: 210, dmg: 50 }],
    phases: [0.66, 0.33],
    drops: [{ item: 'coin', min: 800, max: 1100 }, { item: 'plasma', min: 5, max: 10 }, { item: 'titanium', min: 8, max: 14 }, { item: 'bfg_9000ish', chance: 0.2 }, { item: 'cog_cleaver', chance: 0.5 }, { item: 'cog_repeater', chance: 0.5 }],
    summon: { station: 'void_anvil', name: 'Rusty Gear Core', emoji: '⚙️', cost: { titanium: 10, mythril: 3, steel: 20 } } },
  celestial_guardian: { name: 'Celestial Guardian', emoji: '😇', color: '#fff3a8', radius: 125, hp: 40000, speed: 90, dmg: 55, xp: 12000, boss: true, natural: false,
    patterns: [{ type: 'spiral', cd: 7, dur: 4, count: 3, speed: 430, life: 2.6, radius: 11, dmg: 22, kind: 'star', color: '#fff3a8', tele: 1.0 }, { type: 'burst', cd: 6, count: 30, speed: 390, life: 2.5, radius: 12, dmg: 22, kind: 'star', color: '#ffe27a', tele: 1.0 }, { type: 'slam', cd: 6, delay: 0.9, radius: 220, dmg: 65 }, { type: 'summon', cd: 13, mob: 'wyvern', n: 2 }],
    phases: [0.75, 0.5, 0.25],
    drops: [{ item: 'coin', min: 1500, max: 2200 }, { item: 'celestial', min: 6, max: 12 }, { item: 'star_wrath', chance: 0.5 }, { item: 'totally_not_terra_blade', chance: 0.3 }],
    summon: { station: 'void_anvil', name: 'Halo Fragment', emoji: '😇', cost: { void: 10, dragon: 10, plasma: 10 } } },
  cow_god: { name: 'Moo Moo, the Cow God', emoji: '🐄', color: '#ffffff', radius: 105, hp: 5000, speed: 80, dmg: 22, xp: 3000, boss: true, natural: false,
    patterns: [{ type: 'burst', cd: 5, count: 14, speed: 320, life: 2, radius: 12, dmg: 12, kind: 'egg', color: '#ffffff', tele: 0.9 }, { type: 'summon', cd: 7, mob: 'cow', n: 3 }, { type: 'charge', cd: 7, dur: 1.1, speed: 3.2, tele: 1.1 }],
    phases: [0.5],
    drops: [{ item: 'coin', min: 300, max: 500 }, { item: 'moo_stick', chance: 0.6 }, { item: 'meat', min: 30, max: 50 }, { item: 'bovine_bonker', chance: 1 }],
    summon: null },
};

Object.assign(B, require('./bosses_extra'));
// ---- difficulty pass: only HEAVY attacks are telegraphed (charges, slams, spirals, huge bursts); fast shots and summons are not.
// Phase 2+ (phases[] thresholds) enrage: faster, more attacks. Phase-gated patterns carry `phase: n`.
for (const [id, d] of Object.entries(B)) {
  d.hp = Math.round(d.hp * 1.35); d.dmg = Math.round(d.dmg * 1.15);
  for (const p of d.patterns) {
    if (p.type === 'aim' || p.type === 'summon') delete p.tele;
    else if (p.type === 'burst' && (p.count || 12) <= 16) delete p.tele;
  }
  let base = d.patterns.find((p) => p.type === 'aim') || d.patterns.find((p) => p.type === 'burst');
  if (!base) { base = { speed: 360, life: 1.8, radius: 11, dmg: Math.round(d.dmg * 0.8), kind: id === 'slime_king' ? 'gel' : 'orb', color: d.color, cd: 3.4, count: 1, spread: 0.2 }; d.patterns.push({ ...base, type: 'aim' }); }
  const proj = { speed: base.speed, life: base.life, radius: base.radius, dmg: base.dmg, kind: base.kind, color: base.color, fx: base.fx };
  d.patterns.push({ ...proj, type: 'aim', cd: Math.max(1.3, base.cd * 0.7), count: 5, spread: 0.9, phase: 1, dmg: Math.round(base.dmg * 1.15) });
  d.patterns.push({ ...proj, type: 'burst', cd: base.cd * 1.4, count: 22, phase: 1, speed: base.speed * 1.05 });
  d.patterns.push({ ...proj, type: 'spiral', cd: 11, dur: 3.2, count: 3, phase: 2, tele: 0.9, speed: base.speed * 1.1 });
  d.patterns.push({ type: 'charge', cd: 7, dur: 0.9, speed: 4, phase: 2, tele: 0.8 });
  if (d.summon === undefined) d.summon = null;
  d.trophy = true;
}

// ---- every boss can be summoned by offering a craftable item at ITS SHRINE (placed in the matching biome, see shared/worldgen.js) - or by using the item anywhere.
const SUMMON = {
  slime_king: ['Gelatinous Crown', '🫧', { slime_gel: 20, wood: 10 }], eye_of_dread: ['Suspicious Eye', '👁️', { lens: 6, slime_gel: 10 }], elder_ent: ['Heartwood Seed', '🌰', { wood: 60, mushroom: 6 }],
  pharaoh: ['Scarab Idol', '🪲', { gold: 6, bone: 20 }], frost_titan: ['Frozen Heart', '🧊', { ice: 25, silver: 6 }], bog_horror: ['Rotten Bloom', '🥀', { venom_gland: 5, mushroom: 10, leather: 10 }],
  magma_wyrm: ['Molten Idol', '🔥', { hellstone: 8, obsidian: 12, ember_core: 2 }], lich_king: ['Soul Lantern', '🏮', { ectoplasm: 6, bone: 30, blood_vial: 3 }], void_horror: ['Void Shard', '🔮', { crystal: 6, bloodstone: 6, ectoplasm: 4 }],
  clockwork_colossus: ['Gear Core', '⚙️', { cobalt: 8, iron: 25, gold: 6 }], celestial_guardian: ['Starlight Sigil', '✨', { starmetal: 6, crystal: 8, ice_core: 3 }], cow_god: ['Sacred Cowbell', '🔔', { leather: 20, apple: 15, gold: 3 }],
};
for (const [id, [name, emoji, cost]] of Object.entries(SUMMON)) if (B[id]) B[id].summon = { ...(B[id].summon || {}), name, emoji, cost, station: 'workbench' };
module.exports = B;
