// THE HUNTER'S ALMANAC (key B): every monster, boss and Pal. Things you have not met are question marks; bosses always show HOW TO AWAKEN THEM.
import { S } from './state.js';
import * as A from './assets.js';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let tab = 'mobs', sel = null, built = false;
const SPECIAL_HOW = {
  dracula: 'Find the peasant who pleads for help near the Realm\'s town portal, say yes, and follow him into Dracula\'s Land. Walk through the castle gate to enter the hall.',
  neptune: 'Dive into deep water and drown (a third of the time the sea carries you to Atlantis), then walk through the door of Neptune\'s temple.',
  pumpking: 'Appears during the Pumpkin Moon in the Halloween season. Survive the night to face him.',
  evil_santa: 'Appears during the Frost Moon in the Christmas season. Survive the night to face him.',
};
const kills = (id) => (S.bestiary && S.bestiary[id]) || 0;
function sprite(img, size, dark) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
  if (img && img.width) { const k = Math.min(size / img.width, size / img.height) * 0.92, w = img.width * k, h = img.height * k, x = (size - w) / 2, y = (size - h) / 2; g.drawImage(img, x, y, w, h); if (dark) { g.globalCompositeOperation = 'source-in'; g.fillStyle = '#05081c'; g.fillRect(0, 0, size, size); } }
  return c;
}
const mobImg = (id) => A.get('mobs/' + id) || A.get('pals/' + id.replace(/^wild_/, ''));
function entries() {
  const C = S.content; let list;
  if (tab === 'pals') list = Object.entries(C.pals || {}).map(([id, d]) => ({ id, pal: d, hp: d.rarity * 100 + d.atk }));
  else list = Object.entries(C.mobs).filter(([id, m]) => !m.wp && (tab === 'boss' ? m.b : !m.b)).map(([id, m]) => ({ id, m, hp: m.hp || 0 }));
  list.sort((a, b) => a.hp - b.hp); return list;
}
function known(e) { if (e.pal) return kills('wild_' + e.id) > 0 || (S.palsSeen && S.palsSeen.has(e.id)); return kills(e.id) > 0; }
function biomeName(id) { const b = S.content.biomes && S.content.biomes[id]; return (b && (b.n || b.name)) || id; }
function dirText(x, y) { const me = S.me; if (!me) return ''; const dx = x - me.x, dy = y - me.y, d = Math.round(Math.hypot(dx, dy)), a = Math.atan2(dy, dx), names = ['east', 'south-east', 'south', 'south-west', 'west', 'north-west', 'north', 'north-east']; return `${d} px ${names[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]} of you`; }
function render() {
  const el = $('almanac'); if (!el) return; const list = entries(), total = list.length, got = list.filter(known).length;
  el.querySelector('.am-head small').textContent = `${got} / ${total} discovered`;
  el.querySelectorAll('.am-tab').forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
  const grid = el.querySelector('.am-grid'); grid.innerHTML = '';
  if (!sel || !list.find((e) => e.id === sel)) sel = list.length ? list[0].id : null;
  for (const e of list) {
    const k = known(e), c = document.createElement('div'); c.className = 'am-c' + (e.id === sel ? ' sel' : '') + (e.m && e.m.b ? ' boss' : ''); c.title = k ? (e.m ? e.m.n : e.pal.name) : '???';
    c.appendChild(sprite(e.pal ? A.get('pals/' + e.id) : mobImg(e.id), 64, !k)); if (!k) { const q = document.createElement('span'); q.className = 'q'; q.textContent = '?'; c.appendChild(q); } else if (e.m) { const kk = document.createElement('span'); kk.className = 'k'; kk.textContent = '×' + kills(e.id); c.appendChild(kk); }
    c.onclick = () => { sel = e.id; render(); }; grid.appendChild(c);
  }
  detail(list.find((e) => e.id === sel));
}
function itemRow(id, chance, mn, mx, seen) {
  const it = S.content.items[id], u = A.iconURL(id); if (!it) return '';
  const pc = chance >= 1 ? '100%' : (chance * 100 < 10 ? (chance * 100).toFixed(1) : Math.round(chance * 100)) + '%', qty = mx > mn ? `${mn}-${mx}` : `${mn}`;
  return `<div class="dr">${u ? `<img src="${u}">` : ''}<span class="nm">${esc(it.n)} <small style="opacity:.6">×${qty}</small></span><span class="bar"><i style="width:${Math.max(3, Math.min(100, chance * 100))}%"></i></span><span class="pc">${pc}</span></div>`;
}
function detail(e) {
  const d = document.querySelector('#almanac .am-d'); if (!d) return; if (!e) { d.innerHTML = ''; return; }
  const k = known(e), m = e.m, hero = document.createElement('div'); hero.className = 'am-hero';
  let html = '';
  if (e.pal) {
    const p = e.pal; hero.appendChild(sprite(A.get('pals/' + e.id), 120, !k));
    const info = document.createElement('div'); info.innerHTML = k ? `<h4>${esc(p.name)}</h4><div class="tags"><span class="tag">${esc(p.element)}</span><span class="tag">${'★'.repeat(p.rarity)}</span></div><div class="st"><span>⛏ mining <b>${p.mine}</b></span><span>⚔ attack <b>${p.atk}</b></span></div>` : `<h4>???</h4><div class="unk">Tame or defeat this Pal to learn about it.</div>`; hero.appendChild(info);
    d.innerHTML = ''; d.appendChild(hero);
    if (k) { const x = document.createElement('div'); x.innerHTML = `<div class="sec">DESCRIPTION</div><div>${esc(p.desc)}</div><div class="sec">FOUND IN</div><div class="tags">${(p.habitat || []).map((b) => `<span class="tag">${esc(biomeName(b))}</span>`).join('')}</div><div class="unk">Shiny Pals shimmer in different colors.</div>`; d.appendChild(x); }
    return;
  }
  hero.appendChild(sprite(mobImg(e.id), 120, !k)); const info = document.createElement('div');
  info.innerHTML = k ? `<h4>${esc(m.n)}</h4><div class="tags">${(m.hb || []).map((b) => `<span class="tag">${esc(biomeName(b))}</span>`).join('')}</div><div class="st"><span>❤ HP <b>${m.hp}</b></span><span>⚔ damage <b>${m.dm || '?'}</b></span><span>✦ XP <b>${m.xp}</b></span><span>☠ defeated <b>${kills(e.id)}</b></span></div>` : `<h4>???</h4><div class="unk">${m.b ? 'A mighty foe.' : 'You have not defeated this monster yet.'}</div>`;
  hero.appendChild(info); d.innerHTML = ''; d.appendChild(hero);
  const x = document.createElement('div'); let h = '';
  if (k && m.lore) h += `<div class="sec">LORE</div><div>${esc(m.lore)}</div>`;
  if (k) { h += `<div class="sec">DROPS</div>` + (m.dr.length ? m.dr.map(([id, c, mn, mx]) => itemRow(id, c, mn, mx)).join('') : '<div class="unk">Nothing.</div>'); } else h += `<div class="sec">DROPS</div><div class="unk">???</div>`;
  if (m.b) {   // how to awaken: always visible so every boss can be fought
    let how = '';
    if (m.sm) {
      const need = Object.entries(m.sm.c).map(([id, n]) => { let have = 0; for (const s of S.inv || []) if (s && s[0] === id) have += s[1]; const u = A.iconURL(id), it = S.content.items[id]; return `<span class="need ${have >= n ? 'ok' : 'no'}">${u ? `<img src="${u}">` : ''}${have}/${n} ${esc(it ? it.n : id)}</span>`; }).join('');
      const sh = S.gen.shrines.find((s) => s.boss === e.id);
      how = `<b>1.</b> Craft the <b>${esc(m.sm.n)}</b> at a Workbench (on your island, press H):<br>${need}<br><b>2.</b> Offer it at the <b>${esc(m.n)} Shrine</b> in the <b>${esc(biomeName(sh ? sh.biome : ''))}</b>${sh ? ` — ${esc(dirText(sh.x, sh.y))} (${sh.x}, ${sh.y})` : ''}. Stand at the altar and press <b>T</b>. You can also use the offering anywhere in the wild.`;
    } else how = esc(SPECIAL_HOW[e.id] || 'It awakens on its own in the right place and time.');
    h += `<div class="sec">HOW TO AWAKEN</div><div class="how">${how}</div>`;
  }
  x.innerHTML = h; d.appendChild(x);
}
function build() {
  if (built) return; built = true; const el = document.createElement('div'); el.id = 'almanac'; el.className = 'panel hidden';
  el.innerHTML = `<div class="am-head"><h3>📖 Hunter's Almanac <small></small></h3><div class="am-tabs"><button class="am-tab" data-t="mobs">Monsters</button><button class="am-tab" data-t="boss">Bosses</button><button class="am-tab" data-t="pals">Pals</button></div><button class="btn small bad" id="am-x">✕</button></div><div class="am-body"><div class="am-grid"></div><div class="am-d"></div></div>`;
  (document.getElementById('hud') || document.body).appendChild(el);
  el.querySelectorAll('.am-tab').forEach((b) => { b.onclick = () => { tab = b.dataset.t; sel = null; render(); }; }); $('am-x').onclick = () => toggle(false);
  const row = $('homerow'); if (row) { const b = document.createElement('button'); b.className = 'btn small'; b.id = 'almbtn'; b.innerHTML = '📖 Almanac <kbd>B</kbd>'; b.onclick = () => toggle(); row.appendChild(b); }
}
export function init() { build(); }
export function toggle(force) { build(); const el = $('almanac'), open = force === undefined ? el.classList.contains('hidden') : force; el.classList.toggle('hidden', !open); if (open) render(); }
export function refresh() { const el = $('almanac'); if (el && !el.classList.contains('hidden')) render(); }
