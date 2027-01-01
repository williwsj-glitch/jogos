// Tabelas do jogo. Valores mensais, no porte 1 e com índice de preços = 1.
export const K = [1, 4, 16, 60, 220, 800];
export const PORTES = ['Micro', 'Pequena', 'Média', 'Grande', 'Nacional', 'Gigante'];
// inv: investimento · rec: receita em mês normal · cv: custo variável · func/sal: equipe · fixo: aluguel e contas
// ee: quanto a equipe cresce com o porte
// el: sensibilidade ao preço · sens: sensibilidade à economia · juros: sensibilidade aos juros · mult: múltiplo de venda
export const SEGS = {
  rest: { nome: 'Restaurante e delivery', curto: 'Delivery', nivel: 1, inv: 3500, rec: 7700, ticket: 38, cv: .44, func: 1, sal: 1500, fixo: 550, el: 2.1, sens: .5, juros: 0, mult: 1.5, mercado: 2600, estoque: 1, perda: .02, mat: { alimentos: .8, energia: .2 }, saz: [.95, .96, .98, 1, 1.02, 1.06, 1.05, 1, .98, .98, 1, 1.05], txt: 'Retorno rápido, mas estoque estraga e a concorrência é forte.', nomes: ['Sabor da Serra', 'Panela Quente', 'Brasa 12', 'Cantina do Vale', 'Forno Alto', 'Tempero Bom'] },
  ferr: { nome: 'Loja de ferramentas', curto: 'Ferramentas', nivel: 1, inv: 4200, rec: 8500, ticket: 95, cv: .58, func: 1, sal: 1500, fixo: 450, el: 1.9, sens: .7, juros: .3, mult: 1.6, mercado: 2400, estoque: 1, perda: .0005, mat: { aco: .8, combustivel: .2 }, saz: [.92, .95, 1.02, 1.02, 1, .97, .98, 1.03, 1.05, 1.05, 1.02, .99], txt: 'Mais estável. O estoque não estraga e dá para comprar em baixa.', nomes: ['Ponto do Aço', 'Casa da Chave', 'Martelo Forte', 'Ferragens Pinheiro', 'Oficina Certa', 'Bigorna'] },
  tech: { nome: 'Empresa de tecnologia', curto: 'Tecnologia', nivel: 1, inv: 2600, rec: 5300, ticket: 420, ee: .985, cv: .14, func: 1, sal: 3100, fixo: 250, el: 1.5, sens: 1, juros: .6, mult: 3.2, mercado: 16000, estoque: 0, perda: 0, mat: { energia: 1 }, saz: [.9, .95, 1.03, 1.02, 1.02, 1, .98, 1.02, 1.03, 1.03, 1.04, .98], txt: 'Barata para abrir e vale muito na venda. A folha é pesada e a receita oscila.', nomes: ['Pixel Sul', 'Nuvem 9', 'Código Aberto', 'Bitola', 'Faísca Digital', 'Loop'] },
  merc: { nome: 'Supermercado', curto: 'Supermercado', nivel: 2, inv: 45000, rec: 94000, ticket: 64, cv: .695, func: 5, sal: 1700, fixo: 4200, el: 2.5, sens: .25, juros: 0, mult: 1.5, mercado: 1100, estoque: 1, perda: .01, mat: { alimentos: .85, combustivel: .15 }, saz: [.97, .96, .98, 1.01, .99, .99, .99, .99, .98, 1, 1.02, 1.14], txt: 'Vende muito e ganha pouco por venda. Quase não sente crise.', nomes: ['Mercado Araucária', 'Super Vizinho', 'Cesta Cheia', 'Empório Central', 'Bom Carrinho', 'Feira Fixa'] },
  mob: { nome: 'Mobilidade urbana', curto: 'Mobilidade', nivel: 2, inv: 36000, rec: 31000, ticket: 17, cv: .55, func: 2, sal: 2500, fixo: 1500, el: 2.3, sens: .6, juros: 0, mult: 2.6, mercado: 2200, estoque: 0, perda: 0, mat: { combustivel: 1 }, saz: [.96, 1, 1, 1, 1.02, 1.03, 1.02, .99, .98, .99, 1, 1.03], rede: 1, txt: 'Demora a pegar. Quando a marca fica conhecida, a demanda dispara.', nomes: ['Vai Já', 'Rota Viva', 'Carona 24', 'Zumm', 'Trilho', 'Chega Mais'] },
  trans: { nome: 'Transportadora', curto: 'Transportes', nivel: 2, inv: 60000, rec: 39000, ticket: 650, cv: .42, func: 3, sal: 2600, fixo: 3000, el: 1.8, sens: .9, juros: .2, mult: 1.7, mercado: 1100, estoque: 0, perda: 0, mat: { combustivel: 1 }, saz: [.94, .96, 1.04, 1.04, 1, .98, .98, 1, 1.02, 1.03, 1.05, 1], txt: 'Boa margem com diesel barato. Sofre quando o combustível sobe.', nomes: ['Serra Cargas', 'Rodovia Sul', 'Eixo Norte', 'Translitoral', 'Carga Pronta', 'Via Longa'] },
  imob: { nome: 'Imobiliária', curto: 'Imobiliária', nivel: 3, inv: 120000, rec: 49000, ticket: 3200, cv: .18, func: 5, sal: 2400, fixo: 4500, el: 1.5, sens: .9, juros: 1.8, mult: 2, mercado: 620, estoque: 0, perda: 0, mat: { energia: 1 }, saz: [1.02, .98, 1.02, 1, 1, .97, .98, 1, 1.01, 1.02, 1.02, .96], txt: 'Explode com juros baixos e encolhe com juros altos.', nomes: ['Chave na Mão', 'Morada Nova', 'Horizonte', 'Solar', 'Endereço Certo', 'Planta Alta'] },
  fran: { nome: 'Franquia', curto: 'Franquia', nivel: 3, inv: 180000, rec: 136000, ticket: 46, cv: .53, func: 9, sal: 1800, fixo: 11000, el: 2.2, sens: .4, juros: 0, mult: 1.8, mercado: 620, estoque: 1, perda: .006, mat: { alimentos: .5, energia: .5 }, saz: [1, .96, .97, .99, 1.02, .99, 1.02, 1, .98, 1.01, 1, 1.1], marca: 1, txt: 'Já nasce conhecida e oscila menos. Os royalties comem parte da margem.', nomes: ['Café Trilha', 'Doce Quintal', 'Açaí Norte', 'Pão & Prosa', 'Burger Farol', 'Sorvete Lua'] },
  ind: { nome: 'Indústria', curto: 'Indústria', nivel: 4, inv: 900000, rec: 660000, ticket: 1800, cv: .53, func: 40, sal: 2600, fixo: 42000, el: 2, sens: 1.1, juros: .5, mult: 2, mercado: 420, estoque: 1, perda: .0005, mat: { aco: .6, energia: .4 }, saz: [.95, .97, 1.02, 1.02, 1.01, 1, 1, 1.02, 1.03, 1.03, 1.01, .94], txt: 'Exige capital. Comprar matéria-prima na baixa faz toda a diferença.', nomes: ['Metalúrgica Aurora', 'Fábrica Três Rios', 'Usina Norte', 'Plastiforma', 'Madeiras Planalto', 'Têxtil Cedro'] },
  hotel: { nome: 'Rede de hotéis', curto: 'Hotéis', nivel: 4, inv: 1500000, rec: 395000, ticket: 310, cv: .22, func: 38, sal: 2100, fixo: 45000, el: 1.7, sens: 1.2, juros: .2, mult: 2.4, mercado: 330, estoque: 0, perda: 0, mat: { energia: .6, alimentos: .4 }, saz: [1.32, 1.22, .92, .9, .8, .94, 1.16, .84, .84, .94, .96, 1.2], txt: 'Cheio no verão e em julho, vazio fora de época. Guarde caixa.', nomes: ['Hotel Mirante', 'Pousada Real', 'Costa Azul', 'Serra Inn', 'Palácio', 'Vila das Águas'] },
};
export const MATERIAS = { alimentos: 'Alimentos', aco: 'Aço', combustivel: 'Combustível', energia: 'Energia' };
export const FORN = [
  { nome: 'Econômico', custo: .93, qual: -9, conf: .8, prazo: 3, txt: 'Barato, atrasa mais' },
  { nome: 'Equilibrado', custo: 1, qual: 0, conf: .94, prazo: 2, txt: 'Preço e qualidade medianos' },
  { nome: 'Premium', custo: 1.08, qual: 10, conf: .99, prazo: 1, txt: 'Caro, melhora a reputação' },
];
export const MKT = [{ nome: 'Nenhum', pct: 0, alvo: 18 }, { nome: 'Básico', pct: .025, alvo: 50 }, { nome: 'Forte', pct: .06, alvo: 72 }, { nome: 'Máximo', pct: .115, alvo: 90 }];
export const GER = [null,
  { nome: 'Júnior', base: 700, pct: .015, cap: .04, moral: 3, txt: 'Cuida do dia a dia e libera a sua atenção' },
  { nome: 'Pleno', base: 2000, pct: .022, cap: .1, moral: 7, txt: 'Também ajusta a equipe sozinho' },
  { nome: 'Sênior', base: 5500, pct: .03, cap: .17, moral: 12, txt: 'Também ajusta os preços sozinho' }];
export const AUTO = {
  compras: { nome: 'Compras automáticas', pct: .07, txt: 'Repõe o estoque sozinho, na quantidade que você definir', so: 'estoque' },
  producao: { nome: 'Operação automatizada', pct: .28, txt: 'Precisa de 18% menos gente' },
  gestao: { nome: 'Sistema de gestão', pct: .14, txt: 'Corta 4% do custo variável' },
};
export const NIVEIS = [
  { nome: 'Empreendedor iniciante', pl: 0, max: 2, filiais: 2, vida: 250 },
  { nome: 'Pequeno empresário', pl: 40000, max: 4, filiais: 3, vida: 1800, req: S => S.emp.length >= 1, reqTxt: 'Ter 1 empresa', bonus: 2000 },
  { nome: 'Empresário regional', pl: 250000, max: 6, filiais: 6, vida: 5000, req: S => S.emp.length >= 2, reqTxt: 'Ter 2 empresas', bonus: 10000 },
  { nome: 'Investidor', pl: 1500000, max: 9, filiais: 12, vida: 14000, req: S => new Set(S.emp.map(e => e.seg)).size >= 2, reqTxt: 'Atuar em 2 segmentos', bonus: 50000 },
  { nome: 'Empresário nacional', pl: 12000000, max: 13, filiais: 25, vida: 40000, req: S => S.emp.some(e => e.porte >= 3), reqTxt: 'Ter 1 empresa de porte Média ou maior', bonus: 400000 },
  { nome: 'Magnata', pl: 120000000, max: 18, filiais: 50, vida: 150000, req: S => new Set(S.emp.map(e => e.seg)).size >= 4, reqTxt: 'Atuar em 4 segmentos', bonus: 4000000 },
  { nome: 'Bilionário', pl: 1000000000, max: 30, filiais: 99, vida: 600000, req: () => true, reqTxt: '', bonus: 0 },
];
export const PERFIS = {
  vendas: { nome: 'Vendedor', txt: 'Seu marketing rende 15% a mais' },
  gestao: { nome: 'Gestor', txt: 'Suas equipes produzem 8% a mais' },
  nego: { nome: 'Negociador', txt: 'Fornecedores e compras saem mais baratos' },
};
export const DIFIC = {
  facil: { nome: 'Tranquilo', choque: .7, juros: .8, dem: 1.05, txt: 'Menos sustos e crédito mais barato' },
  normal: { nome: 'Normal', choque: 1, juros: 1, dem: .98, txt: 'Dá para quebrar se descuidar' },
  dificil: { nome: 'Difícil', choque: 1.4, juros: 1.3, dem: .91, txt: 'Crises fortes, clientes escassos, juros altos' },
};
export const ATIVOS = [
  { id: 'PNHO3', nome: 'Pinho Papel', tipo: 'Ação', p: 24, vol: .26, dr: .05, div: .05, beta: 1 },
  { id: 'BVAL4', nome: 'Banco do Vale', tipo: 'Ação', p: 31, vol: .22, dr: .03, div: .075, beta: 1, juros: .5 },
  { id: 'LUZS3', nome: 'Luz do Sul Energia', tipo: 'Ação', p: 18, vol: .17, dr: .01, div: .085, beta: .6 },
  { id: 'BITO3', nome: 'Bitola Software', tipo: 'Ação', p: 42, vol: .42, dr: .12, div: 0, beta: 1.6, juros: -.8 },
  { id: 'VARJ3', nome: 'Varejão Nacional', tipo: 'Ação', p: 9, vol: .38, dr: .07, div: .02, beta: 1.4, juros: -.6 },
  { id: 'TETO11', nome: 'Fundo Teto Imóveis', tipo: 'Fundo imobiliário', p: 100, vol: .11, dr: -.02, div: .1, beta: .4, juros: -.7 },
  { id: 'ORBE', nome: 'Orbe', tipo: 'Moeda digital', p: 350, vol: .85, dr: .14, div: 0, beta: 1.2 },
];
export const IMOVEIS = [
  { tipo: 'Garagem', cat: 'loc', p: 16000, al: .0075, m2: 14 }, { tipo: 'Terreno', cat: 'ter', p: 38000, al: 0, m2: 300 },
  { tipo: 'Apartamento', cat: 'res', p: 145000, al: .0052, m2: 52 }, { tipo: 'Casa', cat: 'res', p: 260000, al: .0046, m2: 120 },
  { tipo: 'Sala comercial', cat: 'com', p: 190000, al: .0066, m2: 45 }, { tipo: 'Terreno grande', cat: 'ter', p: 620000, al: 0, m2: 2400 },
  { tipo: 'Galpão', cat: 'com', p: 1400000, al: .0072, m2: 1100 }, { tipo: 'Cobertura', cat: 'res', p: 2600000, al: .004, m2: 310 },
  { tipo: 'Prédio residencial', cat: 'res', p: 8500000, al: .0058, m2: 2600 }, { tipo: 'Prédio comercial', cat: 'com', p: 32000000, al: .0068, m2: 7800 },
  { tipo: 'Shopping', cat: 'com', p: 180000000, al: .0074, m2: 38000 },
];
export const VEICULOS = [
  { id: 'moto', nome: 'Moto usada', p: 6500, prest: 1, txt: 'Corta 1% do custo de delivery e ferramentas' },
  { id: 'util', nome: 'Utilitário', p: 42000, prest: 3, txt: 'Corta 1% do custo de delivery, ferramentas e mercado' },
  { id: 'seda', nome: 'Sedã executivo', p: 130000, prest: 8, txt: 'Dá prestígio em negociações' },
  { id: 'suv', nome: 'SUV blindado', p: 420000, prest: 14, txt: 'Dá prestígio em negociações' },
  { id: 'esp', nome: 'Esportivo', p: 1600000, prest: 20, txt: 'Muito prestígio e pouco uso' },
  { id: 'heli', nome: 'Helicóptero', p: 14000000, prest: 27, txt: 'Prestígio de magnata' },
  { id: 'jato', nome: 'Jato executivo', p: 85000000, prest: 35, txt: 'O topo do prestígio' },
];
export const CIDADES = ['Centro', 'Bairro Novo', 'Vila Operária', 'Beira-Rio', 'Distrito Industrial', 'Alto da Serra', 'Praia Grande', 'Jardim América'];
export const RIVAIS = ['Grupo Falcão', 'Irmãos Bastos', 'Rede Atlas', 'Casa Moreira', 'Nova Era', 'Companhia Ypê', 'Grupo Vértice', 'Líder Sul', 'União Brasil Central', 'Família Prates', 'Rede Cometa', 'Grupo Zênite', 'Maré Alta', 'Torre Forte', 'Sete Irmãos', 'Ponto Certo'];
