// Os termos do jogo que têm ícone, por grupo (Mestre › Ícones). O nome do termo é a chave do ícone:
// é por ele que a carta, o inspetor, o tabuleiro e a Wiki procuram o desenho (icons.ts).
import {
  ALIGNMENT_LABELS, CARD_TYPE_LABELS, CLASS_EFFECT_LABELS, CREATURE_CLASS_LABELS, CREATURE_TYPE_LABELS, ELEMENT_LABELS,
  SIZE_LABELS, TARGET_SHAPE_LABELS, TRIGGER_TYPE_LABELS,
} from '../engine/enums'
import { STATUS_TABLE } from '../engine/statuses'
import { FILTER_LABELS } from './schema'

export interface TermGroup { id: string; title: string; icon: string; note: string; terms: string[] }

const values = (labels: Record<number, string>) => [...new Set(Object.values(labels))]

export const TERM_GROUPS: TermGroup[] = [
  { id: 'types', title: 'Tipos de carta', icon: 'Criatura', note: 'No canto da carta e nos filtros.', terms: values(CARD_TYPE_LABELS) },
  { id: 'stats', title: 'Atributos', icon: 'DEF', note: 'ATK, DEF, VEL e a raridade na carta, no inspetor e no token.', terms: ['ATK corpo a corpo', 'ATK à distância', 'DEF', 'VEL', 'Raridade'] },
  { id: 'alignment', title: 'Tendência', icon: 'Tendência: Leal', note: 'Na linha de traços da carta.', terms: values(ALIGNMENT_LABELS).map(l => `Tendência: ${l}`) },
  { id: 'sizes', title: 'Tamanhos', icon: 'Grande', note: 'Na linha de traços da carta.', terms: values(SIZE_LABELS) },
  { id: 'creatureTypes', title: 'Tipos de criatura', icon: 'Tipo: Dragão', note: 'Na linha de traços da carta.', terms: values(CREATURE_TYPE_LABELS).map(l => `Tipo: ${l}`) },
  { id: 'elements', title: 'Elementos', icon: 'Fogo', note: 'Mantêm a cor do elemento com qualquer ícone.', terms: values(ELEMENT_LABELS) },
  { id: 'classes', title: 'Classes', icon: 'Marcial', note: 'No canto da carta e no Nível do token.', terms: values(CREATURE_CLASS_LABELS) },
  { id: 'classEffects', title: 'Efeitos de classe', icon: 'Defensor', note: 'Na descrição da carta e no inspetor.', terms: values(CLASS_EFFECT_LABELS) },
  { id: 'triggers', title: 'Ativadores', icon: 'Grito de Guerra', note: 'No efeito especial.', terms: values(TRIGGER_TYPE_LABELS) },
  { id: 'shapes', title: 'Alvos e áreas', icon: 'Área: Cone', note: 'A forma do efeito especial.', terms: values(TARGET_SHAPE_LABELS) },
  { id: 'filters', title: 'Filtros', icon: 'Filtro: Classe', note: 'O filtro de alvo do efeito (editor de efeitos).', terms: values(FILTER_LABELS).map(l => `Filtro: ${l}`) },
  { id: 'statuses', title: 'Condições', icon: 'Contido', note: 'Na barra sob o token, nas marcas e no inspetor. As de elemento mantêm a cor.', terms: [...new Set(Object.values(STATUS_TABLE).map(r => r.label))] },
  { id: 'effects', title: 'Efeitos', icon: 'Buff', note: 'Melhoria, penalidade, dano e cura (marcas sobre o token e no avatar).', terms: ['Buff', 'Debuff', 'Dano', 'Cura'] },
  { id: 'system', title: 'Ações', icon: 'Mover', note: 'Menus, dicas, baralho e cemitério.', terms: ['Invocar', 'Mover', 'Atacar', 'Cancelar', 'Baralho', 'Cemitério'] },
]
