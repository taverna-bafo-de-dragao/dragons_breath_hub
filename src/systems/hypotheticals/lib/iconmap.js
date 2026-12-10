// Ícones do Hipotéticos: capítulos, páginas e títulos de seção.
import { ATTR } from './terms.js'

const CHAPTERS = { 1: 'gavel', 2: 'account-tie-voice', 3: 'bullhorn-variant', 4: 'calendar-week', 5: 'sword-cross', 6: 'map', 7: 'podium', 8: 'auto-fix' }
const PAGES = {
  'visao-geral': 'vote', 'rolagem-de-dados': 'dice-d20', processos: 'stamper',
  atributos: 'chart-line', defesas: 'shield-half-full', recursos: 'cash-multiple',
  faccoes: 'account-group', hashtag: 'pound', lamuria: 'emoticon-sad-outline', zap: 'whatsapp',
  'ataques-dano-e-abalo': 'sword-cross', 'colapso-e-freios': 'alert-octagon-outline',
  eleicao: 'vote', mandato: 'crown', embate: 'boxing-glove'
}
const HEAD = {
  'glossário para quem faltou à aula de educação moral e cívica': 'book-alphabet',
  '1. contra a cd da constituição': 'scale-balance', '2. resistido': 'arm-flex', '3. contra a defesa do adversário': 'shield-half-full',
  'desvio de dinheiro': 'hand-coin', 'punições da suprema corte (1d6)': 'gavel', limites: 'gauge',
  integridade: 'heart-pulse', orçamento: 'cash-multiple', 'cara de pau': 'drama-masks',
  'o seu turno': 'timer-sand', viagem: 'airplane', alcance: 'arrow-expand-horizontal', reações: 'star-four-points', 'impulso (internet)': 'trending-up', 'ações bônus': 'triangle-down', 'ações especiais': 'star-shooting', ações: 'circle',
  recuperação: 'bandage', arrecadação: 'piggy-bank', 'gastar orçamento': 'briefcase',
  'dado de dano': 'dice-multiple', 'ataque hipotético': 'heart-broken', 'ataque virtual (internet)': 'web', 'abalo e perseguição': 'trending-down',
  'acerto crítico': 'star-circle', 'por que −1 pesa tanto': 'weight', freios: 'car-brake-alert',
  'mapa do bostil': 'map', internet: 'web', conquista: 'flag-checkered',
  'primeiro turno': 'numeric-1-box', 'segundo turno': 'numeric-2-box', 'o eleito': 'crown', oposição: 'hand-back-right-off', coalizão: 'handshake',
  'integridade 0: recontagem': 'counter', 'depois da cassação': 'account-remove', 'orçamento 0': 'cash-remove',
  'ficha de um poder': 'card-text', níveis: 'stairs', custo: 'calculator-variant', 'alvo e alcance': 'crosshairs-gps', duração: 'timer-sand',
  efeitos: 'auto-fix', 'efeitos inconstitucionais': 'alert-decagram', 'regras gerais': 'format-list-checks'
}
for (const [k, [icon, color]] of Object.entries(ATTR)) HEAD[k.toLowerCase()] = { icon, color }

export const chapterIcon = num => CHAPTERS[num] || null
export const pageIcon = id => PAGES[id] || null
export const headingIcon = text => HEAD[String(text || '').trim().toLowerCase()] || null
