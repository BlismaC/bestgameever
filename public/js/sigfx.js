// Client side of the boss signature attacks: draws the hand-pixeled telegraphs and strike effects from the server's 'sig' events.
import { S } from './state.js';
import * as A from './assets.js';
import * as FX from './fx.js';
const TAU = Math.PI * 2, sigs = new Map(), now = () => performance.now() / 1000;
export function onSig(e) { sigs.set(e.id, { ...e, t0: now(), fired: {} }); }
export function onSigU(list) { for (const [id, pos] of list) { const s = sigs.get(id); if (s) s.pos = pos; } }
export function onSigE(id) { const s = sigs.get(id); if (s) s.end = now(); }
export function sigEnts(ents, ctx, t) { if (sigs.size) ents.push([1e11, () => drawAll(ctx, t)]); }
function disc(ctx, x, y, r, col, a) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); ctx.restore(); }
function ring(ctx, x, y, r, col, el) { ctx.fillStyle = col; const n = Math.max(18, Math.floor(r / 2.6)); for (let i = 0; i < n; i++) { if ((i + Math.floor(el * 9)) % 3 === 0) continue; const a = i / n * TAU + el * 0.5; ctx.fillRect(Math.round(x + Math.cos(a) * r) - 1, Math.round(y + Math.sin(a) * r) - 1, 3, 3); } }
function spr(ctx, name, nf, idx, x, y, w, h, bottom) { const im = A.get('fx/' + name); if (!im) return; const fw = im.width / nf; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, Math.floor(idx) % nf * fw, 0, fw, im.height, Math.round(x - w / 2), Math.round(bottom ? y - h : y - h / 2), w, h); }
function proj(ctx, kind, x, y, ang, size, f) { const im = A.get('proj/' + kind); if (!im) return; const fw = im.width / 3; ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.imageSmoothingEnabled = false; ctx.drawImage(im, (f % 3) * fw, 0, fw, im.height, -size / 2, -size / 2, size, size); ctx.restore(); }
const mobPos = (id) => { const m = S.mobs.get(id); return m ? [m.x, m.y] : null; };
const plPos = (id) => { if (id === S.id && S.me) return [S.me.x, S.me.y]; const p = S.players.get(id); return p ? [p.x, p.y] : null; };
function dashed(ctx, x0, y0, x1, y1, col, a, w) { ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = col; ctx.lineWidth = w || 3; ctx.setLineDash([12, 10]); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore(); }
const DRAW = {
  leap(ctx, s, el) { if (el > s.d + 0.1) return; const p = Math.min(1, el / s.d); ctx.save(); ctx.globalAlpha = 0.3 * p; ctx.fillStyle = '#05101e'; ctx.beginPath(); ctx.ellipse(s.x, s.y + 8, s.r * 0.5 * p, s.r * 0.25 * p, 0, 0, TAU); ctx.fill(); ctx.restore(); disc(ctx, s.x, s.y, s.r, '#4a8ee0', 0.08 + 0.16 * p); ring(ctx, s.x, s.y, s.r * (1.05 - 0.05 * p), '#cfe8ff', el); },
  beam(ctx, s, el) {
    const b = mobPos(s.o); if (!b) return; const [bx, by] = b;
    if (el < s.wind) { const p = el / s.wind; dashed(ctx, bx, by, bx + Math.cos(s.a0) * s.len, by + Math.sin(s.a0) * s.len, '#ff5a5a', 0.3 + 0.4 * p); dashed(ctx, bx, by, bx + Math.cos(s.a1) * s.len, by + Math.sin(s.a1) * s.len, '#ff5a5a', 0.15 + 0.2 * p); disc(ctx, bx, by, 30 + 20 * p, '#ff3a3a', 0.2 + 0.3 * p); return; }
    const k = Math.min(1, (el - s.wind) / s.dur), a = s.a0 + (s.a1 - s.a0) * k; ctx.save(); ctx.translate(bx, by); ctx.rotate(a); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; ctx.fillStyle = '#ff3030'; ctx.fillRect(0, -s.w * 0.9, s.len, s.w * 1.8); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    const im = A.get('fx/sig_beam'); if (im) { const fw = im.width / 3; ctx.imageSmoothingEnabled = false; for (let i = 0; i * 32 < s.len; i++) ctx.drawImage(im, ((Math.floor(el * 18) + i) % 3) * fw, 0, fw, im.height, i * 32, -s.w / 2, 33, s.w); } ctx.restore();
    spr(ctx, 'sig_beamend', 3, el * 14, bx + Math.cos(a) * s.len, by + Math.sin(a) * s.len, 90, 90); spr(ctx, 'sig_beamend', 3, el * 14 + 1, bx, by, 70, 70);
  },
  roots(ctx, s, el) { for (const [x, y, d] of s.spots) { if (el < d) { const p = el / d; ring(ctx, x, y, 38 * (1.2 - 0.2 * p), '#6a4a22', el); disc(ctx, x, y, 30, '#3a2410', 0.18 * p); if (Math.random() < 0.15) FX.dust(x, y, 0.5); } else if (el < d + 0.8) spr(ctx, 'sig_root', 4, (el - d) / 0.8 * 4, x, y + 26, 84, 118, true); } },
  rings(ctx, s, el) { for (const r of s.rings) { if (el < r.at) { for (const [x, y] of r.sp) { disc(ctx, x, y, 26, '#8ad0ff', 0.14 * (el / r.at)); ctx.fillStyle = '#e8f6ff'; ctx.fillRect(Math.round(x) - 2, Math.round(y) - 2, 4, 4); } } else if (el < r.at + 1.0) for (const [x, y] of r.sp) spr(ctx, 'sig_ice', 4, (el - r.at) / 1.0 * 4, x, y + 22, 66, 92, true); } },
  mines(ctx, s, el) {
    for (let i = 0; i < s.spots.length; i++) {
      const [x, y, d] = s.spots[i], col = s.st === 'geyser' ? '#8aff3a' : s.st === 'pumpkin' ? '#ff9a2a' : '#ff6a8a';
      if (el < d) { const p = el / d; disc(ctx, x, y, s.r, col, 0.1 + 0.2 * p); ring(ctx, x, y, s.r * (1.1 - 0.1 * p), col, el);
        if (s.st === 'pumpkin') spr(ctx, 'sig_pumpkin', 2, Math.floor(el * 8), x, y - 6, 52, 52); else if (s.st === 'gift') spr(ctx, 'sig_gift', 2, Math.floor(el * 6), x, y - 6 - (1 - p) * 260, 52, 52);
        else if (Math.random() < 0.25) FX.dust(x + (Math.random() - 0.5) * 40, y, 0.6); }
      else { if (!s.fired[i]) { s.fired[i] = 1; FX.sparks(x, y, col, 14); }
        if (s.st === 'geyser' && el < d + 0.7) spr(ctx, 'sig_geyser', 4, (el - d) / 0.7 * 4, x, y + 28, 100, 134, true); else if (el < d + 0.35) { ring(ctx, x, y, s.r * (el - d) / 0.35, col, el); disc(ctx, x, y, s.r * (el - d) / 0.35, col, 0.3 * (1 - (el - d) / 0.35)); } }
    }
  },
  orbit(ctx, s, el) { const b = mobPos(s.o); if (!b) return; const gone = el > s.d ? Math.floor((el - s.d) / 0.1) : 0; for (let i = gone; i < s.n; i++) { const a = i / s.n * TAU + el * 3.2; proj(ctx, s.kind, b[0] + Math.cos(a) * s.R, b[1] + Math.sin(a) * s.R, a + Math.PI / 2, 46, Math.floor(el * 10) + i); } if (el < s.d) ring(ctx, b[0], b[1], s.R, s.color, el); },
  dive(ctx, s, el) { const p = s.pos || [s.x, s.y], x = p[0], y = p[1]; ctx.save(); ctx.globalAlpha = 0.45; ctx.fillStyle = '#120804'; ctx.beginPath(); ctx.ellipse(x, y + 6, 54, 26, 0, 0, TAU); ctx.fill(); ctx.restore(); ring(ctx, x, y, 48, '#ff8a1a', el); if (Math.random() < 0.5) FX.dust(x + (Math.random() - 0.5) * 60, y, 0.9); if (el > s.d - 0.5) { const q = (el - (s.d - 0.5)) / 0.5; disc(ctx, x, y, 190, '#ff5a1a', 0.1 + 0.25 * q); ring(ctx, x, y, 190, '#ffd23f', el); } },
  sigil(ctx, s, el) { const t = plPos(s.pid); if (!t) return; const p = Math.min(1, el / s.d), sz = s.r * 2 * (0.92 + 0.08 * Math.sin(el * 12)); ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * p; ctx.translate(t[0], t[1]); ctx.rotate(el * 0.7); spr(ctx, 'sig_sigil', 3, el * 8, 0, 0, sz, sz); ctx.restore(); ring(ctx, t[0], t[1], s.r * (1 - p) + 10, '#e0c8ff', el); disc(ctx, t[0], t[1], s.r, '#8a3aff', 0.06 + 0.16 * p); },
  hole(ctx, s, el) { const g = Math.min(1, el / 0.5) * (el > s.d - 0.3 ? Math.max(0, (s.d - el) / 0.3) : 1), sz = 290 * g; ctx.save(); ctx.globalAlpha = 0.18 * g; ctx.fillStyle = '#6a2ac8'; ctx.beginPath(); ctx.arc(s.x, s.y, s.R, 0, TAU); ctx.fill(); ctx.restore(); ring(ctx, s.x, s.y, s.R, '#9a5aff', el);
    for (let i = 0; i < 18; i++) { const a = i / 18 * TAU + el * 0.4, f = (el * 0.9 + i * 0.37) % 1, r0 = s.R * (1 - f), r1 = r0 - 36; ctx.save(); ctx.globalAlpha = 0.5 * g * (1 - f); ctx.strokeStyle = '#d8b0ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(s.x + Math.cos(a) * r0, s.y + Math.sin(a) * r0); ctx.lineTo(s.x + Math.cos(a) * Math.max(20, r1), s.y + Math.sin(a) * Math.max(20, r1)); ctx.stroke(); ctx.restore(); }
    spr(ctx, 'sig_hole', 4, el * 12, s.x, s.y, sz, sz); },
  saws(ctx, s, el) {
    if (el < s.delay) { for (const [x, y, dx, dy] of s.saws) { dashed(ctx, x, y, x + dx * 1500, y + dy * 1500, '#ffb02e', 0.25 + 0.35 * (el / s.delay), 4); spr(ctx, 'sig_gear', 2, Math.floor(el * 8), x, y, 92, 92); } return; }
    s.saws.forEach(([x, y, dx, dy], i) => { const p = s.pos && s.pos[i] ? s.pos[i] : [x + dx * 340 * (el - s.delay), y + dy * 340 * (el - s.delay)]; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(el * 9); spr(ctx, 'sig_gear', 2, Math.floor(el * 8), 0, 0, 100, 100); ctx.restore(); if (Math.random() < 0.6) FX.sparks(p[0], p[1], '#ffd070', 1); });
  },
  pillars(ctx, s, el) { for (const [x, y, d] of s.spots) { if (el < d) { const p = el / d; disc(ctx, x, y, 64, '#fff2a0', 0.1 + 0.2 * p); ring(ctx, x, y, 64 * (1.1 - 0.1 * p), '#ffffff', el); } else if (el < d + 1.3) { const q = (el - d) / 1.3; ctx.save(); ctx.globalAlpha = q > 0.6 ? 1 - (q - 0.6) / 0.4 : 1; spr(ctx, 'sig_pillar', 4, Math.min(3, q * 5), x, y + 40, 130, 390, true); ctx.restore(); } } },
  lanes(ctx, s, el) {
    const fade = el < s.d ? 1 : Math.max(0, 1 - (el - s.d) / 0.5); if (fade <= 0) return; const p = Math.min(1, el / s.d), col = s.kind === 'wave' ? '#4ab8f0' : '#ffe27a';
    for (const [x, y] of s.lanes) { ctx.save(); ctx.globalAlpha = (0.08 + 0.2 * p) * fade; ctx.strokeStyle = col; ctx.lineWidth = 92; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + s.ux * s.len, y + s.uy * s.len); ctx.stroke(); ctx.restore(); dashed(ctx, x, y, x + s.ux * s.len, y + s.uy * s.len, col, 0.5 * fade, 3); }
  },
};
function drawAll(ctx, t) { const n = now(); for (const [id, s] of sigs) { const el = n - s.t0; if ((s.end && n - s.end > 1.4) || el > 14) { sigs.delete(id); continue; } const f = DRAW[s.k]; if (f) try { f(ctx, s, el, t); } catch (e) { /* ignore drawing errors */ } } }
