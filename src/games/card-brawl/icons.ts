// Ícones do Card Brawl Tactics no padrão do HUB (Material Design Icons), no lugar dos ícones em
// pixel art que vinham do Godot. Tudo o que tem elemento usa a cor do elemento (ELEMENT_COLORS);
// o resto usa a cor do texto em volta.
import {
  mdiHexagonOutline, mdiFire, mdiWater, mdiTerrain, mdiWeatherWindy, mdiSnowflake, mdiLightningBolt, mdiWhiteBalanceSunny,
  mdiMoonWaningCrescent, mdiAutoFix, mdiBrain, mdiFlask, mdiBottleTonicSkull,
  mdiPaw, mdiCreation, mdiShieldSword, mdiStarFourPoints, mdiMapLegend,
  mdiSword, mdiBowArrow, mdiWizardHat, mdiShield,
  mdiAlertOctagon, mdiShieldHalfFull, mdiRunFast, mdiEmoticonAngry, mdiHammer, mdiArrowExpandHorizontal, mdiRun, mdiClockFast,
  mdiIncognito, mdiSwordCross, mdiHandBackRight, mdiAtom, mdiChevronTripleUp, mdiCandle, mdiYinYang, mdiHeartPlus, mdiShieldStar,
  mdiMusicNote, mdiBookCross, mdiShieldCheck,
  mdiCircleSmall, mdiBullhorn, mdiBloodBag, mdiMeditation, mdiTargetAccount, mdiShoePrint, mdiCards, mdiHeadLightbulb,
  mdiTimerSand, mdiDramaMasks, mdiGraveStone, mdiArmFlex, mdiHandHeart, mdiGestureTap, mdiFlagCheckered,
  mdiAccount, mdiCrosshairs, mdiVectorCircle, mdiVectorLine, mdiTriangleOutline, mdiPlusThick, mdiBomb, mdiGrid, mdiSquareOutline,
  mdiHandcuffs, mdiNeedle, mdiEyeOff, mdiEarHearingOff, mdiArrowCollapseDown, mdiAccountCancel, mdiHeadAlert, mdiHeartFlash,
  mdiEmoticonSadOutline, mdiTarget, mdiKnife, mdiSwapVertical, mdiFeather, mdiLightbulbOn, mdiGhostOutline,
  mdiInfinity, mdiWall,
} from '@mdi/js'
import { ELEMENT_COLORS } from './data.js'

export interface GameIconDef { path: string; color?: string }

const EL = ELEMENT_COLORS as Record<string, string>

const ELEMENTS: Record<string, string> = {
  Neutro: mdiHexagonOutline, Fogo: mdiFire, 'Água': mdiWater, Terra: mdiTerrain, Ar: mdiWeatherWindy, Gelo: mdiSnowflake,
  Eletricidade: mdiLightningBolt, Luz: mdiWhiteBalanceSunny, Trevas: mdiMoonWaningCrescent, Arcano: mdiAutoFix,
  'Psíquico': mdiBrain, 'Ácido': mdiFlask, Veneno: mdiBottleTonicSkull,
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
  // tipos de carta
  Criatura: mdiPaw, Magia: mdiCreation, Equipamento: mdiShieldSword, Habilidade: mdiStarFourPoints, 'Cenário': mdiMapLegend, 'Missão': mdiFlagCheckered,
  // classes
  Marcial: mdiSword, Especialista: mdiBowArrow, Conjurador: mdiWizardHat, 'Guardião': mdiShield,
  // efeitos de classe
  'Ameaçador': mdiAlertOctagon, Defensor: mdiShieldHalfFull, Investida: mdiRunFast, 'Fúria': mdiEmoticonAngry, Esmagamento: mdiHammer,
  Alcance: mdiArrowExpandHorizontal, Disparada: mdiRun, Iniciativa: mdiClockFast, Furtividade: mdiIncognito, 'Ataque Rápido': mdiSwordCross,
  'Manipulação': mdiHandBackRight, Catalisador: mdiAtom, Amplificador: mdiChevronTripleUp, Ritual: mdiCandle, 'Afinidade Elemental': mdiYinYang,
  Restaurar: mdiHeartPlus, 'Proteção': mdiShieldStar, 'Inspiração': mdiMusicNote, 'Fé': mdiBookCross, Imunidade: mdiShieldCheck,
  // ativadores
  'Sem ativador': mdiCircleSmall, 'Grito de Guerra': mdiBullhorn, 'Sanguinário': mdiBloodBag, Disciplina: mdiMeditation,
  Emboscada: mdiTargetAccount, 'Evasão': mdiShoePrint, 'Prestidigitação': mdiCards, 'Concentração': mdiHeadLightbulb,
  'Preparação': mdiTimerSand, Truque: mdiDramaMasks, 'Sacrifício': mdiGraveStone, 'Determinação': mdiArmFlex,
  'Redenção': mdiHandHeart, Manual: mdiGestureTap, // "Missão" (ativador) usa o ícone do tipo de carta
  // formas de alvo
  'Alvo: Si mesmo': mdiAccount, 'Alvo: Único': mdiCrosshairs, 'Área: Pessoal': mdiVectorCircle, 'Área: Linha': mdiVectorLine,
  'Área: Cone': mdiTriangleOutline, 'Área: Cruz': mdiPlusThick, 'Áeea: Cruz': mdiPlusThick, 'Área: Explosão': mdiBomb,
  'Alvo: Todo o tabuleiro': mdiGrid, 'Área: Quadrado': mdiSquareOutline,
  // condições sem elemento
  Contido: mdiHandcuffs, Perfurado: mdiNeedle, Cego: mdiEyeOff, Surdo: mdiEarHearingOff, 'Caído': mdiArrowCollapseDown,
  Paralisado: mdiAccountCancel, Atordoado: mdiHeadAlert, Encantado: mdiHeartFlash, Amedrontado: mdiEmoticonSadOutline,
  Marcado: mdiTarget, Retalhado: mdiKnife, Sangrando: mdiBloodBag, Invertido: mdiSwapVertical,
  'Resistência Elemental': mdiShieldHalfFull, Voo: mdiFeather, Iluminado: mdiLightbulbOn, 'Invisível': mdiGhostOutline,
  Imortal: mdiInfinity, Petrificado: mdiWall,
}

/** Ícone pelo nome exibido (elemento, tipo, classe, efeito de classe, ativador, forma ou condição). */
export function gameIcon(name: string | null | undefined): GameIconDef | null {
  if (!name) return null
  if (ELEMENTS[name]) return { path: ELEMENTS[name], color: EL[name] }
  const element = ELEMENT_OF_STATUS[name]
  if (element) return { path: ELEMENTS[element], color: EL[element] }
  return OTHERS[name] ? { path: OTHERS[name] } : null
}

export const elementColor = (name: string): string => EL[name] ?? '#888'
