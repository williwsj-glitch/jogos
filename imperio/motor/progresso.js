// Níveis, guia de objetivos, desafios com prazo e conquistas.
import { NIVEIS, SEGS } from './dados.js';
import { avisa, um, dinheiro, soma, rnd } from './util.js';
import { patrimonio, dividas } from './patrimonio.js';
import { lucro } from './empresa.js';
const pl = S => patrimonio(S).total, ult = S => S.hist[S.hist.length - 1] || { lucro: 0, rec: 0 };
export const GUIA = [
  ['abrir', 'Abra a sua primeira empresa', S => S.emp.length > 0 || S.stats.abertas > 0, 200, 'mercado'],
  ['mes', 'Feche o primeiro mês', S => S.dia >= 30, 200, 'inicio'],
  ['lucro', 'Feche um mês com lucro', S => S.hist.some(h => h.lucro > 0), 400, 'empresas'],
  ['forn', 'Negocie com um fornecedor', S => S.stats.negoc > 0, 300, 'empresas'],
  ['auto', 'Automatize uma operação', S => S.emp.some(e => Object.keys(e.auto).length), 500, 'empresas'],
  ['seg', 'Amplie ou abra uma filial', S => S.stats.obras > 0, 800, 'empresas'],
  ['duas', 'Tenha duas empresas', S => S.emp.length > 1, 1000, 'mercado'],
  ['ger', 'Contrate um gerente', S => S.emp.some(e => e.ger), 1500, 'funcionarios'],
  ['inv', 'Invista R$ 20 mil em renda fixa ou ações', S => S.fixa + soma(Object.entries(S.cart), ([i, c]) => c.q * S.ativos[i].p) >= 20000, 2000, 'investimentos'],
  ['imo', 'Compre um imóvel', S => S.imov.length > 0, 4000, 'patrimonio'],
  ['rival', 'Compre um concorrente', S => S.stats.rivais > 0, 20000, 'mercado'],
  ['tres', 'Atue em 3 segmentos', S => new Set(S.emp.map(e => e.seg)).size > 2, 40000, 'mercado'],
  ['milhao', 'Lucre R$ 1 milhão em um mês', S => ult(S).lucro >= 1e6, 300000, 'relatorios'],
];
export const CONQ = {
  primeiro: ['Portas abertas', 'Abrir a primeira empresa', S => S.stats.abertas > 0], azul: ['No azul', 'Fechar 3 meses seguidos com lucro', S => S.hist.length > 2 && S.hist.slice(-3).every(h => h.lucro > 0)],
  ano: ['Sobrevivente', 'Completar 1 ano', S => S.dia >= 360], cinco: ['Casca grossa', 'Completar 5 anos', S => S.dia >= 1800], dez: ['Uma década', 'Completar 10 anos', S => S.dia >= 3600],
  cem: ['Primeiros 100 mil', 'Patrimônio de R$ 100 mil', S => pl(S) >= 1e5], mi: ['Milionário', 'Patrimônio de R$ 1 milhão', S => pl(S) >= 1e6], cemmi: ['Nove dígitos', 'Patrimônio de R$ 100 milhões', S => pl(S) >= 1e8], bi: ['Império', 'Patrimônio de R$ 1 bilhão', S => pl(S) >= 1e9],
  semdiv: ['Sem dever nada', 'Patrimônio de R$ 500 mil sem dívida', S => pl(S) >= 5e5 && !S.emprest.length], alav: ['No fio da navalha', 'Dever mais de 45% do patrimônio e fechar no lucro', S => dividas(S) > pl(S) * .45 && pl(S) > 0 && ult(S).lucro > 0 && S.hist.length > 2],
  crise: ['Nadou contra a maré', 'Fechar um mês de crise com lucro', S => S.eco.fase === 'crise' && S.dia % 30 === 0 && ult(S).lucro > 0 && S.hist.length > 0], div5: ['Ovos em várias cestas', 'Atuar em 5 segmentos', S => new Set(S.emp.map(e => e.seg)).size > 4], todos: ['Dono de tudo', 'Atuar nos 10 segmentos', S => new Set(S.emp.map(e => e.seg)).size > 9],
  vira: ['Médico de empresas', 'Comprar uma empresa no prejuízo e fazê-la lucrar', S => S.emp.some(e => e.resgate && e.hist.length > e.resgate + 1 && e.hist.slice(-2).every(h => h.lucro > 0))], venda: ['Bom negócio', 'Vender uma empresa', S => S.stats.vendidas > 0], rival: ['Se não pode vencer, compre', 'Comprar um concorrente', S => S.stats.rivais > 0], mono: ['Dono do pedaço', 'Comprar 3 concorrentes', S => S.stats.rivais > 2],
  gente: ['Grande empregador', 'Ter 100 funcionários', S => soma(S.emp, e => e.func) >= 100], mil: ['Sustento de mil famílias', 'Ter 1.000 funcionários', S => soma(S.emp, e => e.func) >= 1000], amado: ['Querido da cidade', 'Empresa com reputação 85', S => S.emp.some(e => e.rep >= 85)], senhorio: ['Senhorio', 'Ter 5 imóveis alugados', S => S.imov.filter(i => i.uso === 'alugar' && i.ocup).length > 4], jato: ['Nas nuvens', 'Comprar o jato', S => S.veic.some(v => v.id === 'jato')], volta: ['Fênix', 'Passar de R$ 100 mil depois da recuperação judicial', S => S.rj && pl(S) > 1e5],
};
const DES = {
  lucro: { cria: S => ({ meta: Math.max(800, Math.round(Math.max(ult(S).lucro * 1.35, pl(S) * .03) / 100) * 100) }), txt: d => `Lucre ${dinheiro(d.meta)} em um único mês`, ok: (S, d) => S.hist.length && ult(S).d > d.ini && ult(S).lucro >= d.meta },
  rep: { cria: () => ({ meta: 62 }), txt: d => `Leve uma empresa a ${d.meta} de reputação`, ok: (S, d) => S.emp.some(e => e.rep >= d.meta && e.criada < S.dia - 20), se: S => S.emp.length && !S.emp.some(e => e.rep > 58) },
  caixa: { cria: S => ({ meta: Math.round(Math.max(3000, pl(S) * .35) / 500) * 500 }), txt: d => `Junte ${dinheiro(d.meta)} em caixa`, ok: (S, d) => S.caixa >= d.meta, se: S => S.caixa < pl(S) * .2 },
  desp: { cria: S => ({ meta: Math.round(dividas(S) * .5) }), txt: d => `Reduza as dívidas para ${dinheiro(d.meta)}`, ok: (S, d) => dividas(S) <= d.meta, se: S => dividas(S) > 3000 },
  vend: { cria: S => ({ meta: Math.round(Math.max(5000, ult(S).rec * 1.25) / 500) * 500 }), txt: d => `Fature ${dinheiro(d.meta)} em um mês`, ok: (S, d) => S.hist.length && ult(S).d > d.ini && ult(S).rec >= d.meta },
};
export const textoDesafio = d => DES[d.t].txt(d);
export function requisitos(S) { const n = NIVEIS[S.nivel]; return n ? { nome: n.nome, pl: n.pl, falta: pl(S) / n.pl, req: n.reqTxt, ok: n.req(S), segs: Object.values(SEGS).filter(s => s.nivel === S.nivel + 1).map(s => s.nome) } : null }
export function progressoDia(S) {
  const n = NIVEIS[S.nivel];
  if (n && S.dia % 3 === 0 && pl(S) >= n.pl && n.req(S)) { S.nivel++; S.caixa += n.bonus; S.fluxo.outros += n.bonus; S.subiu = S.nivel; S.parar = 'nivel'; avisa(S, 'bom', `Novo nível: ${n.nome}.`) }
  const g = GUIA.find(g => !S.guia.includes(g[0])); if (g && g[2](S)) { S.guia.push(g[0]); const b = g[3]; S.caixa += b; S.fluxo.outros += b; avisa(S, 'bom', `Objetivo cumprido: ${g[1]}. Prêmio de ${dinheiro(b)}.`) }
  if (S.dia % 5 === 0) for (const k in CONQ) if (!S.conq[k] && CONQ[k][2](S)) { S.conq[k] = S.dia || 1; avisa(S, 'bom', `Conquista: ${CONQ[k][0]}.`) }
  for (const d of [...S.desaf]) { if (DES[d.t].ok(S, d)) { S.desaf = S.desaf.filter(x => x !== d); S.caixa += d.premio; S.fluxo.outros += d.premio; S.stats.desaf++; S.score = Math.min(1000, S.score + 10); avisa(S, 'bom', `Desafio vencido: ${textoDesafio(d)}. Prêmio de ${dinheiro(d.premio)}.`) } else if (S.dia >= d.ate) { S.desaf = S.desaf.filter(x => x !== d); avisa(S, 'info', `Desafio expirou: ${textoDesafio(d)}.`) } }
  if (S.dia % 30 === 5 && S.dia > 60 && S.desaf.length < 2 && S.emp.length) { const k = Object.keys(DES).filter(k => !S.desaf.some(d => d.t === k) && (!DES[k].se || DES[k].se(S))), t = um(S, k); S.desaf.push({ t, ini: S.dia, ate: S.dia + 150, premio: Math.round(Math.max(400, pl(S) * .015) / 100) * 100, ...DES[t].cria(S) }) }
}
