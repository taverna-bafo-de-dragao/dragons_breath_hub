// Ícones do Card Brawl Tactics no padrão do HUB (Material Design Icons), no lugar dos ícones em
// pixel art que vinham do Godot. Tudo o que tem elemento usa a cor do elemento (ELEMENT_COLORS);
// o resto usa a cor do texto em volta.
import {
  // sistema
  mdiArrowAll, mdiSwordCross, mdiArrowCollapseDown, mdiCancel, mdiCards, mdiGraveStone,
  // elementos
  mdiMoonNew, mdiFire, mdiWater, mdiLeaf, mdiWeatherWindy, mdiSnowflake, mdiLightningBolt, mdiWhiteBalanceSunny,
  mdiSkullOutline, mdiAtomVariant, mdiEye, mdiFlask, mdiBottleTonicSkull,
  // tipos e classes
  mdiPaw, mdiCreation, mdiShieldSword, mdiStarFourPoints, mdiMapLegend, mdiScriptText,
  mdiSword, mdiBullseyeArrow, mdiBookOpenBlankVariant, mdiShield,
  // efeitos de classe
  mdiArmFlex, mdiSecurity, mdiHorseVariantFast, mdiMace, mdiBowArrow, mdiRunFast, mdiTimerSand, mdiIncognito,
  mdiHandBackRight, mdiAtom, mdiWizardHat, mdiStarDavid, mdiWeatherSunny, mdiHeartPlus, mdiShieldStar, mdiHeartBroken,
  mdiMusicNote, mdiBookCross, mdiShieldCheck,
  // ativadores
  mdiCircleSmall, mdiFlag, mdiMedal, mdiTargetAccount, mdiCardsPlaying, mdiHeadLightbulb, mdiMirror, mdiAutoFix,
  mdiHandHeart, mdiGestureTap,
  // formas de alvo
  mdiAccount, mdiCrosshairs, mdiVectorCircle, mdiVectorLine, mdiCone, mdiPlusThick, mdiBomb, mdiGrid, mdiSquareOutline,
  // condições
  mdiLock, mdiNeedle, mdiEyeOff, mdiEarHearingOff, mdiSleep, mdiHeart, mdiEmoticonSadOutline, mdiTarget,
  mdiShieldOffOutline, mdiSwapVertical, mdiShieldSun, mdiFeather, mdiFlare, mdiGhostOutline, mdiShieldCross, mdiWall,
  // tamanhos e efeitos
  mdiSizeS, mdiSizeM, mdiSizeL, mdiSizeXl, mdiSizeXxl, mdiArrowUpBoldHexagonOutline, mdiArrowDownBoldHexagonOutline,
  // atributos, raridade, tendência e tipo de criatura (carta)
  mdiShoeSneaker, mdiRhombus, mdiScaleBalance, mdiShuffleVariant, mdiCircleHalfFull,
  mdiAlien, mdiStarShooting, mdiRobot, mdiBiohazard, mdiShimmer, mdiButterfly, mdiHumanMaleHeight, mdiHuman,
  mdiEmoticonDevil, mdiCoffin, mdiLiquidSpot, mdiSprout,
} from '@mdi/js'
import { reactive } from 'vue'
import { faDragon } from '@fortawesome/free-solid-svg-icons'
import { ELEMENT_COLORS } from './data.js'
import { COLLECTION_LABELS } from './engine/enums'
import collectionIcons from './data/collection_icons.json'
import termIcons from './data/term_icons.json'

/** w/h: caixa do desenho quando não é a de 24×24 do MDI (o dragão é do Font Awesome). */
export interface GameIconDef { path: string; color?: string; w?: number; h?: number }

const EL = ELEMENT_COLORS as Record<string, string>

const ELEMENTS: Record<string, string> = {
  Neutro: mdiMoonNew, Fogo: mdiFire, 'Água': mdiWater, Terra: mdiLeaf, Ar: mdiWeatherWindy, Gelo: mdiSnowflake,
  Eletricidade: mdiLightningBolt, Luz: mdiWhiteBalanceSunny, Trevas: mdiSkullOutline, Arcano: mdiAtomVariant,
  'Psíquico': mdiEye, 'Ácido': mdiFlask, Veneno: mdiBottleTonicSkull,
}

/** Condições elementais (StatusRegistry / ELEMENT_STATUS_LADDER): o ícone e a cor do elemento. */
const ELEMENT_OF_STATUS: Record<string, string> = {
  Incendiar: 'Fogo', Queimadura: 'Fogo', 'Combustão': 'Fogo',
  Encharcar: 'Água', Afogar: 'Água', Maremoto: 'Água',
  Debilitar: 'Terra', Parasitar: 'Terra', Enraizar: 'Terra',
  Rajada: 'Ar', Ventania: 'Ar', Ciclone: 'Ar',
  'Lentidão': 'Gelo', Congelar: 'Gelo', 'Estilhaçar': 'Gelo',
  Eletrocutar: 'Eletricidade', Atordoar: 'Eletricidade', 'Despedaçar': 'Eletricidade',
  Cegar: 'Luz', Punir: 'Luz', Banir: 'Luz',
  Definhar: 'Trevas', 'Putrefação': 'Trevas', 'Ruína': 'Trevas',
  Atrair: 'Arcano',
  Silenciado: 'Psíquico', Medo: 'Psíquico', 'Controle Mental': 'Psíquico',
  'Corrosão': 'Ácido', 'Deterioração': 'Ácido', 'Desintegração': 'Ácido',
  Toxina: 'Veneno', Envenenar: 'Veneno', Peste: 'Veneno',
}

const OTHERS: Record<string, string> = {
  // sistema
  Mover: mdiArrowAll, Atacar: mdiSwordCross, Invocar: mdiArrowCollapseDown, Cancelar: mdiCancel, Baralho: mdiCards, 'Cemitério': mdiGraveStone,
  // tipos de carta ("Missão" também é o ativador)
  Criatura: mdiPaw, Magia: mdiCreation, Equipamento: mdiShieldSword, Habilidade: mdiStarFourPoints, 'Cenário': mdiMapLegend, 'Missão': mdiScriptText,
  // classes
  Marcial: mdiSword, Especialista: mdiBullseyeArrow, Conjurador: mdiBookOpenBlankVariant, 'Guardião': mdiShield,
  // efeitos de classe — Marcial
  'Ameaçador': mdiArmFlex, Defensor: mdiSecurity, Investida: mdiHorseVariantFast, 'Fúria': mdiFire, Esmagamento: mdiMace,
  // Especialista
  Alcance: mdiBowArrow, Disparada: mdiRunFast, Iniciativa: mdiTimerSand, Furtividade: mdiIncognito, 'Ataque Rápido': mdiSwordCross,
  // Conjurador
  'Manipulação': mdiHandBackRight, Catalisador: mdiAtom, Amplificador: mdiWizardHat, Ritual: mdiStarDavid, 'Afinidade Elemental': mdiWeatherSunny,
  // Guardião
  Restaurar: mdiHeartPlus, 'Proteção': mdiShieldStar, 'Inspiração': mdiMusicNote, 'Fé': mdiBookCross, Imunidade: mdiShieldCheck,
  // ativadores
  'Sem ativador': mdiCircleSmall, 'Grito de Guerra': mdiFlag, 'Sanguinário': mdiWater, Disciplina: mdiMedal,
  Emboscada: mdiTargetAccount, 'Evasão': mdiWeatherWindy, 'Prestidigitação': mdiCardsPlaying, 'Concentração': mdiHeadLightbulb,
  'Preparação': mdiMirror, Truque: mdiAutoFix, 'Sacrifício': mdiGraveStone, 'Determinação': mdiShieldSword,
  'Redenção': mdiHandHeart, Manual: mdiGestureTap,
  // formas de alvo
  'Alvo: Si mesmo': mdiAccount, 'Alvo: Único': mdiCrosshairs, 'Área: Pessoal': mdiVectorCircle, 'Área: Linha': mdiVectorLine,
  'Área: Cone': mdiCone, 'Área: Cruz': mdiPlusThick, 'Áeea: Cruz': mdiPlusThick, 'Área: Explosão': mdiBomb,
  'Alvo: Todo o tabuleiro': mdiGrid, 'Área: Quadrado': mdiSquareOutline,
  // condições sem elemento
  Contido: mdiLock, Perfurado: mdiNeedle, Cego: mdiEyeOff, Surdo: mdiEarHearingOff, 'Caído': mdiSleep,
  Paralisado: mdiCancel, Atordoado: mdiCreation, Encantado: mdiHeart, Amedrontado: mdiEmoticonSadOutline,
  Marcado: mdiTarget, Retalhado: mdiShieldOffOutline, Sangrando: mdiWater, Invertido: mdiSwapVertical,
  'Resistência Elemental': mdiShieldSun, Voo: mdiFeather, Iluminado: mdiFlare, 'Invisível': mdiGhostOutline,
  Imortal: mdiShieldCross, Petrificado: mdiWall,
  // tamanhos
  Pequeno: mdiSizeS, 'Médio': mdiSizeM, Grande: mdiSizeL, Enorme: mdiSizeXl, Gigantesco: mdiSizeXxl,
  // efeitos de atributo
  Buff: mdiArrowUpBoldHexagonOutline, Debuff: mdiArrowDownBoldHexagonOutline,
  // dano e cura (marca sobre o token e no avatar do invocador)
  Dano: mdiHeartBroken, Cura: mdiHeartPlus,
  // atributos e raridade na carta
  VEL: mdiShoeSneaker, 'ATK corpo a corpo': mdiSword, 'ATK à distância': mdiBowArrow, DEF: mdiShield, Raridade: mdiRhombus,
  // tendência (com prefixo: "Neutro" sozinho é o elemento)
  'Tendência: Leal': mdiScaleBalance, 'Tendência: Neutro': mdiCircleHalfFull, 'Tendência: Caótico': mdiShuffleVariant,
  // tipos de criatura
  'Tipo: Aberração': mdiAlien, 'Tipo: Besta': mdiPaw, 'Tipo: Celestial': mdiStarShooting, 'Tipo: Constructo': mdiRobot,
  'Tipo: Corruptor': mdiBiohazard, 'Tipo: Elemental': mdiShimmer, 'Tipo: Fada': mdiButterfly, 'Tipo: Gigante': mdiHumanMaleHeight,
  'Tipo: Humanoide': mdiHuman, 'Tipo: Monstro': mdiEmoticonDevil, 'Tipo: Morto-Vivo': mdiCoffin, 'Tipo: Lodo': mdiLiquidSpot,
  'Tipo: Planta': mdiSprout,
}
/** Desenhos de fora do MDI, com a própria caixa. */
const WIDE: Record<string, { path: string; w: number; h: number }> = {
  'Tipo: Dragão': { path: faDragon.icon[4] as string, w: faDragon.icon[0], h: faDragon.icon[1] },
}

/** O elemento de uma condição elemental pelo nome ("Queimadura" → "Fogo"), ou null. */
export const statusElement = (label: string): string | null => ELEMENT_OF_STATUS[label] ?? null

/** Ícones trocados na página do Mestre (coleção renomeada ou com ícone novo), por nome exibido. */
const OVERRIDES: Record<string, GameIconDef> = reactive({})
export function setIconOverride(name: string, def: GameIconDef | null): void {
  if (def) OVERRIDES[name] = def
  else delete OVERRIDES[name]
}

/** Todos os nomes com ícone próprio (para escolher um ícone pelo nome). */
export const GAME_ICON_NAMES: string[] = [...Object.keys(ELEMENTS), ...Object.keys(OTHERS), ...Object.keys(WIDE)].filter(n => !n.startsWith('Áeea'))

/** Ícone pelo nome exibido (elemento, tipo, classe, efeito, ativador, forma, condição, tamanho ou ação). */
export function gameIcon(name: string | null | undefined): GameIconDef | null {
  if (!name) return null
  if (OVERRIDES[name]) return OVERRIDES[name]
  return baseGameIcon(name)
}

/** O ícone original do termo, sem as trocas do Mestre. */
export function baseGameIcon(name: string | null | undefined): GameIconDef | null {
  if (!name) return null
  if (ELEMENTS[name]) return { path: ELEMENTS[name], color: EL[name] }
  const element = ELEMENT_OF_STATUS[name]
  if (element) return { path: ELEMENTS[element], color: EL[element] }
  if (WIDE[name]) return { ...WIDE[name] }
  return OTHERS[name] ? { path: OTHERS[name] } : null
}

/**
 * Nome do ícone de uma linha de efeito da Wiki. Linhas com nome usam o nome; as sem nome
 * ("ATK +1 DEF +1", "Concede Proteção ao alvo"...) são lidas pelo texto: bônus = Buff,
 * penalidade = Debuff, e o que é concedido, aplicado ou removido usa o próprio ícone.
 */
export function entryIconName(e: { name?: string; description?: string }): string {
  if (e.name) return e.name
  const d = e.description ?? ''
  const named = /^(?:Concede|Aplica|Remove)\s+(.+?)(?:\s+(?:ao alvo|do alvo|por|a|em)\b|$)/.exec(d)
  if (named && gameIcon(named[1].trim())) return named[1].trim()
  const cls = /classe (\p{L}+)/u.exec(d)
  if (cls && gameIcon(cls[1])) return cls[1]
  const el = /\((\p{L}+)\)/u.exec(d)
  if (/dano/i.test(d) && el && gameIcon(el[1])) return el[1]
  const attack = /^Ataques causam dano de (\p{L}+)/u.exec(d)
  if (attack && gameIcon(attack[1])) return attack[1]
  if (/^Bane\b/.test(d)) return 'Banir'
  if (/^(?:Destrói|Ressuscita)\b/.test(d) || /descartar/.test(d)) return 'Cemitério'
  if (/^Invoca\b/.test(d)) return 'Invocar'
  if (/^(?:Empurra|Puxa|Troca de lugar)\b/.test(d)) return 'Mover'
  if (/^(?:Compra|Embaralha|Revela)\b/.test(d)) return 'Baralho'
  if (/^Ressuscita\b/.test(d)) return 'Cemitério'
  if (/^Restaura\b/.test(d)) return 'Restaurar'
  if (/(?:ATK|DEF|VEL|Alcance|Nível)\s*[-−]\s*\d/.test(d)) return 'Debuff'
  if (/(?:ATK|DEF|VEL|Alcance|Nível)\s*\+\s*\d/.test(d)) return 'Buff'
  return ''
}

export const elementColor = (name: string): string => EL[name] ?? '#888'

// Ícones de coleção gravados por um patch do Mestre (data/collection_icons.json, por número da
// coleção): um ícone do jogo pelo nome ou o desenho de um ícone do Material Design.
for (const [id, v] of Object.entries(collectionIcons as Record<string, { icon: string; path?: string }>)) {
  const label = COLLECTION_LABELS[Number(id)]
  const def = v.path ? { path: v.path } : gameIcon(v.icon)
  if (label && def && label !== v.icon) OVERRIDES[label] = def
}

/** Escolha de ícone de um termo: o ícone de outro termo do jogo, ou um do Material Design (com o desenho). */
export interface IconChoice { icon: string; path?: string }

/**
 * Troca o ícone de um termo (Mestre › Ícones). Um termo com cor própria (elemento, condição de
 * elemento) mantém a cor com o ícone novo. null volta ao original.
 */
export function setTermIcon(name: string, choice: IconChoice | null): void {
  if (!choice) { delete OVERRIDES[name]; return }
  const color = baseGameIcon(name)?.color
  const picked = choice.path ? { path: choice.path } : baseGameIcon(choice.icon)
  if (!picked) return
  OVERRIDES[name] = color ? { ...picked, color } : picked
}

// Ícones de termos gravados por um patch do Mestre (data/term_icons.json, por nome do termo).
for (const [name, v] of Object.entries(termIcons as Record<string, IconChoice>)) setTermIcon(name, v)
