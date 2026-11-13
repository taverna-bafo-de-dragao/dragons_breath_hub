<script setup lang="ts">
// Carta do jogo.
//   topo: ícone da classe (ou do tipo de carta) com o Nível por cima · nome e tipo de carta · VEL
//   meio: o sprite · o losango da raridade, brilhando na cor dela
//   descrição: ícones do efeito especial e dos efeitos de classe; embaixo, tendência, tipo de
//              criatura e tamanho (na versão "big", do inspetor, com o texto de cada um)
//   rodapé: ATK (espada ou arco) · elemento · DEF
// Cada parte mostra, com o mouse em cima, um popup com ícone, título e descrição.
// Com `creature`, mostra os valores atuais (bônus em verde, penalidades em vermelho).
import { computed } from 'vue'
import {
  ALIGNMENT_LABELS, CARD_TYPE_LABELS, CREATURE_CLASS_LABELS, CREATURE_TYPE_LABELS, ELEMENT_LABELS, RARITY_LABELS, SIZE_LABELS, TARGET_SHAPE_LABELS, TRIGGER_TYPE_LABELS,
} from '../engine/enums'
import { cardElement, cardType, elementAffinity, headerCost, isAbility, isCreature, isEquipment, isScenario, isSpell, printedClassEffects, sizeExtent, creatureClasses, energyGrants, scenarioEnergy } from '../engine/cards'
import { attackRange, classEffectDescription, classEffectLabel } from '../engine/classEffects'
import { statusDescription, statusLabel } from '../engine/statuses'
import { describeDefinition, describeEffect } from '../engine/effects'
import type { CreatureInstance } from '../engine/creature'
import type { CardData } from '../engine/types'
import { RARITY_COLORS, ELEMENT_COLORS, img, wiki } from '../data.js'
import { entryIconName } from '../icons'
import SpriteAnim from '../SpriteAnim.vue'
import GameIcon from '../GameIcon.vue'
import Tip from './Tip.vue'
import type { TipContent } from './tip'
import { CARDS } from './setup'
import { settings } from './store'

const props = withDefaults(defineProps<{
  id: string
  playable?: boolean
  selected?: boolean
  size?: 'hand' | 'big'
  /** Criatura em campo: valores atuais em vez dos impressos. */
  creature?: CreatureInstance | null
  /** Muda a cada ação da partida (a criatura não é reativa). */
  version?: number
  /** Dados da carta no lugar dos do registro (prévia do editor do Mestre). */
  cardData?: CardData | null
  /** Aparência (sprite, linhas de efeito) no lugar da da Wiki. */
  lookData?: Record<string, any> | null
  /** DEF a mostrar no lugar da atual (enquanto a animação do dano não acabou). */
  shownDef?: number | null
}>(), { playable: false, selected: false, size: 'hand', creature: null, version: 0, cardData: null, lookData: null, shownDef: null })

const card = computed(() => props.cardData ?? CARDS.get(props.id))
const look = computed(() => props.lookData ?? (wiki.byId as Record<string, any>)[props.id] ?? null)
const splash = computed(() => settings.cardArt !== 'sprite' && !!look.value?.splash)
const lookup = (id: string) => CARDS.get(id)
const big = computed(() => props.size === 'big')

/** Um atributo: valor atual e se está acima (verde) ou abaixo (vermelho) do impresso. */
interface Stat { value: string; mood: '' | 'up' | 'down'; tip: TipContent; icon: string }
const mood = (now: number, base: number): Stat['mood'] => (now > base ? 'up' : now < base ? 'down' : '')
const signed = (n: number) => (n > 0 ? `+${n}` : String(n))

interface Part { icon: string; color?: string; tip: TipContent; text?: string }

const view = computed(() => {
  void props.version
  const c = card.value
  if (!c) return null
  const live = props.creature
  const type = CARD_TYPE_LABELS[cardType(c)]
  const elementId = live ? live.getElement() : elementAffinity(c) ?? (isCreature(c) || isSpell(c) ? cardElement(c) : null)
  const element = elementId === null || elementId === undefined ? '' : ELEMENT_LABELS[elementId]
  const rarity = RARITY_LABELS[c.rarity]

  // canto superior esquerdo: classe (criatura) ou tipo de carta, com o custo por cima
  const corner = isCreature(c) ? CREATURE_CLASS_LABELS[c.creature_class] : type
  const level = live ? live.getLvl() : headerCost(c)
  // várias classes (#18): a principal no canto, todas no texto
  const classList = isCreature(c) ? creatureClasses(c).map(k => CREATURE_CLASS_LABELS[k]) : []
  const levelTip: TipContent = isCreature(c)
    ? { icon: corner, title: `${classList.join(' · ')} · Nível ${level}`, text: `${classList.length > 1 ? 'Classes' : 'Classe'} ${classList.join(', ')}: decide${classList.length > 1 ? 'm' : ''} os efeitos de classe, os equipamentos e as habilidades que a criatura pode usar.\nNível ${level}: custo em EXP para invocar e a vida que o invocador perde se ela morrer.` }
    : isSpell(c)
      ? { icon: corner, title: `${corner} · Custo ${level}`, text: `Custa ${level} de Energia Elemental de ${element || 'qualquer elemento'}: criaturas desse elemento em campo.` }
      : { icon: corner, title: `${corner} · Nível ${level}`, text: `Custa ${level} de EXP para jogar.` }

  // atributos
  let vel: Stat | null = null, atk: Stat | null = null, def: Stat | null = null
  if (isCreature(c)) {
    const range = live ? live.getAttackRange() : attackRange(printedClassEffects(c))
    const ranged = range > 1
    const atkIcon = ranged ? 'ATK à distância' : 'ATK corpo a corpo'
    const v = live ? live.getMoveBudget() : c.vel
    const a = live ? live.getAtk() : c.atk
    const d = live ? Math.max(0, props.shownDef ?? live.currentDef) : c.def
    vel = { icon: 'VEL', value: String(v), mood: mood(v, c.vel), tip: { icon: 'VEL', title: `Velocidade ${v}`, text: `Casas que a criatura anda por turno (impresso: ${c.vel}).` } }
    atk = { icon: atkIcon, value: String(a), mood: mood(a, c.atk), tip: { icon: atkIcon, title: `Ataque ${a}`, text: `${ranged ? `Ataque à distância, alcance ${range}` : 'Ataque corpo a corpo, alcance 1'}. Dano de cada golpe (impresso: ${c.atk}).` } }
    def = { icon: 'DEF', value: String(d), mood: mood(d, c.def), tip: { icon: 'DEF', title: `Defesa ${d}${live ? ` de ${live.getMaxDef()}` : ''}`, text: `A vida da criatura: chega a 0, ela morre (impresso: ${c.def}).` } }
  } else if (isEquipment(c)) {
    // equipamento: os bônus que dá, nos mesmos cantos
    if (c.vel_bonus) vel = { icon: 'VEL', value: signed(c.vel_bonus), mood: c.vel_bonus > 0 ? 'up' : 'down', tip: { icon: 'VEL', title: `VEL ${signed(c.vel_bonus)}`, text: 'Velocidade da criatura equipada.' } }
    const atkIcon = c.range_bonus ? 'ATK à distância' : 'ATK corpo a corpo'
    if (c.atk_bonus || c.range_bonus) atk = { icon: atkIcon, value: signed(c.atk_bonus), mood: c.atk_bonus >= 0 ? 'up' : 'down', tip: { icon: atkIcon, title: `ATK ${signed(c.atk_bonus)}${c.range_bonus ? ` · Alcance ${signed(c.range_bonus)}` : ''}`, text: 'Ataque da criatura equipada.' } }
    if (c.def_bonus) def = { icon: 'DEF', value: signed(c.def_bonus), mood: c.def_bonus > 0 ? 'up' : 'down', tip: { icon: 'DEF', title: `DEF ${signed(c.def_bonus)}`, text: 'Defesa da criatura equipada.' } }
  }

  // descrição: efeito especial e efeitos de classe
  const classNames = new Set<string>((live ? live.getClassEffects() : isCreature(c) ? printedClassEffects(c) : []).map(classEffectLabel))
  const classParts: Part[] = (live ? live.getClassEffects() : isCreature(c) ? printedClassEffects(c) : []).map(e => {
    const name = classEffectLabel(e)
    return { icon: name, tip: { icon: name, title: name, text: classEffectDescription(e) }, text: classEffectDescription(e) }
  })
  let specialParts: Part[] = ((look.value?.entries ?? []) as { name: string; description: string }[])
    .filter(e => !classNames.has(e.name))
    .map(e => {
      const icon = entryIconName(e)
      return { icon, tip: { icon, title: e.name || icon, text: e.description }, text: e.description }
    })
  if (!specialParts.length && c.special_effect) {
    const name = describeDefinition(c.special_effect, lookup)
    const text = c.special_effect.effects.filter(Boolean).map(e => describeEffect(e!, lookup)).join(', ')
    specialParts = [{ icon: 'Buff', tip: { icon: 'Buff', title: name || 'Efeito especial', text }, text }]
  }
  // cenário (RULE_CHANGES #19): a energia que dá aos dois invocadores e o Ambiente
  if (isScenario(c)) {
    const energy = [...scenarioEnergy(c)].filter(([, n]) => n > 0).map(([e, n]) => `${ELEMENT_LABELS[e]} ${n}`)
    if (energy.length) {
      const text = `Concede Energia Elemental aos dois invocadores: ${energy.join(', ')}. Só um cenário fica em jogo; o novo substitui o atual.`
      specialParts.push({ icon: 'Energia Elemental', tip: { icon: 'Energia Elemental', title: 'Energia do cenário', text }, text })
    }
    for (const o of c.environment?.objects ?? []) {
      const text = `${o.count}× ${o.name || 'Objeto'} (${o.size}x${o.size}, ${o.hp} de vida): ocupa o terreno, não age e pode ser atacado.`
      specialParts.push({ icon: 'Cenário', tip: { icon: 'Cenário', title: 'Ambiente · Objeto', text }, text })
    }
    for (const r of c.environment?.regions ?? []) {
      const fx = r.effects.filter(Boolean).map(e => describeEffect(e!, lookup)).join(', ')
      const shape = TARGET_SHAPE_LABELS[r.shape] ?? 'Área'
      const text = `${r.count}× região (${shape}, raio ${r.min_radius === r.max_radius ? r.min_radius : `${r.min_radius}–${r.max_radius}`})${fx ? `: ${fx}` : ''}.`
      specialParts.push({ icon: shape, tip: { icon: shape, title: 'Ambiente · Região', text }, text })
    }
  }
  const statusParts: Part[] = (live?.statuses ?? []).map(s => {
    const name = statusLabel(s.id)
    const left = s.duration >= 0 ? ` · ${s.duration} turno(s)` : ''
    return { icon: name, tip: { icon: name, title: `${name}${s.stacks > 1 ? ` ×${s.stacks}` : ''}${left}`, text: statusDescription(s.id) }, text: statusDescription(s.id) }
  })
  const gear: Part[] = live ? [...live.equipment, ...live.abilities].map(x => ({ icon: CARD_TYPE_LABELS[cardType(x)], tip: { icon: CARD_TYPE_LABELS[cardType(x)], title: x.display_name, text: CARD_TYPE_LABELS[cardType(x)] } })) : []

  // linha pequena: tendência, tipo de criatura, tamanho (ou a classe que equipamento/habilidade pede)
  const traits: Part[] = []
  if (isCreature(c)) {
    const al = ALIGNMENT_LABELS[c.alignment], ty = CREATURE_TYPE_LABELS[c.creature_type], sz = SIZE_LABELS[c.size]
    const ext = sizeExtent(c.size)
    traits.push(
      { icon: `Tendência: ${al}`, tip: { icon: `Tendência: ${al}`, title: `Tendência: ${al}`, text: 'Alguns efeitos só atingem criaturas de uma tendência.' } },
      { icon: `Tipo: ${ty}`, tip: { icon: `Tipo: ${ty}`, title: `Tipo: ${ty}`, text: 'Alguns efeitos só atingem um tipo de criatura.' } },
      { icon: sz, tip: { icon: sz, title: `Tamanho: ${sz}`, text: `Ocupa ${ext}×${ext} casa(s) do tabuleiro.` } },
    )
  } else if (isEquipment(c) && c.restrict_to_class) {
    const cl = CREATURE_CLASS_LABELS[c.required_class]
    traits.push({ icon: cl, tip: { icon: cl, title: `Só ${cl}`, text: `Só pode ser equipado por criaturas da classe ${cl}.` } })
  } else if (isAbility(c)) {
    const cl = CREATURE_CLASS_LABELS[c.target_class]
    traits.push({ icon: cl, tip: { icon: cl, title: `Só ${cl}`, text: `Só pode ser aprendida por criaturas da classe ${cl}.` } })
  }

  const elementTip: TipContent | null = element
    ? { icon: element, color: (ELEMENT_COLORS as any)[element], title: element, text: `Criaturas de ${element} em campo dão Energia Elemental para as magias de ${element}.` }
    : null
  // criatura: cada elemento com a energia que concede em campo (#18)
  const energy = isCreature(c)
    ? [...(live ? live.getEnergyGrants() : energyGrants(c))].map(([e, n]) => {
      const name = ELEMENT_LABELS[e]
      const tip: TipContent = { icon: name, color: (ELEMENT_COLORS as any)[name], title: `${name} · +${n} de energia`, text: `Em campo, concede ${n} de Energia Elemental de ${name} para as magias de ${name}${name === 'Arcano' ? ' (a Arcana vale para qualquer magia elemental)' : ''}.` }
      return { name, n, tip }
    })
    : []

  // carta de criatura na mão: uma linha só, com o ícone do ativador do efeito especial (a dica explica
  // o efeito inteiro) e os das habilidades de classe
  const handIcons: Part[] = []
  if (isCreature(c)) {
    if (c.special_effect) {
      const trigger = TRIGGER_TYPE_LABELS[c.special_effect.trigger] ?? 'Buff'
      const title = c.special_effect.display_name?.trim() || describeDefinition(c.special_effect, lookup) || trigger
      const text = specialParts.map(p => p.tip.title && p.tip.title !== p.icon ? `${p.tip.title}: ${p.text}` : p.text).filter(Boolean).join(' · ')
      handIcons.push({ icon: trigger, tip: { icon: trigger, title, text }, text })
    }
    handIcons.push(...classParts)
  }

  return {
    name: c.display_name, type, rarity, creature: isCreature(c), element, corner, level, levelTip, vel, atk, def, elementTip, energy, handIcons,
    rarityTip: { icon: 'Raridade', color: (RARITY_COLORS as any)[rarity], title: `Raridade: ${rarity}`, text: 'Quanto mais rara, menos sai nos pacotes e mais vale na venda.' } as TipContent,
    parts: [...specialParts, ...classParts], specialParts, classParts, statusParts, gear, traits,
    specialName: c.special_effect?.display_name?.trim() || '',
    description: (look.value?.description as string) || '',
  }
})
</script>

<template>
  <div v-if="view" class="gc" :class="['gc-' + size, { playable, selected }]"
    :style="{ '--rar': (RARITY_COLORS as any)[view.rarity], '--el': (ELEMENT_COLORS as any)[view.element] || '#888' }">
    <header class="gc-head">
      <Tip :tip="view.levelTip" class="gc-stat gc-lvl">
        <GameIcon :name="view.corner" :size="big ? 20 : 15" /><b>{{ view.level }}</b>
      </Tip>
      <small class="gc-kind">{{ view.type }}</small>
      <Tip v-if="view.vel" :tip="view.vel.tip" class="gc-stat gc-vel" :class="view.vel.mood">
        <b>{{ view.vel.value }}</b><GameIcon :name="view.vel.icon" :size="big ? 20 : 15" />
      </Tip>
      <span v-else class="gc-vel"></span>
    </header>

    <div class="gc-art" :class="{ 'has-splash': splash }" :style="splash ? { backgroundImage: `url(&quot;${img(look.splash)}&quot;)` } : undefined">
      <template v-if="settings.cardArt !== 'splash' || !splash">
        <!-- magias, equipamentos, cenários e missões: por enquanto, o ícone do tipo no lugar da arte -->
        <GameIcon v-if="!view.creature" class="gc-type-art" :name="view.type" :size="big ? 96 : 48" :color="(ELEMENT_COLORS as any)[view.element] || '#d9d9e0'" />
        <SpriteAnim v-else-if="look?.sprite" :sprite="look.sprite" :scale="big ? 7 : 4" />
        <img v-else-if="look?.art" :src="img(look.art)" alt="" />
      </template>
    </div>

    <Tip :tip="view.rarityTip" class="gc-rarity"><GameIcon name="Raridade" :size="big ? 18 : 13" /></Tip>

    <!-- nome e tipo de carta, centralizados, logo antes da descrição -->
    <div class="gc-title">
      <b class="gc-name">{{ view.name }}</b>
    </div>

    <div class="gc-desc">
      <template v-if="!big && view.creature">
        <!-- criatura na mão: o ativador do efeito especial e as habilidades de classe, numa linha só -->
        <div class="gc-icons gc-row-special">
          <Tip v-for="(p, i) in view.handIcons" :key="i" :tip="p.tip"><GameIcon :name="p.icon" :size="16" /></Tip>
        </div>
      </template>
      <template v-else-if="!big">
        <!-- uma linha para o efeito especial e, abaixo, uma para os efeitos de classe -->
        <div class="gc-icons gc-row-special">
          <Tip v-for="(p, i) in view.specialParts" :key="i" :tip="p.tip"><GameIcon :name="p.icon" :size="16" /></Tip>
        </div>
        <div class="gc-icons gc-row-class">
          <Tip v-for="(p, i) in view.classParts" :key="i" :tip="p.tip"><GameIcon :name="p.icon" :size="16" /></Tip>
        </div>
      </template>
      <template v-else>
        <p v-if="view.description" class="gc-text">{{ view.description }}</p>
        <b v-if="view.specialName" class="gc-special-name">{{ view.specialName }}</b>
        <Tip v-for="(p, i) in view.parts" :key="i" :tip="p.tip" class="gc-line">
          <GameIcon :name="p.icon" :size="18" /><span><b>{{ p.tip.title }}</b> {{ p.text }}</span>
        </Tip>
        <Tip v-for="(p, i) in view.statusParts" :key="'s' + i" :tip="p.tip" class="gc-line gc-cond">
          <GameIcon :name="p.icon" :size="18" /><span><b>{{ p.tip.title }}</b> {{ p.text }}</span>
        </Tip>
        <Tip v-for="(p, i) in view.gear" :key="'g' + i" :tip="p.tip" class="gc-line">
          <GameIcon :name="p.icon" :size="18" /><span><b>{{ p.tip.title }}</b></span>
        </Tip>
      </template>
      <div v-if="!big && view.statusParts.length" class="gc-icons gc-cond">
        <Tip v-for="(p, i) in view.statusParts" :key="i" :tip="p.tip"><GameIcon :name="p.icon" :size="14" /></Tip>
      </div>
      <div v-if="view.traits.length && (big || !view.creature)" class="gc-traits">
        <Tip v-for="(p, i) in view.traits" :key="i" :tip="p.tip"><GameIcon :name="p.icon" :size="big ? 16 : 12" /></Tip>
      </div>
    </div>

    <footer class="gc-foot">
      <Tip v-if="view.atk" :tip="view.atk.tip" class="gc-stat" :class="view.atk.mood"><GameIcon :name="view.atk.icon" :size="big ? 20 : 15" /><b>{{ view.atk.value }}</b></Tip>
      <span v-else></span>
      <span v-if="view.energy.length" class="gc-element gc-energy">
        <Tip v-for="x in view.energy" :key="x.name" :tip="x.tip" class="gc-en"><GameIcon :name="x.name" :size="big ? 20 : 14" /><b>{{ x.n }}</b></Tip>
      </span>
      <Tip v-else-if="view.elementTip" :tip="view.elementTip" class="gc-element"><GameIcon :name="view.element" :size="big ? 22 : 16" /></Tip>
      <span v-else></span>
      <Tip v-if="view.def" :tip="view.def.tip" class="gc-stat gc-def" :class="view.def.mood"><b>{{ view.def.value }}</b><GameIcon :name="view.def.icon" :size="big ? 20 : 15" /></Tip>
      <span v-else></span>
    </footer>
  </div>
</template>
