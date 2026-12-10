<script setup lang="ts">
// O que um item ou um traço faz na ficha (Effects): bônus de atributo, testes, CA e perícias, deslocamento,
// bônus de ataque e de dano, vantagem e desvantagem, defesas, proficiências, ações, magias e recursos.
// Tudo é calculado na ficha (items.ts). Altera o objeto recebido; emite change a cada mudança feita por
// botão (os campos já disparam o change nativo).
import { computed, ref } from 'vue'
import { Plus, X } from 'lucide-vue-next'
import IconFeatureList from './IconFeatureList.vue'
import ResourceList from './ResourceList.vue'
import SpellList from './SpellList.vue'
import {
  ABILITIES, ATTACK_SCOPES, CONDITIONS, DAMAGE_TYPES, PROFICIENCIES, ROLL_MODES, SKILLS, SPEED_TYPES, rollLabel,
  type Ability, type Effects, type Resource, type RollMode,
} from '../sheet'
import { abilityIcon, conditionIcon, damageIcon, proficiencyIcon, skillIcon, uiIcon } from '../images'

const props = defineProps<{ fx: Effects; existing?: Resource[]; classes?: string[] }>()
const emit = defineEmits<{ change: [] }>()
const e = computed(() => props.fx)
const changed = () => emit('change')

const int = (v: string): number => { const n = Math.trunc(Number(v)); return Number.isFinite(n) ? n : 0 }
/** Bônus num mapa: zero tira a chave. */
function setBonus(map: Record<string, number | undefined>, key: string, v: string) {
  const n = int(v)
  if (n) map[key] = n
  else delete map[key]
}
function toggle<T>(list: T[], v: T) {
  const i = list.indexOf(v)
  if (i >= 0) list.splice(i, 1)
  else list.push(v)
  changed()
}
const damageLabelOf = (id: string) => DAMAGE_TYPES.find(d => d.id === id)?.label ?? ''

// ---------- perícias ----------
const skillRows = computed(() => SKILLS.filter(k => e.value.skillBonus[k.id] !== undefined))
const newSkill = ref('')
function addSkill() {
  if (!newSkill.value) return
  e.value.skillBonus[newSkill.value] = 1
  newSkill.value = ''
  changed()
}
const removeSkill = (id: string) => { delete e.value.skillBonus[id]; changed() }

// ---------- deslocamento (metros; vazio = não concede) ----------
function setSpeed(id: string, v: string) {
  const sp = e.value.speeds as Record<string, number | undefined>
  if (v.trim() === '') delete sp[id]
  else { const n = Number(v.replace(',', '.')); sp[id] = Number.isFinite(n) ? Math.max(0, n) : 0 }
}

// ---------- vantagem e desvantagem ----------
const ROLL_GROUPS = [
  { label: 'Testes de atributo', keys: ABILITIES.map(a => `check:${a.id}`) },
  { label: 'Testes de resistência', keys: ABILITIES.map(a => `save:${a.id}`) },
  { label: 'Perícias', keys: SKILLS.map(k => `skill:${k.id}`) },
]
const rollRows = computed(() => Object.entries(e.value.rolls))
const newRoll = ref('')
const newMode = ref<RollMode>('adv')
function addRoll() {
  if (!newRoll.value) return
  e.value.rolls[newRoll.value] = newMode.value
  newRoll.value = ''
  changed()
}
const removeRoll = (k: string) => { delete e.value.rolls[k]; changed() }
</script>

<template>
  <div class="hs-fx">
    <!-- ===== bônus ===== -->
    <section class="hs-isf-sect">
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Abilities_Icon')" alt="" />Bônus de atributo</p>
      <div class="hs-isf-six">
        <label v-for="a in ABILITIES" :key="a.id" :title="a.label">
          <img v-if="abilityIcon(a.id)" :src="abilityIcon(a.id)" alt="" /><span>{{ a.short }}</span>
          <input :value="e.abilityBonus[a.id] ?? ''" type="number" placeholder="0" @input="setBonus(e.abilityBonus, a.id, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Saving_Throw_Icon')" alt="" />Bônus em testes de resistência</p>
      <div class="hs-isf-six">
        <label v-for="a in ABILITIES" :key="a.id" :title="a.label">
          <img v-if="abilityIcon(a.id)" :src="abilityIcon(a.id)" alt="" /><span>{{ a.short }}</span>
          <input :value="e.saveBonus[a.id as Ability] ?? ''" type="number" placeholder="0" @input="setBonus(e.saveBonus, a.id, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <div class="hs-fields">
        <label class="hs-isf-num">
          <span class="hs-inline-h"><img :src="uiIcon('Armour_Class_Icon')" alt="" />Bônus de CA</span>
          <input :value="e.acBonus || ''" type="number" placeholder="0" @input="e.acBonus = int(($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <p class="hs-sf-h">Bônus de perícia</p>
      <div v-for="k in skillRows" :key="k.id" class="hs-isf-skill">
        <img v-if="skillIcon(k.id)" :src="skillIcon(k.id)" alt="" /><span>{{ k.label }}</span>
        <input :value="e.skillBonus[k.id]" type="number" @input="setBonus(e.skillBonus, k.id, ($event.target as HTMLInputElement).value)" />
        <button type="button" class="btn ghost sm icon" :aria-label="`Remover ${k.label}`" @click="removeSkill(k.id)"><X :size="14" /></button>
      </div>
      <div class="hs-isf-skill">
        <select v-model="newSkill" aria-label="Perícia" @change.stop><option value="">Escolher perícia…</option><option v-for="k in SKILLS.filter(x => e.skillBonus[x.id] === undefined)" :key="k.id" :value="k.id">{{ k.label }}</option></select>
        <button type="button" class="btn ghost sm" :disabled="!newSkill" @click="addSkill"><Plus :size="14" /> Perícia</button>
      </div>
    </section>

    <!-- ===== deslocamento, ataque e dano ===== -->
    <section class="hs-isf-sect">
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Creature_Speed_Icon')" alt="" />Tipo de deslocamento <small class="hs-meta">metros · caminhada soma; os outros dão o deslocamento (0 = igual ao de caminhada)</small></p>
      <div class="hs-isf-six hs-fx-five">
        <label v-for="t in SPEED_TYPES" :key="t.id">
          <span>{{ t.label }}</span>
          <input :value="e.speeds[t.id] ?? ''" type="number" step="1.5" min="0" placeholder="—" @input="setSpeed(t.id, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Attack_Roll_Icon')" alt="" />Bônus de ataque</p>
      <div class="hs-isf-six hs-fx-four">
        <label v-for="sc in ATTACK_SCOPES" :key="sc.id">
          <span>{{ sc.label }}</span>
          <input :value="e.attackBonus[sc.id] ?? ''" type="number" placeholder="0" @input="setBonus(e.attackBonus, sc.id, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <p class="hs-sf-h">Bônus de dano</p>
      <div class="hs-isf-six hs-fx-four">
        <label v-for="sc in ATTACK_SCOPES" :key="sc.id">
          <span>{{ sc.label }}</span>
          <input :value="e.damageBonus[sc.id] ?? ''" type="number" placeholder="0" @input="setBonus(e.damageBonus, sc.id, ($event.target as HTMLInputElement).value)" />
        </label>
      </div>
      <p class="hs-sf-h">Vantagem ou desvantagem</p>
      <div v-for="[k, m] in rollRows" :key="k" class="hs-isf-skill hs-fx-roll">
        <span class="chip" :class="m">{{ m === 'adv' ? 'Vantagem' : 'Desvantagem' }}</span><span>{{ rollLabel(k) }}</span>
        <button type="button" class="btn ghost sm icon" :aria-label="`Remover ${rollLabel(k)}`" @click="removeRoll(k)"><X :size="14" /></button>
      </div>
      <div class="hs-isf-skill hs-fx-roll" @change.stop>
        <select v-model="newMode" aria-label="Vantagem ou desvantagem"><option v-for="r in ROLL_MODES" :key="r.id" :value="r.id">{{ r.label }}</option></select>
        <select v-model="newRoll" aria-label="Jogada">
          <option value="">Escolher jogada…</option>
          <optgroup v-for="g in ROLL_GROUPS" :key="g.label" :label="g.label">
            <option v-for="k in g.keys.filter(x => !e.rolls[x])" :key="k" :value="k">{{ rollLabel(k) }}</option>
          </optgroup>
        </select>
        <button type="button" class="btn ghost sm" :disabled="!newRoll" @click="addRoll"><Plus :size="14" /> Jogada</button>
      </div>
    </section>

    <!-- ===== defesas e proficiências ===== -->
    <section class="hs-isf-sect">
      <p class="hs-sf-h">Resistência a dano</p>
      <div class="hs-chips">
        <button v-for="d in DAMAGE_TYPES" :key="d.id" type="button" class="chip" :class="{ on: e.resist.includes(d.id) }" :aria-pressed="e.resist.includes(d.id)" @click="toggle(e.resist, d.id)">
          <img v-if="damageIcon('resistant', d.id)" class="hs-chip-ic" :src="damageIcon('resistant', d.id)" alt="" />{{ damageLabelOf(d.id) }}
        </button>
      </div>
      <p class="hs-sf-h">Imunidade a dano</p>
      <div class="hs-chips">
        <button v-for="d in DAMAGE_TYPES" :key="d.id" type="button" class="chip" :class="{ on: e.immune.includes(d.id) }" :aria-pressed="e.immune.includes(d.id)" @click="toggle(e.immune, d.id)">
          <img v-if="damageIcon('immune', d.id)" class="hs-chip-ic" :src="damageIcon('immune', d.id)" alt="" />{{ damageLabelOf(d.id) }}
        </button>
      </div>
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Condition_Type_Icon.webp')" alt="" />Imunidade a condição</p>
      <div class="hs-chips">
        <button v-for="c in CONDITIONS" :key="c.id" type="button" class="chip" :class="{ on: e.conditions.includes(c.id) }" :aria-pressed="e.conditions.includes(c.id)" @click="toggle(e.conditions, c.id)">
          <img v-if="conditionIcon(c.en)" class="hs-chip-ic" :src="conditionIcon(c.en)" alt="" />{{ c.label }}
        </button>
      </div>
      <p class="hs-sf-h hs-ifl-h"><img :src="uiIcon('Proficiency_Icon')" alt="" />Proficiência</p>
      <div class="hs-chips">
        <button v-for="p in PROFICIENCIES" :key="p.id" type="button" class="chip" :class="{ on: e.proficiencies.includes(p.id) }" :aria-pressed="e.proficiencies.includes(p.id)" @click="toggle(e.proficiencies, p.id)">
          <img v-if="proficiencyIcon(p.id)" class="hs-chip-ic" :src="proficiencyIcon(p.id)" alt="" />{{ p.label }}
        </button>
      </div>
    </section>

    <!-- ===== o que concede ===== -->
    <section class="hs-isf-sect">
      <slot name="feats" />
      <IconFeatureList :list="e.actions" set="action" label="Ações" one="Ação" :icon="uiIcon('Attack_Roll_Icon')" />
      <SpellList :list="e.spells" :classes="classes" />
      <ResourceList :list="e.resources" :existing="existing ?? []" />
    </section>
  </div>
</template>
