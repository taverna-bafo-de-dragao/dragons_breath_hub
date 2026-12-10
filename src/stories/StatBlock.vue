<script setup lang="ts">
// Bloco de estatísticas da ficha, em dois estilos (escolhidos pelo Mestre, por campanha). Os dois
// mostram a ficha efetiva (com os equipamentos: CA, atributos, testes, ataques…) e começam e terminam
// iguais ao bloco de monstro do D&D 5E (nome, tipo, CA/PV/Deslocamento, atributos,
// ... , habilidades); o miolo muda:
//  - Clássico: pergaminho, sem ícones, propriedades em linhas de texto;
//  - Hub: cores e fontes do Hub, com ícones: testes numa linha, todas as perícias em duas colunas,
//    as três passivas, danos em chips, e ND seguido do bônus de proficiência e das proficiências.
// O texto das habilidades aceita markdown de linha e [[referências]].
import { computed } from 'vue'
import { renderInline, renderMarkdown, type HrefOf } from './markdown'
import {
  ABILITIES, DAMAGE_LISTS, DAMAGE_TYPES, FEATURE_LISTS, PASSIVES, PROFICIENCIES, PROFICIENCY_GROUPS, SKILLS,
  CONDITIONS, FEATURE_ORIGINS, mod, pbFor, rarityOf, rechargeText, passiveOf, rollLabel, saveBonus, sheetLines, signed, skillBonus, spellAttack, spellDc, spellLevelLabel, type Feature, type Sheet,
} from './sheet'
import { abilityIcon, conditionIcon, damageIcon, imageUrl, proficiencyIcon, skillIcon, uiIcon } from './images'
import { effectiveSheet, resourceText } from './items'
import SpellDetails from './SpellDetails.vue'
import FeatureDetails from './FeatureDetails.vue'
import ResourcesBlock from './ResourcesBlock.vue'
import { damageInfoHtml, dieIconHtml, withDice, type DiceContext } from './damageinfo'
import type { Campaign, SheetStyle } from './types'

const props = withDefaults(defineProps<{ title: string; sheet: Sheet; campaign: Campaign; href: HrefOf; variant?: SheetStyle }>(), { variant: 'classico' })
const hub = computed(() => props.variant === 'hub')
/** A ficha com os equipamentos aplicados (items.ts); a gravada não muda. */
const derived = computed(() => effectiveSheet(props.sheet, props.campaign))
const es = computed(() => derived.value.sheet)
const l = computed(() => sheetLines(es.value))
/** Modificadores da ficha efetiva: os dados das marcações rolam com eles na bandeja. */
const dice = computed<DiceContext>(() => {
  const s = es.value
  const mods = Object.fromEntries(ABILITIES.map(a => [a.id, mod(s.scores[a.id])]))
  const ab = s.spellcasting?.ability
  // bônus de ataque: atributo + proficiência + os bônus dos itens e traços (todos + o alcance)
  const pb = pbFor(s)
  const atk = (scope: 'melee' | 'ranged', ab: string) => mods[ab] + pb + (s.bonus?.attack?.all ?? 0) + (s.bonus?.attack?.[scope] ?? 0)
  return {
    mods, spell: ab && ab in mods ? mods[ab] : null,
    attack: { melee: atk('melee', 'str'), ranged: atk('ranged', 'dex'), spell: spellAttack(s) },
  }
})
const md = (s: string) => withDice(dice.value, () => renderInline(s, props.campaign, props.href))
/** Textos com parágrafos ou listas (traços herdados das páginas) usam o markdown de bloco. */
const block = (s: string) => (/\n/.test(s.trim()) ? withDice(dice.value, () => renderMarkdown(s, props.campaign, props.href)) : `<p>${md(s)}</p>`)
const lists = computed(() => FEATURE_LISTS.map(f => ({ ...f, items: es.value[f.id].filter(x => x.name.trim() || x.text.trim()) }))
  .filter(f => f.items.length || (f.id === 'legendary' && es.value.legendaryIntro.trim())))
const saveLabel = (short: string) => `${short.charAt(0)}${short.slice(1).toLowerCase()}`

// ---------- Clássico: linhas de texto, na ordem do D&D ----------
const lines = computed(() => {
  const s = es.value
  const out: { label: string; text: string }[] = []
  const add = (label: string, text: string) => { if (text) out.push({ label, text }) }
  add('Testes de Resistência', ABILITIES.filter(a => s.saves.includes(a.id)).map(a => `${saveLabel(a.short)} ${signed(saveBonus(s, a.id))}`).join(', '))
  add('Perícias', SKILLS.filter(k => s.skills[k.id]).map(k => `${k.label} ${signed(skillBonus(s, k.id))}`).join(', '))
  for (const r of rollLines.value) add(r.label, r.items.join(', '))
  for (const d of DAMAGE_LISTS) {
    const types = DAMAGE_TYPES.filter(t => s.damage[d.id].includes(t.id)).map(t => t.label.toLowerCase()).join(', ')
    add(d.label, [types, s[d.note].trim()].filter(Boolean).join('; '))
  }
  add('Imunidades a Condição', s.conditionImmunities.trim())
  add('Sentidos', l.value.senses)
  add('Idiomas', s.languages.trim() || '—')
  return out
})

/** Vantagens e desvantagens dos itens e traços, em texto. */
const rollLines = computed(() => [
  { id: 'adv', label: 'Vantagem', items: (es.value.bonus?.adv ?? []).map(rollLabel) },
  { id: 'dis', label: 'Desvantagem', items: (es.value.bonus?.dis ?? []).map(rollLabel) },
].filter(r => r.items.length))
const spellDamage = computed(() => derived.value.spellDamage)
/** 1d20 + o bônus, para a bandeja. */
const d20 = (n: number) => `1d20${n ? (n > 0 ? `+${n}` : `${n}`) : ''}`
const spells = computed(() => derived.value.spells)
// ---------- conjuração ----------
const casting = computed(() => {
  const s = es.value
  const c = s.spellcasting
  const list = s.spells.filter(x => x.name.trim() || x.description.trim())
  if (!c.enabled && !list.length) return null
  const ability = ABILITIES.find(a => a.id === c.ability)
  const levels = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(n => ({
    n, label: spellLevelLabel(n), slots: n === 0 ? c.cantrips : c.slots[n - 1] || null,
    spells: list.filter(x => x.level === n),
  })).filter(l => l.spells.length || (l.n > 0 && l.slots))
  return { enabled: c.enabled, ability, dc: spellDc(s), attack: spellAttack(s), cantrips: c.cantrips, levels }
})
/** Texto da linha de um nível no estilo Clássico: "1º nível (4 espaços)". */
function levelHead(l: { n: number; label: string; slots: number | null }): string {
  if (l.n === 0) return l.slots ? `Truques (à vontade, ${l.slots} conhecidos)` : 'Truques (à vontade)'
  return l.slots ? `${l.label} (${l.slots} ${l.slots === 1 ? 'espaço' : 'espaços'})` : l.label
}
const resources = computed(() => derived.value.resources)
const attacks = computed(() => derived.value.attacks)
/** Os recursos vêm logo antes da primeira lista depois dos Traços (Ações, em geral). */
const resAnchor = computed(() => lists.value.find(x => x.id !== 'traits')?.id ?? null)
/** Imunidades a condição em chips: as condições conhecidas ganham o ícone; o resto fica só com o texto. */
const conditionChips = computed(() => es.value.conditionImmunities.split(/[,;]/).map(x => x.trim()).filter(Boolean).map(text => {
  const c = CONDITIONS.find(k => k.label.toLowerCase() === text.toLowerCase())
  return { text: c ? c.label : text, icon: c ? conditionIcon(c.en) : '' }
}))

// ---------- Hub ----------
const saves = computed(() => ABILITIES.map(a => ({
  id: a.id, label: a.label, short: saveLabel(a.short), icon: abilityIcon(a.id), n: saveBonus(es.value, a.id), bonus: signed(saveBonus(es.value, a.id)), prof: es.value.saves.includes(a.id),
})))
/** Todas as perícias, em ordem alfabética; a lista é dividida em duas colunas. */
const skills = computed(() => [...SKILLS].sort((a, b) => a.label.localeCompare(b.label)).map(k => ({
  id: k.id, label: k.label, icon: skillIcon(k.id), n: skillBonus(es.value, k.id), bonus: signed(skillBonus(es.value, k.id)), rank: es.value.skills[k.id] ?? 0,
})))
/** Vantagem (1), desvantagem (−1) ou nada (0) dos itens e traços numa jogada ('check:str', 'save:dex', 'skill:furtividade'). */
const advOf = (key: string) => {
  const a = !!es.value.bonus?.adv?.includes(key), d = !!es.value.bonus?.dis?.includes(key)
  return a === d ? 0 : a ? 1 : -1
}
/** Iniciativa: um teste de Destreza (a vantagem em testes de Destreza vale para ela). */
const initiative = computed(() => mod(es.value.scores.dex))
/** Atributos de um elemento que rola 1d20 + bônus na bandeja (App.vue rola todo .dice[data-roll]). */
const roller = (label: string, bonus: number, key: string) => {
  const adv = advOf(key)
  return {
    class: 'hs-roll-el', role: 'button', tabindex: 0, 'data-roll': d20(bonus), 'data-label': label,
    'data-adv': adv || undefined, title: `Rolar ${label} (${signed(bonus)})${adv ? (adv > 0 ? ', com vantagem' : ', com desvantagem') : ''}`,
  }
}
/** Duas colunas: a primeira metade da lista na primeira, o resto na segunda. */
const skillCols = computed(() => {
  const half = Math.ceil(skills.value.length / 2)
  return [skills.value.slice(0, half), skills.value.slice(half)]
})
const passives = computed(() => PASSIVES.map(p => ({ ...p, icon: skillIcon(p.skill), value: passiveOf(es.value, p.skill) })))
const damage = computed(() => DAMAGE_LISTS.map(d => ({
  ...d,
  types: DAMAGE_TYPES.filter(t => es.value.damage[d.id].includes(t.id)).map(t => ({ id: t.id, label: t.label, icon: damageIcon(d.id, t.id) })),
  note: es.value[d.note].trim(),
})).filter(d => d.types.length || d.note))
const profs = computed(() => PROFICIENCY_GROUPS.map(g => ({
  ...g,
  items: PROFICIENCIES.filter(p => p.group === g.id && es.value.proficiencies.includes(p.id)).map(p => ({ ...p, icon: proficiencyIcon(p.id) })),
})).filter(g => g.items.length))
</script>

<template>
  <section class="hs-sb" :class="{ hub }" :aria-label="`Ficha de ${title}`">
    <header>
      <h2 class="hs-sb-name">{{ title }}</h2>
      <p v-if="l.subtitle" class="hs-sb-sub">{{ l.subtitle }}</p>
    </header>
    <hr class="hs-sb-rule" />
    <template v-if="hub">
      <div class="hs-vitals">
        <div>
          <b>Classe de Armadura</b>
          <span class="hs-vital-row"><span class="hs-vital-val"><span class="hs-ac-badge" :style="{ backgroundImage: `url(${uiIcon('Armour_class_icon_frame')})` }">{{ es.ac }}</span></span><span v-if="es.acNote.trim()" class="hs-vital-note">({{ es.acNote.trim() }})</span></span>
        </div>
        <div>
          <b>Pontos de Vida</b>
          <span class="hs-vital-row"><span class="hs-vital-val"><img class="hs-vital-ic" :src="uiIcon('HP_Icon')" alt="" />{{ es.hp }}</span><span v-if="es.hpDice.trim()" class="hs-vital-note">({{ es.hpDice.trim() }})</span></span>
        </div>
        <div v-if="es.speed.trim()">
          <b>Deslocamento</b>
          <span class="hs-vital-row"><span class="hs-vital-val"><img class="hs-vital-ic" :src="uiIcon('Creature_Speed_Icon')" alt="" />{{ es.speed }}</span></span>
        </div>
        <div v-bind="roller('Iniciativa', initiative, 'check:dex')">
          <b>Iniciativa</b>
          <span class="hs-vital-row"><span class="hs-vital-val"><img class="hs-vital-ic" :src="uiIcon('Initiative_Icon')" alt="" />{{ signed(initiative) }}</span></span>
        </div>
      </div>
    </template>
    <template v-else>
      <p><b>Classe de Armadura</b> {{ l.ac }}</p>
      <p><b>Pontos de Vida</b> {{ l.hp }}</p>
      <p v-if="es.speed.trim()"><b>Deslocamento</b> {{ es.speed }}</p>
      <p><span v-bind="roller('Iniciativa', initiative, 'check:dex')"><b>Iniciativa</b> {{ signed(initiative) }}</span></p>
    </template>
    <hr class="hs-sb-rule" />
    <div class="hs-sb-abil">
      <div v-for="a in ABILITIES" :key="a.id" v-bind="roller(`Teste de ${a.label}`, mod(es.scores[a.id]), `check:${a.id}`)">
        <img v-if="hub && abilityIcon(a.id)" class="hs-sb-ic" :src="abilityIcon(a.id)" alt="" />
        <b>{{ a.short }}</b>
        <span>{{ es.scores[a.id] }} ({{ signed(mod(es.scores[a.id])) }})</span>
      </div>
    </div>
    <hr class="hs-sb-rule" />

    <!-- ===== Clássico ===== -->
    <template v-if="!hub">
      <p v-for="line in lines" :key="line.label"><b>{{ line.label }}</b> {{ line.text }}</p>
      <p class="hs-sb-cr">
        <span v-if="l.cr"><b>Nível de Desafio</b> {{ l.cr }}</span>
        <span><b>Bônus de Proficiência</b> {{ l.pb }}</span>
      </p>
    </template>

    <!-- ===== Hub ===== -->
    <template v-else>
      <section class="hs-hx">
        <b>Testes de Resistência</b>
        <div class="hs-hx-chips hs-hx-saves">
          <span v-for="x in saves" :key="x.id" class="chip" :class="{ on: x.prof }" v-bind="roller(`Resistência de ${x.label}`, x.n, `save:${x.id}`)">
            <img v-if="x.icon" :src="x.icon" alt="" />{{ x.short }} {{ x.bonus }}
          </span>
        </div>
      </section>
      <hr class="hs-sb-rule" />

      <section class="hs-hx">
        <b>Perícias</b>
        <div class="hs-hx-skills">
          <ul v-for="(col, ci) in skillCols" :key="ci" class="hs-hx-col">
            <li v-for="k in col" :key="k.id" :class="{ prof: k.rank }" v-bind="roller(k.label, k.n, `skill:${k.id}`)">
              <img v-if="k.icon" :src="k.icon" alt="" />
              <span class="hs-hx-name" :title="k.label">{{ k.label }}</span>
              <span class="hs-hx-mark" :title="k.rank === 2 ? 'Especialista' : k.rank ? 'Proficiente' : ''">
                <template v-if="k.rank">⬢</template><template v-if="k.rank === 2">⬢</template>
              </span>
              <span class="hs-hx-num">{{ k.bonus }}</span>
            </li>
          </ul>
        </div>
      </section>
      <hr class="hs-sb-rule" />

      <template v-if="rollLines.length">
        <section v-for="r in rollLines" :key="r.id" class="hs-hx">
          <b>{{ r.label }}</b>
          <div class="hs-hx-chips"><span v-for="x in r.items" :key="x" class="chip" :class="r.id">{{ x }}</span></div>
        </section>
        <hr class="hs-sb-rule" />
      </template>

      <section class="hs-hx">
        <b>Sentidos</b>
        <ul class="hs-hx-passive">
          <li v-for="p in passives" :key="p.skill">
            <img v-if="p.icon" :src="p.icon" alt="" />
            <div class="hs-hx-num">{{ p.value }}</div>
            <span>{{ p.label }}</span>
          </li>
        </ul>
        <p v-if="es.senses.trim()" class="hs-hx-text">{{ es.senses }}</p>
      </section>

      <section v-for="d in damage" :key="d.id" class="hs-hx">
        <b>{{ d.label }}</b>
        <div v-if="d.types.length" class="hs-hx-chips">
          <span v-for="t in d.types" :key="t.id" class="chip" :class="d.id"><img v-if="t.icon" :src="t.icon" alt="" />{{ t.label }}</span>
        </div>
        <p v-if="d.note" class="hs-hx-text">{{ d.note }}</p>
      </section>

      <section v-if="conditionChips.length" class="hs-hx">
        <b>Imunidades a Condição</b>
        <div class="hs-hx-chips">
          <span v-for="c in conditionChips" :key="c.text" class="chip"><img v-if="c.icon" :src="c.icon" alt="" />{{ c.text }}</span>
        </div>
      </section>
      <section class="hs-hx">
        <b>Idiomas</b>
        <p class="hs-hx-text hs-hx-left">{{ es.languages.trim() || '—' }}</p>
      </section>

      <p v-if="l.cr"><b>Nível de Desafio</b> {{ l.cr }}</p>
      <hr class="hs-sb-rule" />
      <div class="hs-hx-pb">
        <img :src="uiIcon('Proficiency_Icon')" alt="" />
        <span>Bônus de Proficiência</span>
        <span class="hs-hx-num">{{ l.pb }}</span>
      </div>
      <div v-if="profs.length || es.toolsNote.trim()" class="hs-hx-profs">
        <div v-for="g in profs" :key="g.id">
          <b>{{ g.label }}</b>
          <ul>
            <li v-for="p in g.items" :key="p.id"><img v-if="p.icon" :src="p.icon" alt="" />{{ p.label }}</li>
          </ul>
        </div>
        <div v-if="es.toolsNote.trim()">
          <b>Outras ferramentas</b>
          <p class="hs-hx-text">{{ es.toolsNote }}</p>
        </div>
      </div>
    </template>

    <template v-for="list in lists" :key="list.id">
      <ResourcesBlock v-if="resources.length && (list.id === resAnchor)" :resources="resources" :md="md" :hub="hub" />
      <hr v-if="!list.heading" class="hs-sb-rule" />
      <h3 v-else class="hs-sb-h">{{ list.heading }}</h3>
      <p v-if="list.id === 'legendary' && es.legendaryIntro.trim()" v-html="md(es.legendaryIntro)"></p>
      <template v-if="hub && list.id === 'actions'">
        <div v-for="(a, ai) in attacks" :key="'atk' + ai" :data-label="a.name" class="hs-ic hs-atk-card" :style="rarityOf(a.rarity).color ? { '--rar': rarityOf(a.rarity).color } : undefined">
          <header class="hs-ic-head">
            <span class="hs-ic-img hs-atk-img"><img v-if="imageUrl(a.image)" :src="imageUrl(a.image)" alt="" /></span>
            <div>
              <span class="hs-atk-top">
                <b>{{ a.name }}<span v-if="a.enchant" class="hs-atk-ench" title="Encantamento"><img :src="uiIcon('Rarity_Icon')" alt="" />{{ signed(a.enchant) }}</span></b>
                <span class="hs-atk-l2">
                  <template v-for="(k, ki) in a.kinds" :key="k.label">
                    <span v-if="ki" class="hs-atk-or">ou</span>
                    <span class="hs-atk-kind"><img :src="uiIcon(k.icon + '_Icon')" alt="" />{{ k.label }}</span>
                  </template>
                </span>
              </span>
              <span class="hs-ic-type"><img v-if="imageUrl(a.typeIcon)" :src="imageUrl(a.typeIcon)" alt="" />{{ a.typeLabel }} · <span class="hs-ic-rar">{{ rarityOf(a.rarity).label }}</span></span>
            </div>
          </header>
          <ul class="hs-ic-rows hs-atk-rows">
            <li class="hs-atk-line">
              <span class="hs-atk-kind" :title="a.proficient ? 'Jogada de ataque' : 'Jogada de ataque (sem proficiência)'"><span v-html="dieIconHtml(20, '', d20(a.toHit), 'Ataque', true)"></span><b>{{ signed(a.toHit) }}</b> para acertar</span>
              <span v-if="a.reach" class="hs-atk-kind"><img :src="uiIcon(a.reach.icon + '_Icon')" alt="" />{{ a.reach.label }} <b>{{ a.reach.value }}</b></span>
            </li>
            <li class="hs-atk-blobs">
              <template v-for="(h, hi) in a.hits.filter(x => x.label !== 'Adicional')" :key="h.label">
                <span v-if="hi" class="hs-atk-or">ou</span>
                <span v-html="damageInfoHtml(h.value, h.type || 'physical', { label: h.label, alt: hi > 0 })"></span>
              </template>
            </li>
            <li v-for="(h, hi) in a.hits.filter(x => x.label === 'Adicional')" :key="'x' + hi" class="hs-ic-dmg">
              <small>Dano adicional</small>
              <span v-html="damageInfoHtml(h.value, h.type || 'physical', { label: h.label })"></span>
            </li>
            <li v-if="!a.proficient" class="hs-ic-warn"><img :src="uiIcon('Proficiency_Icon')" alt="" /><span>Sem proficiência</span></li>
          </ul>
        </div>
      </template>
      <FeatureDetails v-for="(f, i) in list.items.filter(x => !(hub && x.attack))" :key="i" :feature="f" :md="md" :block="block" :hub="hub" />
    </template>
    <ResourcesBlock v-if="resources.length && (!resAnchor)" :resources="resources" :md="md" :hub="hub" />

    <template v-if="casting">
      <h3 class="hs-sb-h">Conjuração</h3>
      <template v-if="casting.enabled && casting.ability">
        <p v-if="!hub" class="hs-sb-feat">
          <b><i>Conjuração.</i></b> A habilidade de conjuração é {{ casting.ability.label }} (CD {{ casting.dc }}, {{ signed(casting.attack ?? 0) }} para acertar<template v-if="spellDamage">, {{ signed(spellDamage) }} no dano</template>).
        </p>
        <div v-else class="hs-hx-chips hs-hx-cast">
          <span class="chip on"><img v-if="abilityIcon(casting.ability.id)" :src="abilityIcon(casting.ability.id)" alt="" />{{ casting.ability.label }}</span>
          <span class="chip"><img :src="uiIcon('Spell_Save_DC_HUD_Icon')" alt="" />CD {{ casting.dc }}</span>
          <span class="chip" data-label="Conjuração"><span v-html="dieIconHtml(20, '', d20(casting.attack ?? 0), 'Ataque de magia', true)"></span>Ataque {{ signed(casting.attack ?? 0) }}</span>
          <span v-if="spellDamage" class="chip">Dano {{ signed(spellDamage) }}</span>
        </div>
      </template>
      <div v-for="lv in casting.levels" :key="lv.n" class="hs-sb-spl">
        <p class="hs-sb-spl-h">
          <img v-if="hub" :src="uiIcon(lv.n === 0 ? 'Ico_classCantrip' : `Ico_knownSpells_lvl_0${lv.n}`)" alt="" />
          <b>{{ levelHead(lv) }}</b>
        </p>
        <SpellDetails v-for="(sp, i) in lv.spells" :key="i" :spell="sp" :md="md" :icons="hub" />
      </div>
    </template>

    <template v-if="spells.length">
      <h3 class="hs-sb-h">Magias de Itens</h3>
      <SpellDetails v-for="(sp, i) in spells" :key="'sp' + i" :spell="sp" :source="sp.item" :md="md" :icons="hub" />
    </template>
  </section>
</template>
