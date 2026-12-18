// First-five-minutes UX: goal tracker (in its own slot), banners, level-up / quest-complete celebration, pickup toasts, floating XP, hotbar pulse, shrine key.
import { S } from './state.js';
import * as A from './assets.js';
import * as FX from './fx.js';
import * as sfx from './sfx.js';
import { send } from './net.js';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TOOL = { axe: '🪓', pickaxe: '⛏️', sword: '⚔️', sphere: '🔮' };
let bq = [], bshow = false;
export const SHINY = 'hue-rotate(155deg) saturate(1.5) brightness(1.12)';
export function init() {
  if ($('qtrack')) return; const hud = $('hud') || document.body, mk = (id) => { const d = document.createElement('div'); d.id = id; hud.appendChild(d); return d; };
  mk('qtrack').classList.add('hidden'); mk('itoasts'); const b = document.createElement('div'); b.id = 'bigb'; b.className = 'hidden'; document.body.appendChild(b); const f = document.createElement('div'); f.id = 'lvlflash'; document.body.appendChild(f);
  setInterval(pulse, 600);
  setInterval(() => { const open = ['inv', 'craft', 'npc', 'map', 'pals', 'market', 'auction', 'mail', 'sell', 'almanac', 'chest', 'dialog', 'settings'].some((id) => { const e = $(id); return e && !e.classList.contains('hidden'); }); document.body.classList.toggle('modal', open);
    const ne = $('npc'), vis = ne && !ne.classList.contains('hidden'), tn = performance.now();   // residents stand still while you talk or shop
    if (vis && S.npcOpenId) { if (tn - (S._npcPing || 0) > 2000) { S._npcPing = tn; send({ t: 'npcping', id: S.npcOpenId }); } } else if (S.npcOpenId) { send({ t: 'npcclose', id: S.npcOpenId }); S.npcOpenId = null; }
  }, 150);
  window.addEventListener('keydown', (e) => { if ((e.key === 't' || e.key === 'T') && !/INPUT|TEXTAREA/.test((document.activeElement || {}).tagName || '')) tryShrine(); });
}
export function tryShrine() {
  const me = S.me, g = S.gen; if (!me || !g || !g.shrines) return false;
  for (const s of g.shrines) if (Math.hypot(s.x - me.x, s.y - me.y) < 230) { send({ t: 'shrine', id: s.id }); return true; } return false;
}
export function questChanged() {
  const q = S.quest, el = $('qtrack'); if (!el) return; if (!q || q.done) { el.classList.add('hidden'); if (q && q.done) banner('ALL GOALS DONE', 'The realm is yours: tame Pals, hunt bosses, find the rare things.', 'goal'); return; }
  el.classList.remove('hidden'); const pct = Math.min(100, (q.n / q.goal) * 100); let dots = ''; for (let i = 0; i < q.tot; i++) dots += `<i class="${i < q.i ? 'on' : i === q.i ? 'cur' : ''}"></i>`;
  const html = `<div class="qh"><div class="qi">${TOOL[q.tool] || '🎯'}</div><div class="qn"><div class="qs">GOAL ${q.i + 1} OF ${q.tot}</div><div class="qt">${esc(q.title)}</div></div></div><div class="qx">${esc(q.text)}</div><div class="qbar"><div style="width:${pct}%"></div><span>${q.goal > 1 ? q.n + ' / ' + q.goal : ''}</span></div><div class="qr">🎁 ${esc(q.rewardText || '')}</div>${q.i === 0 ? '<div class="qk">WASD move · hold LEFT CLICK on a tree · SPACE dash</div>' : ''}<div class="qd">${dots}</div>`;
  if (el.dataset.i !== String(q.i)) { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); el.dataset.i = q.i; } else if (el.dataset.n !== String(q.n)) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  el.dataset.n = q.n; el.innerHTML = html;
}
export function banner2(m) { banner(m.title, m.text, m.kind); }
export function banner(title, text, kind) { bq.push({ title, text, kind: kind || 'goal' }); if (!bshow) nextBanner(); }
function nextBanner() {
  const el = $('bigb'), b = bq.shift(); if (!b) { bshow = false; el.classList.add('hidden'); return; } bshow = true;
  el.className = 'b-' + b.kind; el.innerHTML = `<div class="bt">${esc(b.title)}</div><div class="bs">${esc(b.text)}</div>`; el.style.animation = 'none'; void el.offsetWidth; el.style.animation = ''; setTimeout(nextBanner, b.kind === 'level' ? 2600 : 3200);
}
function burst(n, cols) { const me = S.me; if (!me) return; for (const c of cols) FX.sparks(me.x, me.y - 20, c, n); FX.shake.m = Math.max(FX.shake.m, 5); }
export function questDone(m) { sfx.play('qdone'); banner('✔ GOAL COMPLETE', `${m.title} — ${m.rewardText || ''}`, 'done'); burst(24, ['#ffd23f', '#ffffff', '#7bff9a']); }
export function levelUp(m) {
  sfx.play('levelup'); banner('LEVEL ' + m.lv + '!', `+${m.hp} max HP · fully healed · you are stronger`, 'level'); burst(36, ['#ffd23f', '#fff6a0', '#ffffff', '#8ad0ff']);
  const f = $('lvlflash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); floatText('LEVEL UP!', '#ffd23f', 22, 1.6);
}
export function floatText(txt, color, size, dur, dx = 0, dy = -48) { const me = S.me; if (!me) return; S.fx.push({ k: 'text', x: me.x + dx + (Math.random() - 0.5) * 20, y: me.y + dy, txt, c: color || '#fff', s: size || 15, d: dur || 1.1, t: 0 }); }
export function xp(m) { if (!m.q) floatText('+' + m.n + ' XP', '#8ad0ff', 14, 1.0); }
export function streak(m) { sfx.play('streak'); floatText(`x${m.n} STREAK!  +${m.xp} XP`, '#ff9a3a', 17, 1.4, 0, -76); }
export function discover(m) { sfx.play('discover'); banner('🧭 DISCOVERED', `${m.name}  ·  +${m.xp} XP  ·  ${m.n} biomes found`, 'discover'); burst(18, ['#8ad0ff', '#ffffff']); }
export function inventoryDiff(prev, next) {
  if (!prev || !prev.some((s) => s)) return; const cnt = (inv) => { const m = new Map(); for (const s of inv) if (s) m.set(s[0], (m.get(s[0]) || 0) + s[1]); return m; }, a = cnt(prev), b = cnt(next), box = $('itoasts'); if (!box) return;
  for (const [id, n] of b) {
    const d = n - (a.get(id) || 0); if (d <= 0) continue; const it = S.content.items[id]; if (!it) continue; sfx.play(id === 'coin' ? 'coin' : 'pickup'); const u = A.iconURL(id);
    const ex = [...box.children].find((c) => c.dataset.id === id && Date.now() - +c.dataset.t < 1600);
    if (ex) { ex.dataset.n = +ex.dataset.n + d; ex.dataset.t = Date.now(); ex.querySelector('b').textContent = '+' + ex.dataset.n; ex.classList.remove('flash'); void ex.offsetWidth; ex.classList.add('flash'); continue; }
    const t = document.createElement('div'); t.className = 'itoast'; t.dataset.id = id; t.dataset.n = d; t.dataset.t = Date.now(); t.innerHTML = `<div class="sl">${u ? `<img src="${u}">` : ''}</div><b>+${d}</b><span>${esc(it.n)}</span>`; box.appendChild(t); setTimeout(() => t.remove(), 3300); while (box.children.length > 5) box.firstChild.remove();
  }
}
function pulse() {
  const q = S.quest, slots = document.querySelectorAll('#hotbar > *'); slots.forEach((e) => e.classList.remove('qpulse')); if (!q || !q.tool || !S.inv) return;
  const re = { axe: /_axe$/, pickaxe: /_pickaxe$/, sword: /_sword$/, sphere: /^pal_sphere/ }[q.tool]; if (!re) return;
  const i = S.inv.findIndex((s, k) => k < 9 && s && re.test(s[0])); if (i >= 0 && slots[i] && i !== S.sel) slots[i].classList.add('qpulse');
}
