<script setup>
import { ref } from 'vue'
import { doRoll } from '../../core/store.js'
const bonus = ref(5)
const ca = ref(15)
const dmg = ref('1d8+3')
const res = ref(null)
function attack() {
  const b = Number(bonus.value) || 0
  const r = doRoll('1d20' + (b >= 0 ? '+' : '') + b, { label: 'Ataque' })
  if (!r) return
  const crit = r.natural === 20
  const miss = r.natural === 1
  const hit = crit || (!miss && r.total >= ca.value)
  let d = null
  if (hit) {
    const m = dmg.value.replace(/\s/g, '').match(/^(\d*)d(\d+)(.*)$/)
    const expr = crit && m ? `${2 * (Number(m[1]) || 1)}d${m[2]}${m[3]}` : dmg.value
    d = doRoll(expr, { label: crit ? 'Dano crítico' : 'Dano', adv: 0 })
  }
  res.value = { atk: r.total, nat: r.natural, hit, crit, miss, d: d?.total }
}
</script>

<template>
  <div class="w-row">
    <label>Bônus de ataque <input type="number" v-model.number="bonus" /></label>
    <label>CA do alvo <input type="number" v-model.number="ca" /></label>
    <label>Dano <input type="text" v-model="dmg" style="width:110px" /></label>
    <button class="btn sm" @click="attack">Atacar</button>
  </div>
  <p v-if="res" class="w-note" style="font-size:15px">
    d20 natural <b>{{ res.nat }}</b> → total <b>{{ res.atk }}</b> contra CA {{ ca }}:
    <b :style="{ color: res.hit ? 'var(--green)' : 'var(--red)' }">{{ res.crit ? 'ACERTO CRÍTICO' : res.miss ? 'ERRO AUTOMÁTICO' : res.hit ? 'ACERTOU' : 'ERROU' }}</b>
    <template v-if="res.hit"> · dano <b>{{ res.d }}</b>{{ res.crit ? ' (dados dobrados)' : '' }}</template>
  </p>
</template>
