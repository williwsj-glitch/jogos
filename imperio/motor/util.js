// Sorteio com semente guardada no próprio jogo: mesma semente, mesma história.
export function rnd(S) { S.rs = (S.rs + 0x6D2B79F5) | 0; let t = Math.imul(S.rs ^ S.rs >>> 15, 1 | S.rs); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }
export const entre = (S, a, b) => a + (b - a) * rnd(S);
export const inteiro = (S, a, b) => Math.floor(entre(S, a, b + 1));
export const um = (S, l) => l[Math.floor(rnd(S) * l.length)];
export const normal = S => { let u = 0; for (let i = 0; i < 6; i++) u += rnd(S); return (u - 3) * 1.414 };
export const lim = (x, a, b) => Math.min(b, Math.max(a, x));
export const soma = (l, f) => l.reduce((a, x) => a + f(x), 0);
export const MESES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
export const mesDe = d => Math.floor(d / 30) % 12;
export const data = d => ({ dia: d % 30 + 1, mes: mesDe(d), ano: Math.floor(d / 360) + 1 });
export const dataTxt = d => { const x = data(d); return `${x.dia} ${MESES[x.mes]}, ano ${x.ano}` };
export function dinheiro(v, curto) {
  const n = v < 0 ? '-' : '', a = Math.abs(v);
  if (curto || a >= 1e7) { for (const [d, s] of [[1e9, '\u00a0bi'], [1e6, '\u00a0mi'], [1e4, '\u00a0mil']]) if (a >= d) { const x = a / (d === 1e4 ? 1e3 : d); return `${n}R$\u00a0${x.toLocaleString('pt-BR', { maximumFractionDigits: x < 10 ? 2 : x < 100 ? 1 : 0 })}${s}` } }
  return `${n}R$\u00a0${Math.round(a).toLocaleString('pt-BR')}`;
}
export const pct = (v, c = 1) => (v * 100).toLocaleString('pt-BR', { maximumFractionDigits: c }) + '%';
export function avisa(S, tipo, txt, x = {}) { S.avisos.unshift({ d: S.dia, tipo, txt, ...x }); if (S.avisos.length > 60) S.avisos.length = 60; if (x.para) S.parar = txt }
export function noticia(S, titulo, txt, tom = 0) { S.noticias.unshift({ d: S.dia, titulo, txt, tom }); if (S.noticias.length > 50) S.noticias.length = 50 }
