<script setup>
// Ficha de um Poder (Cap. 8), em blocos um abaixo do outro; ao lado de cada bloco, o custo
// (ícone do Orçamento, em verde) e a descrição do que foi escolhido:
//   Atributo (e a CD que o Poder usa) · Tipo e Duração · Alvo, Quantidade e Alcance · Efeitos
// Na ficha o nível é fixo (lockLevel); na calculadora dá para trocar.
import { computed, watch } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import DieIcon from './DieIcon.vue'
import IconPick from './IconPick.vue'
import CostTag from './CostTag.vue'
import { FIELDS, NIVEIS, NIVEL, ALVOS, ALVO, DURS, DUR_INFO, EFEITOS, ESPECIAIS, EFEITO, DICE_EFFECTS, USO_ICON, CD_LABEL, CD_ICON, powerCost, semAlcance, plural } from '../lib/powers.js'
import { ATTRS, ATTR, damageDie } from '../lib/sheets.js'

const props = defineProps({
  power: { type: Object, required: true }, n: Number, attrs: Object,
  compact: Boolean, lockLevel: Boolean, breakdown: Boolean, capitalista: Boolean
})
const p = computed(() => props.power)
const N = computed(() => NIVEL[p.value.nivel])
const A = computed(() => ALVO[p.value.alvo])
const at = computed(() => ATTR[p.value.attr])
const cost = computed(() => powerCost(p.value, { capitalista: props.capitalista }))
const val = computed(() => props.attrs ? (props.attrs[p.value.attr] || 0) : null)
const die = computed(() => val.value == null ? null : damageDie(val.value))

// opções dos seletores: ícone e nome, na cor de cada um
const INK = 'var(--ink)'
const nivelOpts = NIVEIS.map(x => ({ value: x.id, label: x.nome, icon: x.icon, color: x.color }))
const attrOpts = ATTRS.map(a => ({ value: a.id, label: a.name, icon: a.icon, color: a.color }))
const usoOpts = computed(() => N.value.usos.map(u => ({ value: u, label: u, icon: USO_ICON[u], color: INK })))
const durOpts = computed(() => DURS.map(d => ({ value: d.id, label: d.nome, icon: d.icon, color: d.color, disabled: !N.value.dur.includes(d.id) })))
const alvoOpts = ALVOS.map(a => ({ value: a.id, label: a.nome, icon: a.icon, color: a.color }))
const efOpts = computed(() => [
  { group: 'Efeitos' }, ...EFEITOS.map(e => ({ value: e.id, label: e.nome, icon: e.icon, color: e.color })),
  ...(p.value.nivel === 'inconstitucional' ? [{ group: 'Efeitos Inconstitucionais' }, ...ESPECIAIS.map(e => ({ value: e.id, label: e.nome, icon: e.icon, color: e.color }))] : [])
])

// o nível limita Durações, o tipo de uso e os Efeitos Inconstitucionais
watch(() => p.value.nivel, () => {
  const n = N.value
  if (!n.dur.includes(p.value.dur)) p.value.dur = 'inst'
  if (!n.usos.includes(p.value.uso)) p.value.uso = n.usos[0]
  if (n.id !== 'inconstitucional') p.value.efeitos = p.value.efeitos.filter(e => !EFEITO[e.id]?.special)
  if (!p.value.efeitos.length) p.value.efeitos.push({ id: '', extra: 0 })
})
const addEfeito = () => p.value.efeitos.push({ id: '', extra: 0 })
const setEfeito = (e, id) => { e.id = id; e.extra = 0 }
const step = (e, d) => { e.extra = Math.max(0, (Number(e.extra) || 0) + d) }
const efCost = i => cost.value.parts.efeitos[i] || 0
</script>

<template>
  <div class="hp-pw" :class="['lv-' + p.nivel, { compact }]">
    <div class="hp-pw-head">
      <span v-if="n" class="hp-pw-n" :title="N.nome">{{ n }}</span>
      <IconPick v-if="!lockLevel" v-model="p.nivel" :options="nivelOpts" label="Nível" class="hp-pw-lvpick" />
      <span v-else class="hp-pw-lv"><MdiIcon :name="N.icon" :size="15" />{{ N.nome }}</span>
      <input class="hp-pw-name" v-model="p.nome" placeholder="Nome do Poder" aria-label="Nome do Poder" />
      <CostTag :units="cost.total" :size="18" class="hp-pw-total" />
    </div>

    <!-- Atributo, e a CD que o Poder usa -->
    <div class="hp-pw-block">
      <div class="hp-pw-fields">
        <div class="fld"><span><MdiIcon :name="FIELDS.Atributo" :size="15" /> Atributo</span><IconPick v-model="p.attr" :options="attrOpts" label="Atributo" /></div>
      </div>
      <div class="hp-pw-side">
        <span class="hp-pw-cd"><MdiIcon :name="CD_ICON[N.cd]" :size="16" /><b>{{ CD_LABEL[N.cd] }}{{ N.cd === 'atributo' && val != null ? ' ' + (8 + val) : '' }}</b></span>
        <small v-if="N.cd === 'defesa'">Rola d20 + {{ val ?? at.name }} contra a Defesa do alvo.</small>
        <small v-else>O alvo testa {{ at.name }} contra CD 8 + {{ val ?? 'atributo' }}. No sucesso, resiste ou sofre metade do dano.</small>
      </div>
    </div>

    <!-- Tipo e Duração -->
    <div class="hp-pw-block">
      <div class="hp-pw-fields">
        <div class="fld"><span><MdiIcon :name="FIELDS.Tipo" :size="15" /> Tipo</span><IconPick v-model="p.uso" :options="usoOpts" label="Tipo" /></div>
        <div class="fld"><span><MdiIcon :name="FIELDS.Duração" :size="15" /> Duração</span><IconPick v-model="p.dur" :options="durOpts" label="Duração" /></div>
      </div>
      <div class="hp-pw-side">
        <CostTag :units="cost.parts.dur" plus />
        <small>{{ DUR_INFO[p.dur]?.desc }}</small>
      </div>
    </div>

    <!-- Alvo, Quantidade e Alcance -->
    <div class="hp-pw-block">
      <div class="hp-pw-fields">
        <div class="fld"><span><MdiIcon :name="FIELDS.Alvo" :size="15" /> Alvo</span><IconPick v-model="p.alvo" :options="alvoOpts" label="Alvo" /></div>
        <label v-if="A.add" class="fld"><span><MdiIcon :name="FIELDS.Quantidade" :size="15" /> Quantidade</span><input type="number" v-model.number="p.extras" min="0" max="20" /></label>
        <label v-if="!semAlcance(p.alvo)" class="fld"><span><MdiIcon :name="FIELDS.Alcance" :size="15" /> Alcance</span><input type="number" v-model.number="p.alcance" min="0" :max="val ?? 12" /></label>
      </div>
      <div class="hp-pw-side">
        <CostTag :units="cost.parts.alvo + cost.parts.alcance" plus />
        <small>{{ A.desc }}.<template v-if="A.add && p.extras"> +{{ p.extras }} a mais.</template><template v-if="!semAlcance(p.alvo)"> Alcance {{ p.alcance || 0 }}: até {{ p.alcance || 0 }} Território{{ p.alcance == 1 ? '' : 's' }} de distância{{ val != null ? ' (máximo ' + val + ')' : '' }}.</template></small>
      </div>
    </div>

    <!-- Efeitos -->
    <div v-for="(e, i) in p.efeitos" :key="i" class="hp-pw-block hp-pw-efblock">
      <div class="hp-pw-fields">
        <div class="fld"><span><MdiIcon :name="FIELDS.Efeito" :size="15" /> Efeito {{ p.efeitos.length > 1 ? i + 1 : '' }}</span>
          <IconPick :model-value="e.id" @update:model-value="v => setEfeito(e, v)" :options="efOpts" label="Efeito" placeholder="Escolha o Efeito…" /></div>
        <div v-if="EFEITO[e.id] && !EFEITO[e.id].special" class="fld"><span><MdiIcon :name="FIELDS.Quantidade" :size="15" /> Quantidade</span>
          <span class="hp-step">
            <button type="button" class="mini" :disabled="!e.extra" @click="step(e, -1)">−</button>
            <span class="hp-step-v">{{ 1 + (e.extra || 0) }} {{ plural(1 + (e.extra || 0), EFEITO[e.id].item) }}</span>
            <button type="button" class="mini" @click="step(e, 1)">+</button>
          </span></div>
        <button v-if="p.efeitos.length > 1" type="button" class="mini hp-pw-del" title="Tirar este Efeito" @click="p.efeitos.splice(i, 1)">×</button>
      </div>
      <div class="hp-pw-side">
        <CostTag v-if="EFEITO[e.id]" :units="efCost(i)" plus />
        <small v-if="EFEITO[e.id]">{{ EFEITO[e.id].desc }}.</small>
        <!-- fórmula completa dos Efeitos que rolam o dado do atributo -->
        <span v-if="DICE_EFFECTS[e.id]" class="hp-pw-formula">
          <DieIcon v-if="die" :n="die" :count="1 + (e.extra || 0)" :size="18" />
          <template v-else>{{ 1 + (e.extra || 0) }} × {{ val != null ? 'sem dado' : 'Dado' }}</template>
          <template v-if="DICE_EFFECTS[e.id].addAttr">
            + <template v-if="val != null">{{ val }}</template>
            <MdiIcon :name="at.icon" :size="16" :style="{ color: at.color }" /><b :style="{ color: at.color }">{{ at.name }}</b>
          </template>
          {{ DICE_EFFECTS[e.id].label }}
        </span>
      </div>
    </div>
    <button type="button" class="btn sm ghost hp-pw-add" @click="addEfeito">+ Efeito</button>

    <table v-if="breakdown" class="hp-pw-break">
      <tbody>
        <tr v-for="[k, v] in cost.linhas" :key="k"><td>{{ k }}</td><td><template v-if="v < 0">−</template><CostTag :units="Math.abs(v)" :plus="v > 0" /></td></tr>
        <tr class="tot"><td>Total</td><td><CostTag :units="cost.total" /></td></tr>
      </tbody>
    </table>

    <label v-if="!compact" class="fld hp-pw-desc"><span><MdiIcon :name="FIELDS.Descrição" :size="15" /> Descrição</span>
      <textarea v-model="p.desc" rows="2"></textarea></label>
    <p v-if="p.nivel === 'inconstitucional'" class="hp-pw-foot"><span class="hp-pw-warn"><MdiIcon name="stamper" :size="14" /> +1 Processo a cada uso</span></p>
  </div>
</template>
