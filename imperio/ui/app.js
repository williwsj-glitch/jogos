// Liga o motor à tela: navegação, relógio, toques e salvamento.
import { novoJogo, passaDia, avanca, agir, VERSAO } from '../motor/jogo.js';
import { patrimonio } from '../motor/patrimonio.js'; import { dinheiro as R, dataTxt } from '../motor/util.js';
import * as T from './telas.js'; import { ic } from './icones.js';
const $ = q => document.querySelector(q), CH = 'imperio.jogo';
const guarda = { ler(k) { try { return localStorage.getItem(k) } catch { return null } }, por(k, v) { try { localStorage.setItem(k, v); return true } catch { return false } } };
let S = null, rota = 'inicio', vel = 1, rodando = false, relogio = 0, tocando = false, pendente = false, modal = '', conf = '', menu = true;
const u = { off: '', larg: innerWidth };
const valido = x => x && x.v === VERSAO && Array.isArray(x.emp) && Number.isFinite(x.caixa) && x.eco && x.rivais && x.ativos && Number.isFinite(x.dia);
const carrega = () => { for (const k of [CH, CH + '.copia']) try { const x = JSON.parse(guarda.ler(k)); if (valido(x)) return x } catch { } return null };
let falhou = 0; const salva = () => { if (!S) return; const ok = guarda.por(CH, JSON.stringify(S)); if (!ok && !falhou++) avisa('Não consegui salvar neste aparelho. Exporte o progresso em Ajustes.', 1) };
let tAv; function avisa(t, ruim) { const a = $('#aviso'); a.innerHTML = t ? `<p class="${ruim ? 'ruim' : ''}">${T.h(t)}</p>` : ''; clearTimeout(tAv); tAv = setTimeout(() => a.innerHTML = '', 4200) }
/* ---- desenho ---- */
function desenha() {
  if (tocando) { pendente = true; return } pendente = false; u.larg = innerWidth >= 1000 ? innerWidth - 216 : innerWidth;
  if (menu || !S) { $('#raiz').innerHTML = T.novo(u, S); $('#modal').innerHTML = ''; return }
  const p = patrimonio(S), base = rota.split('/')[0], g = Object.keys(T.GRUPO).find(k => T.GRUPO[k].includes(base)), nov = S.emp.some(e => T.alertas(S, e).length);
  if (!$('#topo')) $('#raiz').innerHTML = '<header id="topo"></header><main id="m"></main><nav id="doca" aria-label="Principal"></nav>';
  $('#topo').innerHTML = `<div><small>Caixa</small><b class="${S.caixa < 0 ? 'neg' : ''}">${R(S.caixa)}</b></div><div><small>Patrimônio</small><b>${R(p.total, 1)}</b></div><div><small>${dataTxt(S.dia).split(', ')[1]}</small><b>${dataTxt(S.dia).split(', ')[0]}</b></div>`;
  const tit = base === 'empresa' ? '' : `<h1 style="margin-bottom:10px">${T.TITULO[base]}</h1>`, sub = g ? `<div class="abas sub">${T.GRUPO[g].map(k => `<button data-ir="${k}" ${k === base ? 'aria-current="page"' : ''}>${T.TITULO[k]}</button>`).join('')}</div>` : '';
  const x0 = $('.abas')?.scrollLeft; $('#m').innerHTML = sub + (base === 'inicio' ? '' : tit) + (base === 'empresa' ? T.empresa(S, +rota.split('/')[1], u) : T[base](S, u)); if (x0 && $('.abas')) $('.abas').scrollLeft = x0;
  const nav = [['inicio', 'Início'], ['empresas', 'Empresas'], ['mercado', 'Mercado'], ['dinheiro', 'Dinheiro'], ['mais', 'Mais']], at = base === 'empresa' ? 'empresas' : g || base;
  $('#doca').innerHTML = `<div class="lado"><h1>Império</h1></div><div class="tempo"><button data-t="play" class="${rodando ? 'lig' : ''}" aria-label="${rodando ? 'Pausar' : 'Rodar o tempo'}">${rodando ? ic.pausa : ic.play}</button><button data-t="vel" aria-label="Velocidade ${vel}">${vel}x</button><button data-t="1">+Dia</button><button data-t="7">+Semana</button><button data-t="30">+Mês</button></div><div class="nav">${nav.map(([k, n]) => `<button data-ir="${k === 'dinheiro' ? 'banco' : k === 'mais' ? 'funcionarios' : k}" ${k === at ? 'aria-current="page"' : ''}>${ic[k]}${n}${k === 'empresas' && nov ? '<i class="pino"></i>' : ''}</button>`).join('')}</div><div class="lado">${Object.entries(T.TITULO).map(([k, n]) => `<button data-ir="${k}" ${k === base || (base === 'empresa' && k === 'empresas') ? 'aria-current="page"' : ''}>${ic[k]}${n}${k === 'empresas' && nov ? '<i class="pino"></i>' : ''}</button>`).join('')}</div>`;
  if (conf) { const b = [...document.querySelectorAll('[data-conf]')].find(b => chave(b) === conf); if (b) { b.textContent = b.dataset.conf; b.classList.add('conf') } }
  const M = S.fim ? 'fim' : S.dec ? 'dec' : S.subiu ? 'niv' : modal; if (M !== desenha.m || M === 'res') { desenha.m = M; if (M) avisa(''); $('#modal').innerHTML = M ? `<div class="fundo"><div class="folha" role="dialog" aria-modal="true">${M === 'fim' ? T.fim(S) : M === 'dec' ? T.decisao(S) : M === 'niv' ? T.subiu(S) : modalHtml()}</div></div>` : ''; $('#modal button')?.focus({ preventScroll: true }) }
}
function modalHtml() {
  if (modal === 'res') return `<h2>O que aconteceu</h2><p>${T.h(u.res)}</p><div class="op"><button class="pri" data-f="fecha">Continuar</button></div>`;
  if (modal === 'nome') return `<h2>Novo nome</h2><input id="campo" maxlength="24" aria-label="Nome da empresa" value="${T.h(S.emp.find(e => e.id === u.id)?.nome || '')}"><div class="op"><button class="pri" data-f="salvaNome">Salvar</button><button data-f="fecha">Cancelar</button></div>`;
  if (modal === 'importar') return `<h2>Importar progresso</h2><p>Escolha o arquivo exportado ou cole o texto. Isso substitui a partida atual.</p><input type="file" id="arq" accept=".json,application/json,text/plain" aria-label="Arquivo"><textarea id="campo" rows="4" style="margin-top:8px" aria-label="Texto exportado" placeholder="Ou cole aqui"></textarea><div class="op"><button class="pri" data-f="importa">Importar</button><button data-f="fecha">Cancelar</button></div>`;
  return '';
}
const chave = b => b.dataset.a + b.dataset.p + b.dataset.f, vai = r => { rota = r; conf = ''; history.pushState({ r }, '', '#' + r); desenha(); scrollTo(0, 0) };
/* ---- tempo ---- */
function para() { rodando = false; clearTimeout(relogio) }
function depois() { const t = S.parar; if (S.fim || S.dec || S.subiu) para(); else if (t) { para(); avisa(t) } }
function bate() { clearTimeout(relogio); if (!rodando || document.hidden) return; relogio = setTimeout(() => { if (!tocando) { passaDia(S); depois(); if (S.dia % 5 === 0 || S.parar) salva(); if (S.dia % 180 === 0) guarda.por(CH + '.copia', JSON.stringify(S)); desenha() } bate() }, [0, 900, 350, 110][vel]) }
function pula(n) { para(); const a = S.hist.length, d = avanca(S, n); salva(); if (S.dia % 180 < n) guarda.por(CH + '.copia', JSON.stringify(S)); depois(); if (!S.parar && S.hist.length > a) { const h = S.hist.at(-1); avisa(`Mês fechado. ${h.lucro < 0 ? 'Prejuízo' : 'Lucro'} de ${R(Math.abs(h.lucro))}.`, h.lucro < 0) } desenha(); return d }
/* ---- ações da tela ---- */
const F = {
  comecar() { S = novoJogo({ perfil: u.perfil || 'vendas', dif: u.dif || 'normal', semente: Math.floor(Math.random() * 2 ** 31) }); menu = false; rota = 'inicio'; salva(); desenha(); scrollTo(0, 0) },
  continuar() { menu = false; desenha() }, fecha() { S.subiu = 0; modal = ''; desenha.m = null; salva(); desenha() },
  novo() { para(); if (S.fim) S = null; menu = true; desenha(); scrollTo(0, 0) },
  nome(b) { u.id = +b.dataset.id; modal = 'nome'; desenha() }, salvaNome() { const r = agir(S, 'nome', { id: u.id, nome: $('#campo').value }); if (r.ok) { modal = ''; salva() } avisa(r.msg, !r.ok); desenha() },
  async exportar() { const t = JSON.stringify(S), n = `imperio-ano-${Math.floor(S.dia / 360) + 1}.json`, a = new File([t], n, { type: 'application/json' }); try { if (navigator.canShare?.({ files: [a] })) { await navigator.share({ files: [a], title: 'Império' }); return } } catch (e) { if (e.name === 'AbortError') return } const l = document.createElement('a'); l.href = URL.createObjectURL(a); l.download = n; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); avisa('Arquivo exportado.') },
  importar() { modal = 'importar'; desenha() }, async importa() { const q = $('#arq').files[0]; let t = q ? await q.text() : $('#campo').value; try { const x = JSON.parse(t); if (!valido(x)) throw 0; if (S) guarda.por(CH + '.copia', JSON.stringify(S)); S = x; modal = ''; salva(); avisa('Progresso importado.') } catch { avisa('Esse arquivo não é um progresso do Império.', 1) } desenha() },
};
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.conf && conf !== chave(b)) { conf = chave(b); desenha(); return } conf = '';
  if (d.ir) return vai(d.ir); if (d.f) return F[d.f](b); if (d.u) { u[d.u] = d.v; return desenha() }
  if (d.t) { if (d.t === 'play') { rodando = !rodando; bate(); desenha() } else if (d.t === 'vel') { vel = vel % 3 + 1; bate(); desenha() } else pula(+d.t); return }
  if (d.dec) { const r = agir(S, 'decidir', { i: +d.dec }); u.res = r.msg; modal = 'res'; salva(); return desenha() }
  if (d.a) { const r = agir(S, d.a, JSON.parse(d.p)); if (r.msg) avisa(r.msg, !r.ok); salva(); if (r.ok && r.id) return vai('empresa/' + r.id); if (d.a === 'vender' && r.ok) return vai('empresas'); desenha() }
});
/* redesenhar no meio de um toque faria o botão perder o clique no iPhone */
addEventListener('pointerdown', () => tocando = true, true); const solta = () => setTimeout(() => { tocando = false; if (pendente) desenha() }, 30); addEventListener('pointerup', solta, true); addEventListener('pointercancel', solta, true);
addEventListener('popstate', e => { const h = location.hash.slice(1); rota = T.TITULO[h] || /^empresa\/\d+$/.test(h) ? h : 'inicio'; conf = ''; desenha() });
addEventListener('keydown', e => { if (e.target.matches('input,textarea') || !S || menu || $('#modal').innerHTML) return; if (e.key === ' ' && !e.target.matches('button')) { e.preventDefault(); rodando = !rodando; bate(); desenha() } });
document.addEventListener('visibilitychange', () => { if (document.hidden) salva(); else bate() }); addEventListener('pagehide', salva);
let larg = innerWidth; addEventListener('resize', () => { if (innerWidth !== larg) { larg = innerWidth; desenha() } });
/* ---- sem internet ---- */
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').then(() => navigator.serviceWorker.ready).then(() => { u.off = 'Pronto para jogar sem internet.'; const o = $('#off'); if (o) o.textContent = u.off }).catch(() => { u.off = navigator.onLine ? 'Este navegador não guarda o jogo para usar sem internet. No iPhone, use o Safari.' : 'Você está sem internet. O jogo continua funcionando.' });
try { navigator.storage?.persist?.() } catch { }
S = carrega(); menu = !S; const r0 = location.hash.slice(1); if (S && (T.TITULO[r0.split('/')[0]] || /^empresa\/\d+$/.test(r0))) rota = r0; desenha();
window.__imperio = { get S() { return S } };
