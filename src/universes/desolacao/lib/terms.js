// Enriquecimento de texto do Desolação: condições e termos de regra com ícone.
// Os termos comuns aos dois universos usam os mesmos ícones e cores da Relação de Ícones
// do Projeto: Vanguarda (tipos de dano, ataques, cura, CA, CD, ações...); os exclusivos
// do Desolação seguem o glossário do briefing. Consumido por core/inline.js.
import { CONDITION_RE, conditionKey } from './glossary.js'
import { compileTerms } from '../../../core/inline.js'

// tipo de dano → [ícone, cor] (padrão da Relação de Ícones)
export const DAMAGE = {
  fogo: ['fire', '#ee5500'], frio: ['snowflake', '#3399cc'], elétrico: ['lightning-bolt', '#3366cc'], ácido: ['chart-bubble', '#80b000'],
  necrótico: ['skull', '#40b050'], veneno: ['water', '#44bb00'], energia: ['asterisk', '#cc3333'], radiante: ['flare', '#ccaa00'],
  trovão: ['access-point', '#8844bb'], trovejante: ['access-point', '#8844bb'], psíquico: ['eye', '#cc77aa'],
  cortante: ['sword', '#8c8c8c'], concussão: ['hammer', '#8c8c8c'], perfurante: ['arrow-projectile', '#8c8c8c']
}
const DMG_NAMES = Object.keys(DAMAGE).join('|')
const dmg = m => {
  const tipo = m.toLowerCase().match(new RegExp(`(${DMG_NAMES})$`, 'i'))?.[1]
  const [icon, color] = DAMAGE[tipo] || ['sword', '#8c8c8c']
  return { icon, color, cls: 'dmg' }
}

export const ATTR_ICON = { Força: 'dumbbell', Destreza: 'bullseye-arrow', Constituição: 'security', Inteligência: 'head-cog', Sabedoria: 'owl', Carisma: 'account-voice' }
// perícias (todas com o ícone de perícia, inclusive Armas Brancas, Armas de Fogo e Explosivos)
const SKILLS = 'Armas Brancas|Armas de Fogo|Explosivos|Atletismo|Briga|Acrobacias|Furtividade|Prestidigitação|Ciências|Engenharia|(?<!da |do )História|Investigação|(?<!da |do )Natureza|Religião|Tecnologia|Adestramento|Artesanato|Culinária|Intuição|Medicina|(?<!de )Percepção(?! às cegas| passiva)|Sobrevivência(?! \\()|Atuação|Enganação|Intimidação|Persuasão'

// propriedades das armas de fogo (Cap. 10): os mesmos ícones da tela Construir; o sinal
// vem depois do nome (Recuo+, Alcance−−, Peso±), destacado em laranja; com sinal, a propriedade não leva ícone
export const PROP_ICON = {
  Recuo: 'star-four-points-outline', Perfuração: 'bullet', Alcance: 'bow-arrow', Precisão: 'crosshairs-gps', Estrondo: 'access-point',
  Peso: 'weight-kilogram', Tamanho: 'arrow-top-right-bottom-left', Capacidade: 'counter', Confiabilidade: 'alert-octagon-outline'
}
const PROP_NAMES = Object.keys(PROP_ICON).join('|')
const propTerm = m => {
  const [, name, sign] = m.match(/^(.+?)([±+−-]*)$/)
  const sg = sign.replace(/-/g, '−')
  const html = sg.length >= 5 ? `<span class="psign-max">${sg}</span>` : sg.length > 2 ? `${sg.slice(0, 2)}<span class="psign-hi">${sg.slice(2)}</span>` : sg
  return { icon: sign ? null : PROP_ICON[name], cls: 'prop', html: name + (sign ? `<span class="psign">${html}</span>` : '') }
}

const TERM_DEFS = [
  [`(?:${PROP_NAMES})(?:±|[+−]{1,5})|Recuo|Perfuração|Estrondo|Confiabilidade`, propTerm],
  ['Ameaça', () => ({ icon: 'clover' })],
  // mecanismos de arma: sem ícone de Ação
  ['Aç(?:ão|ões) (?:Simples|Dupla)', () => null],
  // dano por tipo: "Dano de Fogo", "dano de ácido", "Dano Cortante" e o tipo logo depois dos dados ("2d6 perfurante")
  [`(?:[Rr]esistência|[Vv]ulnerabilidade|[Ii]munidade) a (?:[Dd]ano )?(?:de )?(?:${DMG_NAMES})`, m => {
    const r = dmg(m)
    return { ...r, icon: /^[Vv]ulner/.test(m) ? 'shield-sun-outline' : /^[Ii]mun/.test(m) ? 'shield-lock' : 'shield-sun' }
  }],
  [`[Dd]ano (?:de |do )?(?:${DMG_NAMES})`, dmg],
  // tipo logo depois dos dados ("2d6 perfurante"), inclusive quando o dado é um botão rolável
  [`(?<=\\d\\s|^\\s)(?:${DMG_NAMES})`, dmg],
  // tipos de ataque
  ['[Jj]ogadas? de [Aa]taque à [Dd]istância|[Aa]taques? à [Dd]istância', () => ({ icon: 'bow-arrow' })],
  ['[Jj]ogadas? de [Aa]taque [Cc]orpo a [Cc]orpo|[Aa]taques? [Cc]orpo a [Cc]orpo', () => ({ icon: 'sword' })],
  ['Jogadas? de Ataque', () => ({ icon: 'crosshairs-gps' })],
  ['Testes? de Resistência', () => ({ icon: 'shield-star', g: 'resistencia' })],
  ['Testes? contra a Morte', () => ({ icon: 'heart-pulse', g: 'morte' })],
  ['Bônus de Proficiência', () => ({ icon: 'star-circle', g: 'proficiencia' })],
  ['CD da Receita', () => ({ icon: 'hammer-wrench', g: 'receita' })],
  ['CD', () => ({ icon: 'comment-check-outline' })],
  ['CA', () => ({ icon: 'shield-half-full' })],
  ['Esquiva', () => ({ icon: 'shield-half-full', g: 'esquiva' })],
  ['PV temporários|Pontos de Vida Temporários', () => ({ icon: 'heart-half-full' })],
  ['PV|Pontos de Vida', () => ({ icon: 'heart' })],
  ['Pontos de Sangue', () => ({ icon: 'water', g: 'sangue', color: '#b3261b' })],
  ['Sangramento', () => ({ icon: 'water', g: 'sangue', color: '#b3261b' })],
  ['Pontos de Sanidade|Sanidade', () => ({ icon: 'brain', g: 'sanidade' })],
  ['Insanidade', () => ({ icon: 'head-alert', g: 'sanidade' })],
  ['Fome e Sede', () => ({ icon: 'food-drumstick', g: 'fome' })],
  ['Exaustão', () => ({ icon: 'battery-low', g: 'exaustao' })],
  ['Infecção', () => ({ icon: 'biohazard', g: 'infeccao', color: '#80b000' })],
  ['Capacidade de Carga', () => ({ icon: 'weight-kilogram', g: 'carga' })],
  ['Liderança', () => ({ icon: 'account-group' })],
  ['Inspiração', () => ({ icon: 'lightbulb-on', g: 'inspiracao' })],
  // Vantagem do d20; "Vantagem" no sentido de habilidade (de Arquétipo/Especialidade, "uma Vantagem",
  // "a Vantagem Transfusão Segura") não ganha o ícone de rolagem
  ['(?<!(?:[Uu]ma|[Cc]ada|[Ee]sta|[Ee]ssa|[Ss]ua|a) )Vantagem(?! d[eo] (?:Arquétipo|Especialidade|Instinto)| [A-ZÁÉÍÓÚÂÊÔÃÕ])', () => ({ icon: 'arrow-up-bold-hexagon-outline', g: 'vantagem' })],
  ['Desvantagem', () => ({ icon: 'arrow-down-bold-hexagon-outline', g: 'desvantagem' })],
  ['Aç(?:ão|ões) Bônus', () => ({ icon: 'triangle-down' })],
  ['Reaç(?:ão|ões)', () => ({ icon: 'star-four-points' })],
  ['Aç(?:ão|ões)', () => ({ icon: 'circle' })],
  ['Iniciativa', () => ({ icon: 'timer-sand' })],
  ['Deslocamentos?', () => ({ icon: 'run-fast' })],
  ['Concentração', () => ({ icon: 'eye-settings-outline' })],
  ['Descansos? Curtos?', () => ({ icon: 'campfire', g: 'descansocurto' })],
  ['Descansos? Longos?', () => ({ icon: 'tent', g: 'descansolongo' })],
  // cura: mesmo ícone e cor da Relação de Ícones
  ['[Rr]ecupera|[Rr]ecuperam|[Rr]ecuperar|[Cc]ura|[Cc]uram|[Cc]urar', () => ({ icon: 'plus-outline', color: '#30bbbb', cls: 'heal' })],
  ['Tiro na Cabeça', () => ({ icon: 'crosshairs', g: 'tironacabeca', color: '#ee5500' })],
  ['Ruído', () => ({ icon: 'access-point', g: 'ruido' })],
  ['Marcas', () => ({ icon: 'square-circle-outline', g: 'marcas' })],
  ['Munições?', () => ({ icon: 'ammunition' })],
  [Object.keys(ATTR_ICON).join('|'), m => ({ icon: ATTR_ICON[m] })],
  [SKILLS, () => ({ icon: 'star-circle' })]
]

export const inline = {
  conditionRe: CONDITION_RE,
  conditionKey,
  // ◘ (Marcas) aparece como o ícone das Marcas
  symbols: { re: /◘/g, map: { '◘': ['square-circle-outline', 'Marcas'] } },
  terms: compileTerms(TERM_DEFS)
}
