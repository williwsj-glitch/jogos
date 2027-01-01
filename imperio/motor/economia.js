// Economia do país: inflação, juros, ciclo, matérias-primas, bolsa, imóveis e concorrentes.
import { SEGS, MATERIAS, ATIVOS, RIVAIS, DIFIC } from './dados.js';
import { rnd, entre, um, normal, lim, noticia, mesDe } from './util.js';
export const FASES = { expansao: { nome: 'Crescimento', alvo: .12 }, normal: { nome: 'Estável', alvo: 0 }, recessao: { nome: 'Recessão', alvo: -.14 }, crise: { nome: 'Crise', alvo: -.28 } };
export function novaEconomia(S) {
  S.eco = { infl: .0035, ipc: 1, juros: .105, fase: 'normal', ate: 150 + Math.floor(rnd(S) * 120), conf: 0, mat: Object.fromEntries(Object.keys(MATERIAS).map(m => [m, entre(S, .94, 1.06)])), imob: 1, bolsa: 1, hist: [] };
  S.ativos = Object.fromEntries(ATIVOS.map(a => [a.id, { p: a.p, h: [a.p] }]));
  S.rivais = {};
  for (const g in SEGS) S.rivais[g] = [0, 1, 2].map(() => novoRival(S, g));
}
export function novoRival(S, g) { const us = Object.values(S.rivais).flat().map(r => r && r.nome), l = RIVAIS.filter(n => !us.includes(n)); return { nome: um(S, l.length ? l : RIVAIS) + ' ' + SEGS[g].curto, forca: entre(S, .32, .62), preco: entre(S, .96, 1.05), porte: 0, volta: 0 } }
/** Pressão da concorrência: 1 é o normal; menor é melhor para o jogador. */
export function pressao(S, g) { const r = S.rivais[g]; return .74 + .52 * (r[0].volta ? .1 : r[0].forca) / 3 + .52 * (r[1].volta ? .1 : r[1].forca) / 3 + .52 * (r[2].volta ? .1 : r[2].forca) / 3 }
export function precoRival(S, g) { const v = S.rivais[g].filter(r => !r.volta); return v.length ? v.reduce((a, r) => a + r.preco, 0) / v.length : 1.04 }
export const modo = (S, alvo, tipo) => S.mods.reduce((f, m) => m.tipo === tipo && (m.alvo === alvo || m.alvo === 'todos') ? f * m.f : f, 1);
/** Quanto a economia puxa a demanda de um segmento (1 = normal). */
export function climaSeg(S, g, mes = mesDe(S.dia)) { const s = SEGS[g], E = S.eco; return Math.max(.35, (1 + s.sens * E.conf - s.juros * (E.juros - .105)) * s.saz[mes] * modo(S, 'seg:' + g, 'dem')) * DIFIC[S.dif].dem }
export function custoMat(S, g) { const m = SEGS[g].mat; let c = 0; for (const k in m) c += m[k] * S.eco.mat[k]; return (.35 + .65 * c) * modo(S, 'seg:' + g, 'custo') }
export function economiaDia(S) {
  const E = S.eco, D = DIFIC[S.dif];
  E.ipc *= 1 + E.infl / 30;
  E.conf += (FASES[E.fase].alvo * (E.fase === 'crise' || E.fase === 'recessao' ? D.choque : 1) - E.conf) * .012 + normal(S) * .002;
  for (const m in E.mat) E.mat[m] = lim(E.mat[m] * (1 + (1 - E.mat[m]) * .004 + normal(S) * .0075 * D.choque), .6, 1.9);
  E.imob *= 1 + (.0045 + E.infl - (E.juros - .105) * .05 + E.conf * .02) / 30 + normal(S) * .0005;
  const mercado = normal(S) * .007 + (E.conf * .25 - (E.juros - .105) * .3) / 360;
  E.bolsa *= 1 + mercado;
  for (const a of ATIVOS) { const x = S.ativos[a.id]; x.p = Math.max(a.p * .02, x.p * (1 + (a.dr + E.infl * 12 * .7 + (a.juros || 0) * (E.juros - .105) * 1.2) / 360 + mercado * a.beta + normal(S) * a.vol / 23)); if (S.dia % 5 === 0) { x.h.push(+x.p.toFixed(4)); if (x.h.length > 90) x.h.shift() } }
  if (S.dia >= E.ate) virada(S);
}
function virada(S) {
  const E = S.eco, r = rnd(S), q = DIFIC[S.dif].choque; let f;
  if (E.fase === 'normal') f = r < .5 ? 'expansao' : r < .5 + .4 * q ? 'recessao' : 'crise';
  else if (E.fase === 'expansao') f = r < .5 ? 'normal' : r < .88 ? 'recessao' : 'crise';
  else f = r < .7 ? 'normal' : 'expansao';
  E.fase = f; E.ate = S.dia + Math.floor(f === 'crise' ? entre(S, 120, 270) : f === 'recessao' ? entre(S, 150, 330) : entre(S, 240, 600));
  const T = { expansao: ['Economia engata crescimento', 'Consumo em alta. Bom momento para expandir, mas salários e insumos tendem a subir.', 1], normal: ['Economia volta ao normal', 'Analistas veem meses de estabilidade pela frente.', 0], recessao: ['País entra em recessão', 'Famílias cortam gastos. Setores ligados a investimento sentem primeiro.', -1], crise: ['Crise econômica derruba o consumo', 'Queda forte nas vendas de quase todos os setores. Quem tem caixa compra barato.', -1] }[f];
  noticia(S, ...T);
}
export function economiaMes(S) {
  const E = S.eco, D = DIFIC[S.dif], a = E.juros;
  E.infl = lim(E.infl + (.0036 + E.conf * .008 - E.infl) * .16 + normal(S) * .0011 * D.choque - (E.juros - .105) * .006, -.002, .022);
  E.juros = lim(E.juros + ((.065 + E.infl * 12 * .95) - E.juros) * .1 + normal(S) * .002, .03, .3);
  const u = Math.round(a * 400), v = Math.round(E.juros * 400); if (Math.abs(v - (E.jn ?? u)) >= 4) { noticia(S, v > (E.jn ?? u) ? 'Juros sobem' : 'Juros caem', `A taxa básica foi a ${(E.juros * 100).toFixed(1).replace('.', ',')}% ao ano. ${v > (E.jn ?? u) ? 'Crédito mais caro e imóveis mais lentos.' : 'Crédito mais barato e imóveis aquecidos.'}`, v > (E.jn ?? u) ? -1 : 1); E.jn = v }
  for (const g in SEGS) for (let i = 0; i < 3; i++) {
    const r = S.rivais[g][i], meu = S.emp.filter(e => e.seg === g), pot = meu.reduce((x, e) => x + e.fama / 100 * .3, 0);
    if (r.volta) { if (S.dia >= r.volta) { S.rivais[g][i] = novoRival(S, g); if (meu.length) noticia(S, 'Novo concorrente em ' + SEGS[g].curto, `${S.rivais[g][i].nome} chega disputando clientes.`, -1) } continue }
    r.forca = lim(r.forca + normal(S) * .025 + (Math.min(.68, .47 + pot * .25) - r.forca) * .05 + (E.conf < -.1 ? -.008 : 0), .08, .95);
    r.preco = lim(r.preco + (1 - r.preco) * .12 + normal(S) * .012, .8, 1.18);
    if (r.forca < .14) { r.volta = S.dia + 360; noticia(S, `${r.nome} fecha as portas`, 'Sobra espaço no mercado para quem ficou.', meu.length ? 1 : 0) }
  }
  E.hist.push({ d: S.dia, infl: E.infl, juros: E.juros, conf: E.conf, bolsa: E.bolsa, mat: { ...E.mat } }); if (E.hist.length > 60) E.hist.shift();
  S.mods = S.mods.filter(m => m.ate > S.dia);
}
