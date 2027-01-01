// Jogadores simulados, usados para equilibrar o jogo. Cada um segue uma estratégia diferente.
import { novoJogo, passaDia, agir, custoRival } from '../motor/jogo.js';
import * as M from '../motor/empresa.js';
import * as P from '../motor/patrimonio.js';
import { SEGS, NIVEIS, AUTO, K } from '../motor/dados.js';
import { DECISOES } from '../motor/eventos.js';
export function cuidar(S, e, { otim = true } = {}) {
  const s = SEGS[e.seg];
  if (s.estoque && !e.auto.compras && M.diasEstoque(S, e) < 5 && !e.ped.length) { const d = e.seg === 'rest' ? 8 : 15; if (!agir(S, 'estoque', { id: e.id, dias: d }).ok) agir(S, 'estoque', { id: e.id, dias: d, prazo: 1 }) }
  if (S.dia % 15 === 0) { const i = M.ideal(S, e); if (i !== e.func && e.ger < 2) agir(S, 'contratar', { id: e.id, n: i - e.func }) }
  if (!otim || S.dia % 30 !== 7) return;
  if (e.negAte <= S.dia) agir(S, 'negociar', { id: e.id, tom: 'firme' });
  let b = e.preco, L = -Infinity; for (let q = .9; q < 1.3; q += .03) { const x = M.previsao(S, e, { preco: q }).lucro * (1 - Math.max(0, q - 1.06) * .8); if (x > L) { L = x; b = q } } if (e.ger < 3) agir(S, 'preco', { id: e.id, v: b });
  const m2 = e.porte >= 2 || e.hist.length > 3 ? 2 : 1; if (e.mkt !== m2) agir(S, 'mkt', { id: e.id, v: m2 });
  for (const k of ['compras', 'gestao', 'producao']) if (!e.auto[k] && S.caixa > M.custoAuto(S, e, k) * 2.5 + folga(S)) agir(S, 'automatizar', { id: e.id, k });
  if (!e.ger && (e.porte >= 2 || M.semDono(S, e))) agir(S, 'gerente', { id: e.id, v: e.porte > 1 ? 2 : 1 });
}
const folga = S => P.contasDoMes(S) + S.emp.reduce((a, e) => a + e.func * M.salario(S, e) + M.fixo(S, e) + M.verbaMkt(S, e), 0) * .7 + 700;
/* aperto de caixa: crédito primeiro, depois vende a pior empresa */
function socorro(S) { if (S.neg < 3) return; const c = P.credito(S), v = -S.caixa * 1.3 + 500; if (c.inv.max > v) agir(S, 'emprestimo', { tipo: 'inv', v, n: 36 }); else if (c.giro.max > v) agir(S, 'emprestimo', { tipo: 'giro', v, n: 24 }); else if (S.neg > 15 && S.emp.length > 1) agir(S, 'vender', { id: [...S.emp].sort((a, b) => M.lucroMedio(a) / a.cap - M.lucroMedio(b) / b.cap)[0].id }); else if (S.neg > 30) agir(S, 'recuperacao') }
export function crescer(S, { alav = 0, segs = null, max = 99 } = {}) {
  socorro(S);
  if (S.dia % 10) return;
  const ok = g => !segs || segs.includes(g);
  const op = []; const cx = S.caixa - folga(S);
  for (const e of S.emp) if (!e.obra && e.hist.length > 1 && M.lucroMedio(e) > 0) { op.push([M.lucroMedio(e) / e.cap * .9, M.custoPorte(S, e), () => agir(S, 'ampliar', { id: e.id })]); if (e.filiais < NIVEIS[S.nivel - 1].filiais) op.push([M.lucroMedio(e) / e.cap * .85, M.custoFilial(S, e), () => agir(S, 'filial', { id: e.id })]) }
  if (S.emp.length < Math.min(max, NIVEIS[S.nivel - 1].max)) for (const g in SEGS) if (ok(g) && SEGS[g].nivel <= S.nivel) { const n = S.emp.filter(e => e.seg === g).length; if (!n) op.push([.13 * (S.nivel - SEGS[g].nivel < 2 ? 1 : .1), M.custoAbrir(S, g) * 1.3, () => agir(S, 'abrir', { seg: g })]) }
  if (S.emp.length < NIVEIS[S.nivel - 1].max) S.ofEmp.forEach((o, i) => { if (ok(o.e.seg) && SEGS[o.e.seg].nivel <= S.nivel && M.lucroMedio(o.e) > 0 && o.preco < cx) op.push([M.lucroMedio(o.e) / o.preco, o.preco, () => agir(S, 'comprarEmpresa', { i })]) });
  const pode = cx + (alav ? P.credito(S).inv.max * alav : 0);
  const b = op.filter(o => o[1] < pode && o[1] < Math.max(5000, P.patrimonio(S).total) * .8).sort((a, b) => b[0] - a[0])[0];
  if (b && b[0] > .02) { if (b[1] > cx) agir(S, 'emprestimo', { tipo: 'inv', v: Math.max(500, b[1] - cx), n: 36 }); b[2]() }
}
export const ROBOS = {
  parado: { ini: S => agir(S, 'abrir', { seg: 'rest' }), dia() {} },
  descuidado: { ini: S => agir(S, 'abrir', { seg: 'rest' }), dia(S) { for (const e of S.emp) if (M.diasEstoque(S, e) < 2 && SEGS[e.seg].estoque && !e.ped.length) agir(S, 'estoque', { id: e.id, dias: 30 }); if (S.dia % 30 === 0) for (const e of S.emp) if (!e.obra) agir(S, 'ampliar', { id: e.id }) } },
  ganancioso: { ini: S => agir(S, 'abrir', { seg: 'tech' }), dia(S) { for (const e of S.emp) { e.seg && cuidar(S, e, { otim: false }); if (!e.obra) { const c = M.custoPorte(S, e), m = P.credito(S); if (c > S.caixa && m.giro.max > 500) agir(S, 'emprestimo', { tipo: 'giro', v: m.giro.max, n: 6 }); agir(S, 'ampliar', { id: e.id }) } } if (S.dia % 20 === 0) for (const g in SEGS) agir(S, 'abrir', { seg: g }) } },
  prudente: { ini: S => agir(S, 'abrir', { seg: 'ferr' }), dia(S) { S.emp.forEach(e => cuidar(S, e)); crescer(S) } },
  delivery: { ini: S => agir(S, 'abrir', { seg: 'rest' }), dia(S) { S.emp.forEach(e => cuidar(S, e)); crescer(S, { alav: .4 }) } },
  tecnologia: { ini: S => agir(S, 'abrir', { seg: 'tech' }), dia(S) { S.emp.forEach(e => cuidar(S, e)); crescer(S, { alav: .4 }) } },
  focado: { ini: S => agir(S, 'abrir', { seg: 'ferr' }), dia(S) { S.emp.forEach(e => cuidar(S, e)); crescer(S, { segs: ['ferr', 'ind', 'trans'], alav: .5 }) } },
};
export function simula(nome, semente, anos = 20, dif = 'normal') {
  const S = novoJogo({ semente, perfil: 'gestao', dif }), r = ROBOS[nome], marcos = {}; r.ini(S);
  while (!S.fim && S.dia < anos * 360) {
    if (S.dec) { const o = DECISOES[S.dec.id].op(S, S.dec); agir(S, 'decidir', { i: S.dec.id === 'proposta' ? 2 : S.dec.v > S.caixa ? o.length - 1 : 0 }) }
    passaDia(S); r.dia(S); marcos[S.nivel] ??= +(S.dia / 360).toFixed(1); if (S.nivel === 7) break;
  }
  return { S, marcos, pl: P.patrimonio(S).total };
}
