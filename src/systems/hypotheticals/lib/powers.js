// Regras de montagem de Poderes (Cap. 8), comuns à Calculadora de Poder, à ficha do Hipotético e ao
// importador do livro (que usa os ícones daqui nas tabelas do capítulo).
// Custo = Efeitos + Alvo + Alcance + Duração. Cada Efeito tem custo base e custo por item adicional;
// não há custo por nível nem amplificação. Todo custo é em unidades de Orçamento (R$ 100 mil).
// Este arquivo não importa nada: o script de conteúdo (Node) também o lê.

// campos da Ficha de um Poder
export const FIELDS = {
  Nome: 'format-title', Nível: 'stairs', Custo: 'cash-multiple', Alvo: 'crosshairs-gps',
  Alcance: 'arrow-expand-horizontal', Duração: 'timer-sand', Efeito: 'auto-fix', Atributo: 'chart-line', Tipo: 'gesture-tap', Quantidade: 'counter', Descrição: 'text-box-outline'
}

// o nível define quantidade, tipo (uso), durações permitidas e a CD que o alvo enfrenta
export const NIVEIS = [
  { id: 'plausivel', nome: 'Plausível', icon: 'check-circle-outline', color: '#2fa874', qtd: 1, usos: ['Ação', 'Reação'], dur: ['inst'], cd: 'defesa' },
  { id: 'exagerado', nome: 'Exagerado', icon: 'fire', color: '#e8a920', qtd: 2, usos: ['Ação', 'Ação Bônus', 'Reação'], dur: ['inst'], cd: 'defesa' },
  { id: 'absurdo', nome: 'Absurdo', icon: 'emoticon-dead-outline', color: '#ee7d2b', qtd: 2, usos: ['Ação', 'Ação Bônus', 'Reação', 'Viagem'], dur: ['inst', 'temp'], cd: 'atributo' },
  { id: 'inconstitucional', nome: 'Inconstitucional', icon: 'alert-decagram', color: '#e0463a', qtd: 1, usos: ['Ação', 'Ação Bônus', 'Reação', 'Viagem'], dur: ['inst', 'temp', 'perm'], cd: 'atributo' }
]
export const NIVEL = Object.fromEntries(NIVEIS.map(n => [n.id, n]))
// os 6 Poderes de todo Hipotético: 1 Plausível, 2 Exagerados, 2 Absurdos, 1 Inconstitucional
export const FIXED_LEVELS = NIVEIS.flatMap(n => Array(n.qtd).fill(n.id))
export const CD_LABEL = { defesa: 'CD de Defesa', atributo: 'CD de Atributo' }
export const CD_ICON = { defesa: 'shield-half-full', atributo: 'account-check' }

// tipo (como o Poder é usado): os mesmos ícones das ações no livro
export const USO_ICON = { Ação: 'circle', 'Ação Bônus': 'triangle-down', Reação: 'star-four-points', Viagem: 'airplane' }

// alvo: custo base e custo por alvo adicional
export const ALVOS = [
  { id: 'usuario', nome: 'Usuário', icon: 'account', color: '#d4c8b0', base: 0, desc: 'Só o seu Hipotético. O Alcance não importa' },
  { id: 'aliado', nome: 'Aliado', icon: 'account-heart', color: '#2fa874', base: 0, add: 1, desc: 'Um Hipotético Aliado no Alcance; os do mesmo Território entram de graça' },
  { id: 'rival', nome: 'Rival', icon: 'account-alert', color: '#e0463a', base: 0, add: 1, desc: 'Um Hipotético Rival no Alcance; os do mesmo Território entram de graça' },
  { id: 'territorio', nome: 'Território', icon: 'map-marker', color: '#e8a920', base: 1, add: 1, desc: 'Um Território no Alcance' },
  { id: 'regiao', nome: 'Região', icon: 'map-outline', color: '#4a92d2', base: 5, add: 5, desc: 'Uma região inteira com pelo menos um Território no Alcance' },
  { id: 'mapa', nome: 'Mapa', icon: 'map', color: '#a066d3', base: 10, desc: 'Tudo o que o Efeito afeta no Bostil inteiro. Ignora o Alcance' },
  { id: 'especial', nome: 'Especial', icon: 'web', color: '#4fb3c8', base: 0, desc: 'A Internet, o Distrito Federal ou o Exterior. O Alcance não importa' },
  { id: 'poder', nome: 'Poder', icon: 'auto-fix', color: '#ee7d2b', base: 0, desc: 'Um Poder de um Hipotético no Alcance, ativo ou sendo usado' }
]
export const ALVO = Object.fromEntries(ALVOS.map(a => [a.id, a]))
// alvos que ignoram o Alcance
export const semAlcance = alvo => ['usuario', 'especial', 'mapa'].includes(alvo)

export const DURS = [
  { id: 'inst', nome: 'Instantâneo', icon: 'flash', color: '#e8a920', cost: 0, desc: 'Resolve na hora; o que deixa vale até o início da sua próxima semana' },
  { id: 'temp', nome: 'Temporário', icon: 'timer-sand', color: '#4a92d2', cost: 1, desc: 'Dura mais semanas, até o Limite de Comunicação' },
  { id: 'perm', nome: 'Permanente', icon: 'infinity', color: '#a066d3', cost: 2, desc: 'Dura até ser derrubado por Liminar, por um Efeito de Poderes ou pela perda do Mandato' }
]
export const DUR_INFO = Object.fromEntries(DURS.map(d => [d.id, d]))
export const DUR = Object.fromEntries(DURS.map(d => [d.id, d.nome]))
export const DUR_COST = Object.fromEntries(DURS.map(d => [d.id, d.cost]))

// Efeitos: custo base, custo por item adicional, nome do item, ícone, cor e o que faz.
// Os que já são termos do livro usam o mesmo ícone do glossário (term: o livro já mostra o ícone).
const E = (id, nome, base, item, icon, color, desc, term = false) => ({ id, nome, base, add: base, item, icon, color, desc, term })
export const EFEITOS = [
  E('dano', 'Dano', 1, 'dado', 'heart-broken', '#e0463a', 'Causa 1 Dado + Atributo de Dano em um Rival'),
  E('recuperacao', 'Recuperação', 1, 'dado', 'heart-plus', '#2fa874', 'Recupera 1 Dado + Atributo de Integridade de um Aliado'),
  E('orcamento', 'Orçamento', 1, 'dado', 'cash-multiple', '#2fa874', 'Ganhe 1 Dado de Orçamento, ou remova 1 Dado de Orçamento do Rival', true),
  E('bonus', 'Bônus', 1, 'bônus', 'plus-box', '#2fa874', '+1 em uma Rolagem, Defesa, Dano ou Recuperação de um Aliado'),
  E('penalidade', 'Penalidade', 1, 'penalidade', 'minus-box', '#e0463a', '−1 em uma Rolagem, Defesa, Dano ou Recuperação de um Rival'),
  E('impulso', 'Impulso', 2, 'impulso', 'trending-up', '#2fa874', 'Concede Impulso a um Atributo de um Aliado, ou remove o Impulso de um Rival', true),
  E('abalo', 'Abalo', 2, 'abalo', 'trending-down', '#e0463a', 'Causa Abalo em 1 Atributo de um Rival, ou remove Abalo de um Aliado', true),
  E('viagem', 'Viagem', 2, 'viagem', 'airplane', '#4a92d2', 'Concede +1 Viagem a um Aliado, ou tira 1 Viagem de um Rival', true),
  E('alcance', 'Alcance', 2, 'alcance', 'arrow-expand-horizontal', '#4a92d2', '+1 no Alcance de um Aliado, ou −1 no Alcance de um Rival'),
  E('roubo', 'Roubo', 3, 'dado', 'cash-remove', '#e0463a', 'Rouba 1 Dado de Orçamento do Rival'),
  E('influencia', 'Influência', 3, 'influência', 'map-marker-plus', '#e8a920', 'Concede +1 Influência a um Aliado, ou remove 1 de um Rival', true),
  E('ocupacao', 'Ocupação', 3, 'território', 'flag-plus', '#e0463a', 'Protege 1 Território Aliado de Ocupação, ou Ocupa 1 Território de um Rival'),
  E('territorio', 'Território', 3, 'território', 'map-marker', '#e8a920', 'Converte 1 Território neutro para um Aliado, ou 1 de um Rival para neutro', true),
  E('fronteiras', 'Fronteiras', 3, 'território', 'wall', '#9d8f78', 'Fecha as fronteiras de 1 Território de um Aliado, ou abre as de um Rival'),
  E('urna', 'Urna', 5, 'urna', 'vote', '#e8a920', '+1 Urna de um Aliado, ou −1 Urna de um Rival', true),
  E('perseguicao', 'Perseguição', 5, 'perseguição', 'account-cancel', '#e0463a', 'Causa Perseguição em 1 Atributo de um Rival, ou remove de um Aliado', true),
  E('vantagem', 'Vantagem', 5, 'vantagem', 'arrow-up-bold-hexagon-outline', '#2fa874', 'Vantagem em 1 teste de um Aliado', true),
  E('desvantagem', 'Desvantagem', 5, 'desvantagem', 'arrow-down-bold-hexagon-outline', '#e0463a', 'Desvantagem em 1 teste de um Rival', true),
  E('processo', 'Processo', 10, 'processo', 'stamper', '#a066d3', 'Arquiva 1 Processo de um Aliado, ou concede 1 Processo a um Rival', true),
  E('poderes', 'Poderes', 10, 'poder', 'cancel', '#ee7d2b', 'Atrasa, anula ou bloqueia 1 Poder de nível igual ou menor que o seu'),
  E('limites', 'Limites', 10, 'limite', 'gauge', '#4a92d2', '+1 num Limite de um Aliado, ou −1 num Limite de um Rival', true),
  E('caradepau', 'Cara de Pau', 10, 'cara de pau', 'drama-masks', '#e8a920', 'Concede 1 Cara de Pau a um Aliado, ou remove 1 de um Rival', true)
]
// Efeitos Inconstitucionais: só no Inconstitucional, custo 10, sem item adicional, sempre com alert-decagram
const S = (id, nome, desc) => ({ id: 'x-' + id, nome, base: 10, add: 0, special: true, icon: 'alert-decagram', color: '#e0463a', desc })
export const ESPECIAIS = [
  S('dano', 'Dano Inconstitucional', 'O Rival cai direto em Recontagem'),
  S('recuperacao', 'Recuperação Inconstitucional', 'O Aliado volta à Integridade máxima'),
  S('bonus', 'Bônus Inconstitucional', 'A Rolagem do Aliado vira 20 natural, ou o dano e a recuperação saem no máximo'),
  S('penalidade', 'Penalidade Inconstitucional', 'A Rolagem do Rival vira 1 natural'),
  S('abalo', 'Abalo Inconstitucional', 'Abalo em todos os atributos do Rival, ou remove todos os Abalos do Aliado'),
  S('perseguicao', 'Perseguição Inconstitucional', 'Perseguição em dois atributos do Rival, ou remove todas as do Aliado'),
  S('orcamento', 'Orçamento Inconstitucional', 'O Aliado enche o Orçamento, ou o Rival fica com Orçamento 0'),
  S('roubo', 'Roubo Inconstitucional', 'Rouba o Orçamento inteiro do Rival'),
  S('processo', 'Processo Inconstitucional', 'Arquiva todos os Processos do Aliado, ou o Rival sofre uma Punição por Processo'),
  S('impulso', 'Impulso Inconstitucional', 'Impulso em todos os atributos do Aliado, ou o Rival perde todos e não recebe novos'),
  S('influencia', 'Influência Inconstitucional', 'O Aliado conquista os Territórios neutros no Alcance, ou o Rival não recebe Influência'),
  S('ocupacao', 'Ocupação Inconstitucional', 'Ocupa todos os Territórios do Rival numa região, ou protege todos os do Aliado'),
  S('territorio', 'Território Inconstitucional', 'Os Territórios neutros de uma região vão para o Aliado, ou os do Rival viram neutros'),
  S('fronteiras', 'Fronteiras Inconstitucionais', 'Fecha ou abre todas as fronteiras de uma região'),
  S('urna', 'Urna Inconstitucional', 'Os Territórios do Aliado valem o dobro de Urnas, ou os do Rival numa região valem 0'),
  S('viagem', 'Viagem Inconstitucional', 'O Aliado vai para qualquer Território, ou o Rival fica sem Viagens'),
  S('alcance', 'Alcance Inconstitucional', 'O Aliado ignora o Alcance, ou o Rival fica com Alcance 0'),
  S('caradepau', 'Cara de Pau Inconstitucional', 'O Aliado ganha 3 Caras de Pau acima do máximo, ou o Rival perde todas'),
  S('vantagem', 'Vantagem Inconstitucional', 'Vantagem em todos os testes do Aliado enquanto durar'),
  S('desvantagem', 'Desvantagem Inconstitucional', 'Desvantagem em todos os testes do Rival enquanto durar'),
  S('poderes', 'Poderes Inconstitucional', 'Apaga um Poder da ficha do Rival até o fim da fase'),
  S('limites', 'Limites Inconstitucional', 'O Aliado ignora todos os Limites, ou todos os do Rival viram 1')
]
export const EFEITO = Object.fromEntries([...EFEITOS, ...ESPECIAIS].map(e => [e.id, e]))
// Efeitos que rolam dados do atributo-base (mostram a fórmula completa no editor)
// addAttr: soma o valor do atributo-base (Dano e Recuperação); Orçamento e Roubo são só os dados
export const DICE_EFFECTS = { dano: { label: 'de Dano', addAttr: true }, recuperacao: { label: 'de Integridade', addAttr: true }, orcamento: { label: 'de Orçamento' }, roubo: { label: 'de Orçamento roubado' } }
const PLURAL = { viagem: 'viagens', poder: 'poderes', 'cara de pau': 'caras de pau', perseguição: 'perseguições', bônus: 'bônus' }
export const plural = (n, w) => n === 1 ? w : PLURAL[w] || w + 's'

// p: { nivel, alvo, extras, alcance, dur, efeitos: [{ id, extra }] }
// opts.capitalista: Gerador de Riqueza da Nação (Permanentes custam 2 a menos)
export function powerCost(p, opts = {}) {
  const N = NIVEL[p.nivel] || NIVEIS[0]
  const A = ALVO[p.alvo] || ALVOS[0]
  const linhas = []
  const efeitos = []
  for (const e of p.efeitos || []) {
    const ef = EFEITO[e.id]
    if (!ef || (ef.special && N.id !== 'inconstitucional')) { efeitos.push(0); continue }
    const extra = ef.special ? 0 : Math.max(0, Number(e.extra) || 0)
    const c = ef.base + ef.add * extra
    efeitos.push(c)
    linhas.push([extra ? `${ef.nome} +${extra} ${plural(extra, ef.item)}` : ef.nome, c])
  }
  const extras = A.add ? Math.max(0, Number(p.extras) || 0) : 0
  const alvoCost = A.base + (A.add || 0) * extras
  linhas.push([`Alvo: ${A.nome}${extras ? ` +${extras}` : ''}`, alvoCost])
  const alcance = semAlcance(p.alvo) ? 0 : Math.max(0, Number(p.alcance) || 0)
  if (!semAlcance(p.alvo)) linhas.push([`Alcance ${alcance}`, alcance])
  const dur = N.dur.includes(p.dur) ? p.dur : 'inst'
  let durCost = DUR_COST[dur]
  linhas.push([`Duração: ${DUR[dur]}`, durCost])
  let total = linhas.reduce((s, [, v]) => s + v, 0)
  if (opts.capitalista && dur === 'perm') { linhas.push(['Gerador de Riqueza da Nação', -2]); total = Math.max(0, total - 2); durCost -= 2 }
  return { linhas, total, N, A, cd: N.cd, parts: { efeitos, alvo: alvoCost, alcance, dur: durCost } }
}

// Poderes salvos no formato antigo (efeitos como nomes, alvo "pessoal") → formato novo
const OLD = { 'Dano / Recuperação': 'dano', 'Bônus / Penalidade': 'bonus', 'Vantagem / Desvantagem': 'vantagem', Deslocamento: 'viagem' }
export function migratePower(p, nivel) {
  const efeitos = (p.efeitos || []).map(e => typeof e === 'string'
    ? (e ? { id: OLD[e] || EFEITOS.find(x => x.nome === e)?.id || '', extra: 0 } : null)
    : e).filter(e => e && e.id)
  const N = NIVEL[nivel] || NIVEL[p.nivel] || NIVEIS[0]
  return {
    ...p, nivel: N.id, efeitos: efeitos.length ? efeitos : [{ id: '', extra: 0 }],
    alvo: p.alvo === 'pessoal' ? 'usuario' : (ALVO[p.alvo] ? p.alvo : 'rival'),
    dur: N.dur.includes(p.dur) ? p.dur : 'inst',
    uso: p.uso === 'Deslocamento' ? 'Viagem' : N.usos.includes(p.uso) ? p.uso : N.usos[0]
  }
}
