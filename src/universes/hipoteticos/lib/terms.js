// Enriquecimento de texto do Hipotéticos: termos de regra com ícone, glossário (tooltips) e os
// estados de Colapso como condições. Termos comuns aos universos do HUB (Vantagem, Ação, Reação, CD)
// usam os mesmos ícones dos outros universos. Consumido por core/inline.js.
import { compileTerms } from '../../../core/inline.js'
import { svg } from '../../../core/iconmap.js'
import { fmtMoney, fmtUnits } from './money.js'

// custo em Orçamento: ícone do Orçamento + valor em verde + unidades entre parênteses
export const MONEY_COLOR = '#2fa874'
export const costHtml = n => `<span class="ti cost" title="${fmtUnits(n)}">${svg('cash-multiple', { color: MONEY_COLOR })}<b>${fmtMoney(n)}</b> (${n})</span>`

// atributo → [ícone, cor]
export const ATTR = {
  Militância: ['flag-variant', '#e0463a'],
  Popularidade: ['star-face', '#e8a920'],
  Estratégia: ['chess-knight', '#3f8fd6'],
  Aliados: ['handshake', '#2fa874'],
  Manipulação: ['incognito', '#a066d3'],
  Comunicação: ['bullhorn', '#ee7d2b']
}
export const ATTRS = Object.keys(ATTR)
// Defesa → [ícone, atributos que somam com 8]
export const DEF = {
  'Opinião Pública': ['shield-account', 'Popularidade', 'Militância'],
  'Jogo de Cintura': ['shield-airplane', 'Comunicação', 'Manipulação'],
  'Foro Privilegiado': ['shield-search', 'Estratégia', 'Aliados']
}
// dados: d4…d20 viram o ícone do dado (no texto do livro, nos tooltips e na ficha).
// Um dado mostra só o ícone; "2d6" mostra dois ícones do d6 (acima de 6 dados: "7 × ícone").
export const DIE_ICON = { 4: 'dice-d4', 6: 'dice-d6', 8: 'dice-d8', 10: 'dice-d10', 12: 'dice-d12', 20: 'dice-d20' }
export const MAX_DIE_ICONS = 6
export const diceHtml = s => String(s).replace(/(?<![\p{L}\p{N}])(\d*)d(4|6|8|10|12|20)(?![\p{L}\p{N}])/gu, (m, n, f) => {
  const c = Number(n) || 1
  const one = svg(DIE_ICON[f], { cls: 'mi die-ic' })
  return `<span class="die" title="${c}d${f}">${c <= MAX_DIE_ICONS ? one.repeat(c) : `${c} × ${one}`}</span>`
})

const TERM_DEFS = [
  ['CD da Constituição', () => ({ icon: 'scale-balance', g: 'constituicao' })],
  ['CD de Defesa', () => ({ icon: 'shield-half-full', g: 'defesa' })],
  ['CD de Atributo', () => ({ icon: 'account-check', g: 'cdatributo' })],
  ['CD', () => ({ icon: 'comment-check-outline' })],
  ['Suprema Corte', () => ({ icon: 'gavel', g: 'corte' })],
  ['Alterar a Realidade', () => ({ icon: 'auto-fix', g: 'realidade' })],
  ['Desvio de Dinheiro|Desviar Dinheiro|Desvio a Descoberto', () => ({ icon: 'hand-coin', g: 'desvio', color: '#2fa874' })],
  ['Ataques? Hipotéticos?', () => ({ icon: 'heart-broken', g: 'ataquehipotetico' })],
  ['Ataques? Virtua(?:l|is)', () => ({ icon: 'web', g: 'ataquevirtual' })],
  [Object.keys(DEF).join('|'), m => ({ icon: DEF[m][0], g: 'defesa' })],
  ['Integridade', () => ({ icon: 'heart-pulse', g: 'integridade', color: '#e0463a' })],
  ['Orçamento', () => ({ icon: 'cash-multiple', g: 'orcamento', color: '#2fa874' })],
  ['Caras? de Pau', () => ({ icon: 'drama-masks', g: 'caradepau', color: '#e8a920' })],
  ['Processos?', () => ({ icon: 'stamper', g: 'processo' })],
  ['Puniç(?:ão|ões)', () => ({ icon: 'gavel', g: 'punicao' })],
  ['Falha Crítica', () => ({ icon: 'alert-decagram', g: 'falhacritica', color: '#e0463a' })],
  ['Escândalo', () => ({ icon: 'newspaper-variant', g: 'escandalo' })],
  ['Abalos?', () => ({ icon: 'trending-down', g: 'abalo' })],
  ['Perseguiç(?:ão|ões)', () => ({ icon: 'account-cancel', g: 'perseguicao' })],
  ['Impulsos?', () => ({ icon: 'trending-up', g: 'impulso' })],
  ['Colapso', () => ({ icon: 'alert-octagon-outline', g: 'colapso' })],
  ['Recontagem', () => ({ icon: 'counter', g: 'recontagem' })],
  ['Cassad[oa]|Cassação', () => ({ icon: 'account-remove', g: 'cassacao' })],
  ['Embate', () => ({ icon: 'sword-cross', g: 'embate' })],
  ['Impeachment', () => ({ icon: 'file-document-alert', g: 'impeachment' })],
  ['Semanas? de Campanha', () => ({ icon: 'calendar-week', g: 'semana' })],
  ['Influência', () => ({ icon: 'map-marker-plus', g: 'influencia' })],
  ['Territórios?', () => ({ icon: 'map-marker', g: 'territorio' })],
  ['Urnas?', () => ({ icon: 'vote', g: 'urna' })],
  ['Internet', () => ({ icon: 'web', g: 'internet' })],
  ['Distrito Federal', () => ({ icon: 'bank' })],
  ['Exterior', () => ({ icon: 'airplane-takeoff' })],
  ['Viage(?:m|ns)', () => ({ icon: 'airplane' })],
  ['Limites?', () => ({ icon: 'gauge', g: 'limite' })],
  ['Vantagem', () => ({ icon: 'arrow-up-bold-hexagon-outline', g: 'vantagem' })],
  ['Desvantagem', () => ({ icon: 'arrow-down-bold-hexagon-outline', g: 'vantagem' })],
  ['Aç(?:ão|ões) Bônus', () => ({ icon: 'triangle-down' })],
  ['Reaç(?:ão|ões)', () => ({ icon: 'star-four-points' })],
  ['Aç(?:ão|ões)', () => ({ icon: 'circle' })],
  ['[Ii]niciativa', () => ({ icon: 'timer-sand' })],
  [ATTRS.join('|'), m => ({ icon: ATTR[m][0], color: ATTR[m][1], cls: 'attr' })],
  // termos do glossário de abertura
  ['Militantes?', () => ({ icon: 'bullhorn-variant', g: 'militante' })],
  ['Hipotéticos?', () => ({ icon: 'account-tie-voice', g: 'hipotetico' })],
  ['Bostil', () => ({ icon: 'map', g: 'bostil' })],
  ['(?<!\\d )[Uu]nidades?', () => ({ icon: 'cash', g: 'unidade', color: '#2fa874' })]
]

// estados de Colapso (atributo em 0): só com inicial maiúscula, porque são palavras comuns
export const CONDITIONS = {
  desmobilizado: { name: 'Desmobilizado', def: 'Militância em 0. Ocupações contra seus Territórios têm sucesso automático.' },
  exposto: { name: 'Exposto', def: 'Manipulação em 0. Ganha 1 Processo por semana e não pode Desviar Dinheiro.' },
  rejeitado: { name: 'Rejeitado', def: 'Popularidade em 0. Perde 1 Território por semana e não ganha Territórios.' },
  perdido: { name: 'Perdido', def: 'Estratégia em 0. Age sempre por último e fica sem Reações.' },
  isolado: { name: 'Isolado', def: 'Aliados em 0. Perde o Distrito Federal e o Exterior; todos os Poderes ativos acabam; Foro Privilegiado cai para 10.' },
  censurado: { name: 'Censurado', def: 'Comunicação em 0. Não pode disputar nem agir na Internet.' }
}
const CONDITION_RE = /(?<![\p{L}\p{N}])(Desmobilizado|Exposto|Rejeitado|Perdido|Isolado|Censurado)(?![\p{L}\p{N}])/gu

export const GLOSSARY = {
  constituicao: { term: 'CD da Constituição', def: 'Plausível 15, Exagerado 20, Absurdo 25, Inconstitucional 30. Quanto mais descarada a jogada, maior a recompensa em Territórios.', link: '/regras/rolagem-de-dados' },
  defesa: { term: 'Defesas', def: 'Opinião Pública (8 + Popularidade + Militância), Jogo de Cintura (8 + Comunicação + Manipulação) e Foro Privilegiado (8 + Estratégia + Aliados). Cada uma protege contra dois Ataques.', link: '/hipotetico/defesas' },
  corte: { term: 'Suprema Corte', def: 'O Mestre. Define as CDs, cria os Poderes com o Militante e distribui Processos.', link: '/regras/visao-geral' },
  realidade: { term: 'Alterar a Realidade', def: 'Ação: atributo contra a CD da Constituição. Exagerado dá +1 Território, Absurdo +2, Inconstitucional +3 e 1 Processo.', link: '/regras/rolagem-de-dados' },
  desvio: { term: 'Desvio de Dinheiro', def: 'Ação Bônus. Cada R$ 100 mil (1 unidade) dá +1 no teste ou no dano, até a Manipulação; ou pague o atributo do Ataque para dobrar os dados de dano.', link: '/regras/rolagem-de-dados/desvio-de-dinheiro' },
  ataquehipotetico: { term: 'Ataque Hipotético', def: 'Ação: atributo contra a CD de Defesa de um alvo no Alcance; no acerto, Dado do atributo + Territórios de Dano na Integridade.', link: '/ataques/ataques-dano-e-abalo/ataque-hipotetico' },
  ataquevirtual: { term: 'Ataque Virtual', def: 'Internet. Ação ou Ação Bônus: atributo contra a CD de Defesa de qualquer Hipotético do mapa; no acerto, Abalo de −1 num atributo.', link: '/ataques/ataques-dano-e-abalo/ataque-virtual-internet' },
  integridade: { term: 'Integridade', def: '20 + Militância + Estratégia + Comunicação. Em 0, o Hipotético cai em Recontagem.', link: '/hipotetico/recursos/integridade' },
  orcamento: { term: 'Orçamento', def: '10 + Popularidade + Manipulação + Aliados. Cada unidade vale R$ 100 mil. Paga Poderes, ações e Desvio de Dinheiro.', link: '/hipotetico/recursos/orcamento' },
  caradepau: { term: 'Cara de Pau', def: 'A Inspiração do jogo (máximo 1). Gaste para ter Vantagem ou para Negar a Realidade (falha vira sucesso, com 1 Processo).', link: '/hipotetico/recursos/cara-de-pau' },
  processo: { term: 'Processo', def: 'Vem da Falha Crítica, de sucesso Inconstitucional e de Negar a Realidade. No Mandato, 10 Processos derrubam o Eleito.', link: '/regras/processos' },
  punicao: { term: 'Punição', def: '1d6: Multa, Liminar, Inquérito, Censura, Impugnação ou Delação. Cada uma traz um Abalo.', link: '/regras/processos/punicoes-da-suprema-corte-1d6' },
  falhacritica: { term: 'Falha Crítica', def: '1 natural: 1 Processo, 1 Punição e um Escândalo (1d6 de dano na Integridade).', link: '/regras/processos' },
  escandalo: { term: 'Escândalo', def: '1d6 de dano na Integridade, junto da Falha Crítica.', link: '/regras/processos' },
  abalo: { term: 'Abalo', def: '−1 temporário num atributo, até o fim da próxima semana do alvo ou até uma Recuperação. Três no mesmo atributo viram Perseguição.', link: '/ataques/ataques-dano-e-abalo/abalo-e-perseguicao' },
  perseguicao: { term: 'Perseguição', def: '−1 permanente num atributo. Quem sofre ganha Cara de Pau (Vitimização).', link: '/ataques/ataques-dano-e-abalo/abalo-e-perseguicao' },
  impulso: { term: 'Impulso', def: 'Internet (Ação Bônus, consome Agir na Internet): atributo contra CD 15. O atributo impulsionado ganha +1 temporário até o fim da sua próxima semana.', link: '/campanha/impulso-internet' },
  colapso: { term: 'Colapso', def: 'Atributo em 0: um estado vergonhoso até sair dele. Hipotético em Colapso tem Vantagem nas Recuperações.', link: '/ataques/colapso-e-freios' },
  recontagem: { term: 'Recontagem', def: 'Integridade 0: sem ações, −1 Popularidade por turno e teste de Popularidade CD 10. 3 sucessos voltam; 3 falhas, Cassação.', link: '/modos/embate/integridade-0-recontagem' },
  cassacao: { term: 'Cassação', def: 'Três falhas na Recontagem. Quem derrubou fica com metade dos Territórios; o Militante vira Padrinho Político.', link: '/modos/embate/depois-da-cassacao' },
  embate: { term: 'Embate', def: 'Confronto direto até a Integridade de alguém chegar a 0. Usa iniciativa e turnos, sem avançar a semana.', link: '/modos/embate' },
  impeachment: { term: 'Impeachment', def: '10 Processos contra o Eleito em até 10 semanas. Limite de 2 Golpes por partida.', link: '/modos/mandato/oposicao' },
  semana: { term: 'Semana de Campanha', def: 'Uma rodada: iniciativa (d20 + Estratégia), 1 Influência, Ação, Ação Bônus, Reação e Viagens.', link: '/campanha' },
  influencia: { term: 'Influência', def: 'Ação Livre ao fim do turno: conquista 1 Território neutro na região onde o Hipotético está.', link: '/campanha/o-seu-turno' },
  territorio: { term: 'Território', def: 'Um estado do Bostil. Guarda Urnas e soma no dano e na recuperação.', link: '/bostil' },
  urna: { term: 'Urna', def: 'Um voto. São 45 no Bostil; a maioria é 23.', link: '/bostil' },
  internet: { term: 'Internet', def: 'd20 + Comunicação + Militância contra a Marca. Quem controla ganha +1 de Jogo de Cintura e, no fim do Primeiro Turno, converte os Territórios neutros mais próximos dos seus, até a metade da sua Militância.', link: '/bostil/internet' },
  limite: { term: 'Limites', def: 'Cada atributo é um teto: Territórios novos por semana, Desvio por teste, Territórios por região, Viagens, Poderes ativos e duração dos efeitos.', link: '/hipotetico/atributos/limites' },
  cdatributo: { term: 'CD de Atributo', def: 'Poderes Absurdos e Inconstitucionais: o alvo testa d20 + o mesmo atributo contra CD 8 + o atributo-base de quem usou. Quem falha sofre o Efeito; quem tem sucesso resiste ou sofre metade do dano.', link: '/poderes/niveis' },
  militante: { term: 'Militante', def: 'O jogador. Pertence a uma Facção, tem um Background e controla um Hipotético.', link: '/militantes' },
  hipotetico: { term: 'Hipotético', def: 'O personagem: o candidato com o volume no máximo. Seis atributos, três Defesas e seis Poderes.', link: '/hipotetico' },
  bostil: { term: 'Bostil', def: 'O país: 5 regiões, o Distrito Federal, o Exterior e a Internet. 45 Urnas; a maioria é 23.', link: '/bostil' },
  unidade: { term: 'Unidade', def: 'R$ 100 mil de Orçamento. Um Hipotético médio começa com uns R$ 2 milhões (20 unidades).', link: '/hipotetico/recursos/orcamento' },
  vantagem: { term: 'Vantagem e Desvantagem', def: 'Role dois d20 e fique com o melhor (ou o pior).', link: '/regras/rolagem-de-dados' }
}

for (const g of Object.values(GLOSSARY)) g.def = diceHtml(g.def)

export const inline = {
  diceIcons: diceHtml,
  // {$5} no texto do livro (gerado pelo importador a partir de "R$ 500 mil (5 unidades)")
  tokens: [{ re: /\{\$(\d+)\}/g, fn: (_, n) => costHtml(Number(n)) }],
  conditionRe: CONDITION_RE,
  conditionKey: w => w.toLowerCase(),
  terms: compileTerms(TERM_DEFS)
}
