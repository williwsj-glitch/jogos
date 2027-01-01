// Uma empresa: demanda, capacidade, estoque, equipe, resultado do dia e valor.
import { SEGS, K, FORN, MKT, GER, AUTO } from './dados.js';
import { rnd, entre, normal, lim, soma, avisa, inteiro } from './util.js';
import { climaSeg, custoMat, pressao, precoRival, modo } from './economia.js';
export const esc = e => K[e.porte - 1];
const ADM = [0, .02, .04, .055, .065, .075];
export const custoAbrir = (S, g, porte = 1) => SEGS[g].inv * K[porte - 1] * S.eco.ipc;
export function criaEmpresa(S, g, x = {}) {
  const s = SEGS[g], e = { id: ++S.seq, seg: g, nome: x.nome || s.nomes[Math.floor(rnd(S) * s.nomes.length)], porte: 1, filiais: 1, preco: 1, forn: 1, desc: 0, descAte: 0, negAte: 0, func: 0, salm: 1, moral: 68, rep: 50, fama: s.marca ? 50 : 34, mkt: 1, ger: 0, auto: {}, estq: 0, cmed: 0, ped: [], alvoEst: 15, pagar: 0, cap: 0, imovel: 0, obra: null, venda: 0, criada: S.dia, mes: zero(), hist: [], falta: 0, ...x };
  if (!e.func) e.func = Math.max(1, Math.round(necessario(e)));
  if (!e.cap) e.cap = s.inv * esc(e) * e.filiais;
  if (s.estoque && !e.estq) { e.estq = vendaNormal(S, e) * 9; e.cmed = custoUnit(S, e) }
  return e;
}
export const zero = () => ({ rec: 0, cmv: 0, sal: 0, fixo: 0, mkt: 0, adm: 0, imp: 0, perda: 0, ger: 0, extra: 0, un: 0, perdidas: 0 });
export const lucro = m => m.rec - m.cmv - m.sal - m.fixo - m.mkt - m.adm - m.imp - m.perda - m.ger + m.extra;
/** Quanto o mercado ainda absorve: muitas unidades no mesmo segmento dividem clientes. */
export function saturacao(S, g) { const u = soma(S.emp.filter(e => e.seg === g), e => K[e.porte - 1] * e.filiais); return 1 / (1 + u / (SEGS[g].mercado * (1 + .04 * S.dia / 360))) }
export const receitaRef = e => SEGS[e.seg].rec * Math.pow(esc(e), .98) * e.filiais; // por mês, sem inflação
export const vendaNormal = (S, e) => receitaRef(e) / SEGS[e.seg].ticket / 30;
export const necessario = e => SEGS[e.seg].func * Math.pow(esc(e), SEGS[e.seg].ee || .84) * e.filiais * (e.auto.producao ? .82 : 1);
const fFama = (e, fama) => SEGS[e.seg].rede ? .3 + .00028 * fama * fama : .45 + .011 * fama;
export const ticket = (S, e) => SEGS[e.seg].ticket * S.eco.ipc;
export function custoUnit(S, e) {
  const s = SEGS[e.seg], log = (S.veic.some(v => v.id === 'moto') && (e.seg === 'rest' || e.seg === 'ferr') ? .99 : 1) * (S.veic.some(v => v.id === 'util') && ['rest', 'ferr', 'merc'].includes(e.seg) ? .99 : 1);
  return ticket(S, e) * s.cv * custoMat(S, e.seg) * FORN[e.forn].custo * (1 - (e.descAte > S.dia ? e.desc : 0)) * (e.auto.gestao ? .96 : 1) * (S.perfil === 'nego' ? .975 : 1) * log;
}
export function demanda(S, e, x = {}) {
  const s = SEGS[e.seg], p = x.preco ?? e.preco, fama = x.fama ?? e.fama;
  return vendaNormal(S, e) * climaSeg(S, e.seg, x.mes) * fFama(e, fama) * (.6 + .008 * e.rep) * Math.exp(-s.el * (p / precoRival(S, e.seg) - 1)) / pressao(S, e.seg) * (x.sat ?? saturacao(S, e.seg)) * modo(S, 'emp:' + e.id, 'dem');
}
/** Empresas sem gerente além da 2ª ficam sem a atenção do dono. */
export const semDono = (S, e) => !e.ger && S.emp.filter(x => !x.ger).indexOf(e) > 1;
export function produtividade(S, e) { return (.72 + .0041 * e.moral) * (1 + (GER[e.ger] ? GER[e.ger].cap : 0)) * (S.perfil === 'gestao' ? 1.08 : 1) * (semDono(S, e) ? .78 : 1) * modo(S, 'emp:' + e.id, 'cap') }
export const capacidade = (S, e, func = e.func) => vendaNormal(S, e) * Math.min(1.75, 1.25 * func / necessario(e) * produtividade(S, e)) * (e.obra ? .85 : 1);
export const salario = (S, e) => SEGS[e.seg].sal * S.eco.ipc * e.salm * (1 + .05 * (e.porte - 1));
export const custoGer = (S, e, g = e.ger) => g ? GER[g].base * S.eco.ipc + GER[g].pct * receitaRef(e) * S.eco.ipc : 0;
export const fixo = (S, e) => SEGS[e.seg].fixo * Math.pow(esc(e), .97) * e.filiais * S.eco.ipc * (e.imovel ? .35 : 1);
export const verbaMkt = (S, e, m = e.mkt) => MKT[m].pct * receitaRef(e) * S.eco.ipc;
export const aliquota = rec => .06 + .06 * lim(Math.log10(Math.max(1, rec / 30000)) / 3, 0, 1);
/** Tamanho de equipe que dá mais lucro com a demanda atual. */
export function ideal(S, e) {
  const d = demanda(S, e), por = vendaNormal(S, e) * 1.25 * produtividade(S, e) / necessario(e), n = Math.max(1, Math.ceil(Math.min(d * 1.04, vendaNormal(S, e) * 1.75) / por));
  return n > 1 && n < 12 && previsao(S, e, { func: n - 1 }).lucro > previsao(S, e, { func: n }).lucro ? n - 1 : n;
}
/** Previsão de um mês com as decisões atuais (ou com as mudanças de x). */
export function previsao(S, e, x = {}) {
  const f = { ...e, ...x }, s = SEGS[e.seg], m = MKT[f.mkt].alvo * (S.perfil === 'vendas' ? 1.15 : 1), fama = lim(x.fama ?? (x.mkt !== undefined ? e.fama + (m - e.fama) * .5 : e.fama), 0, 100);
  const dem = demanda(S, f, { fama, preco: f.preco }), cap = vendaNormal(S, f) * Math.min(1.75, 1.25 * f.func / necessario(f) * produtividade(S, e)), v = Math.min(dem, cap), p = ticket(S, f) * f.preco, rec = v * p * 30;
  const r = { dem, cap, v, rec, cmv: v * 30 * custoUnit(S, f), sal: f.func * salario(S, f), fixo: fixo(S, f), mkt: verbaMkt(S, f), adm: rec * ADM[f.porte - 1], ger: custoGer(S, f), imp: rec * aliquota(rec), perda: s.estoque ? s.perda * Math.min(f.alvoEst, 15) * .55 * v * custoUnit(S, f) * 30 : 0 };
  r.lucro = rec - r.cmv - r.sal - r.fixo - r.mkt - r.adm - r.ger - r.imp - r.perda; return r;
}
export function lucroMedio(e) { const h = e.hist.slice(-4); return h.length ? soma(h, x => x.lucro) / h.length : 0 }
export function valor(S, e) {
  const s = SEGS[e.seg], h = e.hist.length, L = lucroMedio(e) * 12, peso = Math.min(1, h / 4);
  return Math.max(0, e.cap * S.eco.ipc * .58 + e.estq * e.cmed * .8 + Math.max(0, L) * s.mult * (.7 + e.rep / 167) * peso * lim(1 + S.eco.conf * 1.2, .6, 1.2) - e.pagar);
}
/** Compra para n dias. A prazo, custa 4% a mais e vence no fim do mês. */
export function compraEstoque(S, e, dias, prazo = 0) {
  const d = Math.min(demanda(S, e), capacidade(S, e)), q = Math.max(0, d * dias), c = q * custoUnit(S, e) * (prazo ? 1.04 : 1), f = FORN[e.forn];
  const tarde = rnd(S) > f.conf ? inteiro(S, 2, 6) : 0; e.ped.push({ q, c, d: S.dia + f.prazo + tarde }); if (prazo) e.pagar += c; else { S.caixa -= c; S.fluxo.compras -= c } return c;
}
export const diasEstoque = (S, e) => e.estq / Math.max(.01, Math.min(demanda(S, e), capacidade(S, e)));
/** Um dia de funcionamento. Salários, aluguel e impostos ficam em "a pagar" até o fim do mês. */
export function diaEmpresa(S, e) {
  const s = SEGS[e.seg], m = e.mes;
  if (e.obra && S.dia >= e.obra.ate) { const o = e.obra; e.obra = null; if (o.t === 'porte') { e.porte++; e.fama *= .78 } else { e.filiais++; e.fama *= 1 - .3 / e.filiais } e.cap += o.cap; avisa(S, 'bom', `${e.nome}: ${o.t === 'porte' ? 'ampliação pronta' : 'nova filial aberta'}. Confira se a equipe dá conta.`, { emp: e.id, para: 1 }) }
  for (const p of e.ped.filter(p => p.d <= S.dia)) { e.cmed = (e.estq * e.cmed + p.c) / Math.max(.0001, e.estq + p.q); e.estq += p.q } e.ped = e.ped.filter(p => p.d > S.dia);
  const sem = [1, .96, .98, 1, 1.04, 1.1, .92][S.dia % 7], dem = demanda(S, e) * sem * (1 + normal(S) * .09), cap = capacidade(S, e);
  let v = Math.max(0, Math.min(dem, cap)), fura = 0;
  if (s.estoque && v > e.estq) { fura = 1 - e.estq / v; v = e.estq }
  const p = ticket(S, e) * e.preco, rec = v * p, cmv = v * (s.estoque ? e.cmed : custoUnit(S, e));
  m.un += v; m.perdidas += Math.max(0, dem - v); m.rec += rec; m.cmv += cmv; S.caixa += rec; S.fluxo.vendas += rec;
  if (s.estoque) { e.estq -= v; const l = e.estq * s.perda; e.estq -= l; m.perda += l * e.cmed } else { S.caixa -= cmv; S.fluxo.compras -= cmv }
  const sal = e.func * salario(S, e) / 30, fx = fixo(S, e) / 30, mk = verbaMkt(S, e) / 30, adm = rec * ADM[e.porte - 1], ger = custoGer(S, e) / 30, imp = rec * aliquota(m.rec / Math.max(1, S.dia % 30 + 1) * 30);
  m.sal += sal; m.fixo += fx; m.mkt += mk; m.adm += adm; m.ger += ger; m.imp += imp; e.pagar += sal + fx + mk + adm + ger + imp;
  // o que muda devagar
  const aperto = dem / Math.max(.01, cap), alvoM = lim(62 + (e.salm - 1) * 110 - Math.max(0, aperto - .95) * 45 + (GER[e.ger] ? GER[e.ger].moral : 0) + S.eco.conf * -12, 5, 98);
  e.moral += (alvoM - e.moral) * .02;
  const alvoR = lim(52 + FORN[e.forn].qual + (e.moral - 62) * .35 - fura * 55 - lim(aperto - 1, 0, .6) * 55 - (e.preco / precoRival(S, e.seg) - 1) * 45 - (semDono(S, e) ? 14 : 0) + (S.prest || 0) * .05, 4, 97);
  e.rep += (alvoR - e.rep) * .013;
  e.fama += (Math.min(98, MKT[e.mkt].alvo * (S.perfil === 'vendas' ? 1.15 : 1) + (e.rep - 50) * .25 + (s.marca ? 8 : 0)) - e.fama) * .0135;
  if (e.moral < 42 && e.func > 1 && rnd(S) < (42 - e.moral) * .0016) { const n = Math.max(1, Math.round(e.func * .06)); e.func -= n; avisa(S, 'ruim', `${e.nome}: ${n === 1 ? '1 pessoa pediu' : n + ' pessoas pediram'} demissão. A equipe está desanimada.`, { emp: e.id }) }
  if (s.estoque) {
    if (e.auto.compras && diasEstoque(S, e) + soma(e.ped, p => p.q) / Math.max(.01, Math.min(dem, cap)) < Math.max(4, e.alvoEst * .45)) { const falta = e.alvoEst - diasEstoque(S, e); if (falta > 0) { const c = Math.min(dem, cap) * falta * custoUnit(S, e); if (S.caixa > c * 1.2) compraEstoque(S, e, falta); else if (S.neg < 20) compraEstoque(S, e, Math.min(falta, 10), 1) } }
    if (fura > .25) { if (!e.falta) avisa(S, 'ruim', `${e.nome} ficou sem estoque e está perdendo vendas.`, { emp: e.id, para: !e.ped.length }); e.falta = 1 } else if (!fura) e.falta = 0;
  }
  if (e.ger >= 2 && S.dia % 10 === 0) { const i = ideal(S, e); if (Math.abs(i - e.func) > e.func * .06) { const a = e.func; e.func += Math.sign(i - a) * Math.max(1, Math.round(Math.abs(i - a) * .6)); if (e.func < a) { const r = (a - e.func) * salario(S, e) * .8; S.caixa -= r; S.fluxo.outros -= r; m.extra -= r } } }
  if (e.ger >= 3 && S.dia % 15 === 0) { let b = e.preco, L = -Infinity; for (const q of [e.preco - .02, e.preco, e.preco + .02]) { const r = previsao(S, e, { preco: lim(q, .6, 1.6) }).lucro; if (r > L) { L = r; b = lim(q, .6, 1.6) } } e.preco = +b.toFixed(2) }
}
export const custoPorte = (S, e) => e.porte >= K.length ? Infinity : SEGS[e.seg].inv * (K[e.porte] - K[e.porte - 1]) * e.filiais * S.eco.ipc * .95;
export const custoFilial = (S, e) => SEGS[e.seg].inv * esc(e) * S.eco.ipc * .88;
export const custoAuto = (S, e, k) => AUTO[k].pct * SEGS[e.seg].inv * esc(e) * e.filiais * S.eco.ipc;
