// Banco, patrimônio, ofertas do mercado e participações.
import { SEGS, IMOVEIS, CIDADES, NIVEIS, ATIVOS, DIFIC, K, VEICULOS } from './dados.js';
import { rnd, entre, um, lim, soma, normal, avisa, inteiro } from './util.js';
import { criaEmpresa, valor, ideal, previsao, necessario } from './empresa.js';
export const valorImovel = (S, i) => i.base * S.eco.imob;
export const parcela = l => { const i = l.tx / 12; return l.rest <= 0 ? 0 : l.saldo * i / (1 - Math.pow(1 + i, -l.rest)) };
export const dividas = S => soma(S.emprest, l => l.saldo);
export function patrimonio(S) {
  const r = { caixa: S.caixa, fixa: S.fixa, empresas: soma(S.emp, e => valor(S, e)), obras: soma(S.emp, e => e.obra ? e.obra.pago * .9 : 0) + soma(S.emp, e => soma(e.ped, p => p.c)), acoes: soma(Object.entries(S.cart), ([id, c]) => c.q * S.ativos[id].p), imoveis: soma(S.imov, i => valorImovel(S, i)), veiculos: soma(S.veic, v => v.v), partic: soma(S.part, p => p.valor * p.pct), dividas: -dividas(S) };
  r.total = soma(Object.values(r), x => x); return r;
}
export function prestigio(S) { return lim(soma(S.veic, v => VEICULOS.find(x => x.id === v.id).prest) + soma(S.imov.filter(i => i.uso === 'morar'), i => 4 + Math.log10(valorImovel(S, i) / 1e5 + 1) * 12), 0, 100) }
export const contasDoMes = S => soma(S.emp, e => e.pagar) + soma(S.emprest, parcela);
export const limiteEspecial = S => { const p = patrimonio(S); return Math.max(2500, (p.total - p.caixa - p.dividas) * .2, (S.hist.length ? S.hist[S.hist.length - 1].rec : 0) * .35) };
/** Linhas de crédito: limite e juros dependem do histórico e do patrimônio. */
export function credito(S) {
  const pl = Math.max(0, patrimonio(S).total), d = dividas(S), f = lim((S.score - 250) / 600, 0, 1.15), s = (1.55 - S.score / 1000) * DIFIC[S.dif].juros;
  return { giro: { nome: 'Capital de giro', txt: 'Rápido e caro. Para apertos curtos.', max: Math.max(0, 2500 * S.eco.ipc + pl * .45 * f - d), tx: S.eco.juros + .2 * s, prazos: [6, 12, 24] }, inv: { nome: 'Investimento', txt: 'Mais barato, para crescer. Exige patrimônio.', max: Math.max(0, pl * .95 * f - d), tx: S.eco.juros + .075 * s, prazos: [24, 36, 60] } };
}
export const taxaImob = S => S.eco.juros + .025 * (1.5 - S.score / 1000);
export function pega(S, nome, v, tx, n, x = {}) { S.emprest.push({ id: ++S.seq, nome, saldo: v, orig: v, tx, rest: n, ...x }) }
export function ofertas(S) {
  const n = S.nivel, pl = Math.max(5000, patrimonio(S).total);
  // imóveis na faixa do jogador
  S.ofImov = []; const fx = IMOVEIS.filter(i => i.p < Math.max(45000, pl * 2.5)), faixa = fx.slice(-6);
  for (let k = 0; k < 6; k++) { const t = um(S, faixa), q = entre(S, .78, 1.28); S.ofImov.push({ id: ++S.seq, tipo: t.tipo, cat: t.cat, m2: Math.round(t.m2 * entre(S, .85, 1.2)), onde: um(S, CIDADES), base: t.p * q, al: t.al * entre(S, .88, 1.14), preco: t.p * q * S.eco.imob * entre(S, .9, 1.13) }) }
  // empresas à venda
  S.ofEmp = []; const segs = Object.keys(SEGS).filter(g => SEGS[g].nivel <= n + 1);
  for (let k = 0; k < 5; k++) {
    const g = um(S, segs), s = SEGS[g]; let p = 1; while (p < 5 && s.inv * K[p] < pl * 1.3 && rnd(S) < .75) p++;
    if (s.inv * K[p - 1] > pl * 6 && k > 1) continue;
    const ruim = rnd(S) < .45, e = criaEmpresa(S, g, { porte: p, filiais: inteiro(S, 1, Math.min(3, n)), rep: ruim ? entre(S, 20, 40) : entre(S, 48, 70), fama: ruim ? entre(S, 15, 40) : entre(S, 42, 68), moral: ruim ? entre(S, 25, 45) : entre(S, 55, 75), preco: +entre(S, .9, 1.15).toFixed(2), forn: inteiro(S, 0, 2), ger: 0 });
    e.func = Math.max(1, Math.round(necessario(e) * (ruim ? entre(S, 1.1, 1.6) : entre(S, .8, 1))));
    const L = previsao(S, e).lucro; e.hist = [1, 2, 3, 4].map(() => ({ rec: previsao(S, e).rec, lucro: L * entre(S, .85, 1.15) }));
    const oculto = rnd(S) < .28 ? entre(S, .12, .4) : 0, v = valor(S, e);
    S.ofEmp.push({ e, ruim, preco: v * (ruim ? entre(S, .72, 1) : entre(S, .98, 1.28)), oculto: oculto * v, aud: 0 });
  }
  // sociedades
  S.ofPart = []; for (let k = 0; k < 3; k++) { const g = um(S, Object.keys(SEGS)), risco = entre(S, .004, .03), val = pl * entre(S, .5, 4) + 8000; S.ofPart.push({ id: ++S.seq, nome: um(S, SEGS[g].nomes) + ' ' + um(S, ['Participações', 'Ventures', 'S.A.', 'Holding']), seg: g, valor: val, pct: um(S, [.1, .15, .2, .3]), rend: entre(S, .004, .014), cres: risco * entre(S, .6, 1.5) + .004, risco }) }
}
export function mesPatrimonio(S) {
  let aluguel = 0, div = 0;
  for (const i of S.imov) {
    if (i.obra && S.dia >= i.obra) { i.obra = 0; i.base *= 1.95; i.cat = 'res'; i.tipo = 'Casa nova'; i.al = .005; i.uso = 'vazio'; avisa(S, 'bom', 'A construção no seu terreno ficou pronta. Já dá para alugar ou vender.', { para: 1 }) }
    if (i.uso === 'alugar') { if (i.ocup) { aluguel += valorImovel(S, i) * i.al; if (rnd(S) < .035) { i.ocup = 0; avisa(S, 'info', `O inquilino saiu: ${i.tipo}, ${i.onde}.`) } } else if (rnd(S) < .55 + S.eco.conf) i.ocup = 1 }
    const c = valorImovel(S, i) * (i.cat === 'ter' ? .0004 : .0009); S.caixa -= c; S.fluxo.outros -= c;
  }
  for (const a of ATIVOS) { const c = S.cart[a.id]; if (c && a.div) div += c.q * S.ativos[a.id].p * a.div / 12 }
  for (const v of S.veic) v.v *= .989;
  for (const p of [...S.part]) {
    p.valor *= 1 + p.cres + normal(S) * .02 + S.eco.conf * .03; div += p.valor * p.pct * p.rend;
    if (rnd(S) < p.risco * (S.eco.conf < -.1 ? 1.8 : 1) * .55) { S.part = S.part.filter(x => x !== p); avisa(S, 'ruim', `${p.nome} quebrou. Sua participação virou pó.`, { para: 1 }) }
    else if (rnd(S) < .012) { const g = p.valor * p.pct * entre(S, 1.25, 2.2); S.caixa += g; S.fluxo.invest += g; S.part = S.part.filter(x => x !== p); avisa(S, 'bom', `${p.nome} foi comprada por um grupo maior. Você recebeu a sua parte com ágio.`, { para: 1 }) }
  }
  S.caixa += aluguel + div; S.fluxo.alugueis += aluguel; S.fluxo.invest += div;
}
