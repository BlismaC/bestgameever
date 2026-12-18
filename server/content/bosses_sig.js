// one signature attack per boss (engines live in server/systems/signatures.js)
const SIG = {
  slime_king: ['jubilee', 12, { r: 200 }], eye_of_dread: ['gaze', 11], elder_ent: ['rootquake', 10], pharaoh: ['scarabs', 11], frost_titan: ['glacial', 13], bog_horror: ['geysers', 10], magma_wyrm: ['dive', 13],
  lich_king: ['sigil', 11], void_horror: ['singularity', 15], clockwork_colossus: ['saws', 13], celestial_guardian: ['judgment', 12], cow_god: ['stampede', 12],
  dracula: ['crimson', 12], neptune: ['tidal', 13], pumpking: ['pumpkins', 11], evil_santa: ['gifts', 11],
};
module.exports.apply = (mobs) => { for (const [id, [sig, cd, extra]] of Object.entries(SIG)) { const m = mobs[id]; if (!m) continue; m.patterns = m.patterns || []; m.patterns.push({ type: 'sig', sig, cd, dmg: Math.max(10, Math.round((m.dmg || 20) * 0.7)), phase: id === 'void_horror' || id === 'celestial_guardian' ? 1 : 0, ...(extra || {}) }); } };
