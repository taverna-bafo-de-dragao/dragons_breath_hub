// Enriquecimento de texto do Projeto: Vanguarda: links de poderes, condições
// e termos de regra com ícone (Relação de Ícones). Consumido por core/inline.js.
import powers from '../content/cap4-poderes-dados.js'
import { CONDITION_RE, conditionKey } from './glossary.js'
import { DAMAGE, paramIcon } from './iconmap.js'
import { slugify } from '../../../core/markdown.js'
import { compileTerms } from '../../../core/inline.js'

// Nomes de poder que também são nomes de traços comuns e gerariam links enganosos.
const POWER_BLOCKLIST = new Set(['Voo', 'Visão Noturna', 'Telepatia', 'Teia'])
const powerNames = powers.map(p => p.n).filter(n => !POWER_BLOCKLIST.has(n)).sort((a, b) => b.length - a.length)
const POWER_RE = new RegExp('(?<![\\p{L}\\p{N}])(' + powerNames.map(n => n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|') + ')(?![\\p{L}\\p{N}])', 'gu')
export const powerBySlug = Object.fromEntries(powers.map(p => [slugify(p.n), p]))

const DMG_NAMES = Object.keys(DAMAGE).join('|')
const PARAMS = 'Potência|Reflexos|Resistência|Lógica|Espírito|Magnetismo'
const SKILLS = 'Acrobacia|Adestrar Animais|Lidar com Animais|Atletismo|Atuação|Ciências|Enganação|Furtividade|(?<!da |do )História|Intimidação|Intuição|Investigação|Medicina|(?<!da |do )Natureza|Ocultismo|(?<!de )Percepção(?! às cegas| passiva)|Persuasão|Prestidigitação|Religião|Sobrevivência|Tecnologia'
const TERM_DEFS = [
  // [regex, função que devolve { icon, g, color, cls }]
  [`(?:Resistência|Resistente|Vulnerabilidade|Vulnerável|Imunidade|Imune) a Dano (?:de )?(?:${DMG_NAMES})`, m => {
    const tipo = m.match(new RegExp(`(${DMG_NAMES})$`))[1]
    const icon = /^Vulner/.test(m) ? 'shield-sun-outline' : /^Imun|^Imune/.test(m) ? 'shield-lock' : 'shield-sun'
    return { icon, color: DAMAGE[tipo].c, cls: 'dmg' }
  }],
  [`Dano (?:de )?(?:${DMG_NAMES})`, m => { const tipo = m.match(new RegExp(`(${DMG_NAMES})$`))[1]; return { icon: DAMAGE[tipo].i, color: DAMAGE[tipo].c, cls: 'dmg' } }],
  ['Resistência a Poderes', () => ({ icon: 'shield-sun-outline' })],
  ['Testes? de Integridade', () => ({ icon: 'shield-star', g: 'integridade' })],
  ['Testes? de Estabilização', () => ({ icon: 'heart-pulse' })],
  ['Testes? de Parâmetro', () => ({ icon: 'hexagon-outline', g: 'parametro' })],
  ['Testes? de Sobrecarga', () => ({ icon: 'dice-d20', g: 'sobrecarga' })],
  [`Testes? de (?:${PARAMS}) \\((?:${SKILLS})\\)`, () => ({ icon: 'star-circle' })],
  ['Jogadas? de Ataque de Poder(?: Corpo a Corpo| à Distância)?', () => ({ icon: 'fire' })],
  ['Jogadas? de Ataque Corpo a Corpo', () => ({ icon: 'sword' })],
  ['Jogadas? de Ataque à Distância', () => ({ icon: 'bow-arrow' })],
  ['Jogadas? de Ataque', () => ({ icon: 'crosshairs-gps' })],
  ['Bônus de Proficiência', () => ({ icon: 'star-circle', g: 'proficiencia' })],
  ['Treinamentos?', () => ({ icon: 'star-box' })],
  ['Armamento (?:Leve|Tático|Pesado)|Proteção (?:Leve|Tática|Pesada)', () => ({ icon: 'star-box' })],
  ['Perícias? de combate', () => ({ icon: 'sword-cross' })],
  ['Armas Brancas', () => ({ icon: 'knife-military' })],
  ['(?<!Estilo de |para a |de )Luta(?! de)', () => ({ icon: 'boxing-glove' })],
  ['(?<!Mestre das )Armas de Fogo', () => ({ icon: 'pistol' })],
  ['Arquearia', () => ({ icon: 'bow-arrow' })],
  ['CD de (?:Poder|Sobrecarga|Linhagem|Foco)|CD', m => ({ icon: 'comment-check-outline', g: m === 'CD de Poder' ? 'cdpoder' : null })],
  ['CA', () => ({ icon: 'shield-half-full' })],
  ['PV temporários', () => ({ icon: 'heart', g: 'pvtemp' })],
  ['PV', () => ({ icon: 'heart' })],
  ['Concentração', () => ({ icon: 'eye-settings-outline', g: 'concentracao' })],
  ['Vantagem', () => ({ icon: 'arrow-up-bold-hexagon-outline', g: 'vantagem' })],
  ['Desvantagem', () => ({ icon: 'arrow-down-bold-hexagon-outline', g: 'desvantagem' })],
  ['Aç(?:ão|ões) Rápidas?', () => ({ icon: 'triangle-down', g: 'acaorapida' })],
  ['Reaç(?:ão|ões)', () => ({ icon: 'star-four-points', g: 'reacao' })],
  ['Contra-ataques?', () => ({ icon: 'sword-cross', g: 'contraataque' })],
  ['Aç(?:ão|ões)', () => ({ icon: 'circle' })],
  ['Deslocamentos?', () => ({ icon: 'run-fast' })],
  ['Iniciativa', () => ({ icon: 'timer-sand' })],
  ['Cura|Curam|Curar|Recupera|Recuperam', () => ({ icon: 'plus-outline', color: '#30bbbb', cls: 'heal' })],
  ['Cargas? Heroicas?', () => ({ icon: 'flash', g: 'carga', cls: 'chg' })],
  ['Sobrecarga', () => ({ icon: 'alert-octagon', g: 'sobrecarga' })],
  ['Exaustão(?: Η)?', () => ({ icon: 'battery-alert-variant-outline', g: 'exaustao' })],
  ['Pausas?', () => ({ icon: 'bed', g: 'pausa' })],
  ['Recuperação', () => ({ icon: 'bed', g: 'recuperacao' })],
  ['Matriz(?:es)? de Vitalidade', () => ({ icon: 'heart-pulse', g: 'matriz' })],
  ['Técnicas?', () => ({ icon: 'numeric-0-circle', g: 'tecnica' })],
  ['Níveis? de Poder', () => ({ icon: 'sigma', g: 'np' })],
  [PARAMS, m => ({ icon: paramIcon(m) })],
  [SKILLS, () => ({ icon: 'star-circle' })]
]

export const inline = {
  powerRe: POWER_RE,
  powerHref: slug => `#/vanguarda/poderes/lista?p=${slug}`,
  conditionRe: CONDITION_RE,
  conditionKey,
  terms: compileTerms(TERM_DEFS)
}
