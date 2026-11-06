<script setup>
// Editor dos seis Parâmetros (método de geração, distribuição e aumento da Linhagem).
// Usado na ficha completa e no passo 4 do assistente de criação.
import { computed } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import { PARAMS } from '../lib/sheets.js'
import { fmtMod, rollDie } from '../../../core/dice.js'
import { doRoll } from '../../../core/store.js'
import { paramIcon } from '../lib/iconmap.js'

const props = defineProps({ sheet: { type: Object, required: true }, d: { type: Object, required: true }, wizard: Boolean })
const s = computed(() => props.sheet)

const METHODS = [['compra', 'Compra de pontos'], ['padrao', 'Arranjo padrão'], ['rolagem', 'Rolagem 4d6'], ['manual', 'Manual']]
const COST = { 8: 0, 9: 1, 10: 2, 11: 3, 12: 4, 13: 5, 14: 7, 15: 9 }
const pointsSpent = computed(() => Object.values(s.value.base).reduce((t, v) => t + (COST[v] ?? 99), 0))
defineExpose({ pointsSpent })

function setMethod(m) {
  s.value.metodo = m
  if (m === 'compra') s.value.base = { pot: 8, ref: 8, res: 8, log: 8, esp: 8, mag: 8 }
  if (m === 'padrao') s.value.base = { pot: 15, ref: 14, res: 13, log: 12, esp: 10, mag: 8 }
  if (m === 'rolagem') rollStats()
}
function rollStats() {
  const vals = Array.from({ length: 6 }, () => { const r = [1, 2, 3, 4].map(() => rollDie(6)).sort((a, b) => b - a); return r[0] + r[1] + r[2] })
  s.value.rolados = vals
  PARAMS.forEach((p, i) => { s.value.base[p.id] = vals[i] })
}
function step(id, delta) {
  const v = s.value.base[id] + delta
  if (s.value.metodo === 'compra') { if (v < 8 || v > 15) return; if (pointsSpent.value - COST[s.value.base[id]] + COST[v] > 27) return }
  if (v < 1 || v > 20) return
  s.value.base[id] = v
}
function swap(id, other) { [s.value.base[id], s.value.base[other]] = [s.value.base[other], s.value.base[id]] }
const rollCheck = (label, bonus) => doRoll('1d20' + (bonus >= 0 ? '+' : '') + bonus, { label })
const primary = computed(() => props.d.arch?.ficha['Parâmetro principal'] || '')
</script>

<template>
  <div class="params-editor">
    <div class="seg no-print">
      <button v-for="[k, l] in METHODS" :key="k" class="chip" :class="{ on: s.metodo === k }" @click="setMethod(k)">{{ l }}</button>
    </div>
    <p class="w-note no-print" v-if="s.metodo === 'compra'">Pontos: <b :style="{ color: pointsSpent > 27 ? 'var(--red)' : pointsSpent === 27 ? 'var(--green)' : 'inherit' }">{{ 27 - pointsSpent }}</b> restantes de 27 (valores de 8 a 15 antes da Linhagem).</p>
    <p class="w-note no-print" v-if="s.metodo === 'padrao'">Distribua 15, 14, 13, 12, 10 e 8: use as setas para trocar os valores entre Parâmetros.</p>
    <p class="w-note no-print" v-if="s.metodo === 'rolagem'">Rolados: <b>{{ s.rolados.join(' · ') }}</b> <button class="btn sm ghost" @click="rollStats">Rolar de novo</button></p>
    <p class="w-note no-print" v-if="wizard && primary">Parâmetro principal do Arquétipo: <b>{{ primary }}</b>.</p>
    <table class="ptable">
      <thead><tr><th>Parâmetro</th><th class="num">Base</th><th class="num">Linh.</th><th v-if="!wizard" class="num">Evol.</th><th class="num">Valor</th><th class="num">Mod.</th></tr></thead>
      <tbody>
        <tr v-for="(p, i) in PARAMS" :key="p.id" :class="{ prim: primary.includes(p.name) }">
          <td><MdiIcon :name="paramIcon(p.name)" :size="18" /> <b>{{ p.name }}</b></td>
          <td class="num">
            <template v-if="s.metodo === 'padrao'">
              <button class="mini no-print" :disabled="i === 0" @click="swap(p.id, PARAMS[i - 1].id)">▲</button>{{ s.base[p.id] }}<button class="mini no-print" :disabled="i === 5" @click="swap(p.id, PARAMS[i + 1].id)">▼</button>
            </template>
            <template v-else-if="s.metodo === 'manual' || s.metodo === 'rolagem'"><input type="number" min="1" max="20" v-model.number="s.base[p.id]" class="tiny" /></template>
            <template v-else><button class="mini no-print" @click="step(p.id, -1)">−</button>{{ s.base[p.id] }}<button class="mini no-print" @click="step(p.id, 1)">+</button></template>
          </td>
          <td class="num">{{ d.bonus[p.id] ? '+' + d.bonus[p.id] : '' }}</td>
          <td v-if="!wizard" class="num">{{ d.evoBonus[p.id] ? '+' + d.evoBonus[p.id] : '' }}</td>
          <td class="num"><b class="pval">{{ d.final[p.id] }}</b></td>
          <td class="num"><button class="dice" @click="rollCheck('Teste de ' + p.name, d.mod[p.id])">{{ fmtMod(d.mod[p.id]) }}</button></td>
        </tr>
      </tbody>
    </table>
    <div class="subbox">
      <b>Aumento da Linhagem</b>
      <div class="w-row">
        <select v-model="s.bonusModo"><option value="2-1">+2 em um e +1 em outro</option><option value="1-1-1">+1 em três</option><option value="2">Só +2 (Prodígio)</option></select>
        <template v-if="s.bonusModo !== '1-1-1'">
          <select v-model="s.bonus2"><option value="">+2 em…</option><option v-for="p in PARAMS" :key="p.id" :value="p.id">{{ p.name }}</option></select>
          <select v-if="s.bonusModo === '2-1'" v-model="s.bonus1"><option value="">+1 em…</option><option v-for="p in PARAMS" :key="p.id" :value="p.id" :disabled="p.id === s.bonus2">{{ p.name }}</option></select>
        </template>
        <template v-else>
          <select v-for="k in 3" :key="k" v-model="s.bonus111[k - 1]"><option value="">+1 em…</option><option v-for="p in PARAMS" :key="p.id" :value="p.id">{{ p.name }}</option></select>
        </template>
      </div>
    </div>
  </div>
</template>
