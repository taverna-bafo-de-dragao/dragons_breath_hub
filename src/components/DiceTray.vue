<script setup>
import { ref, computed } from 'vue'
import { Dices, X, Trash2 } from 'lucide-vue-next'
import { store, doRoll } from '../core/store.js'

const expr = ref('1d20')
const quick = ['d4', 'd6', 'd8', 'd10', 'd12', 'd20', 'd100']
const last = computed(() => store.dice.last)
const err = ref(false)

function rollExpr(e) {
  err.value = !doRoll(e)
}
const flag = computed(() => {
  const r = last.value
  if (!r || r.natural == null) return null
  if (r.natural === 20) return 'crit'
  if (r.natural === 1) return 'fumble'
  return null
})
const sign = s => (s < 0 ? '−' : '+')
</script>

<template>
  <button class="dice-fab" @click="store.dice.open = !store.dice.open" :aria-label="store.dice.open ? 'Fechar dados' : 'Abrir dados'" title="Dados (D)">
    <X v-if="store.dice.open" :size="28" /><Dices v-else :size="30" />
  </button>
  
    <section v-if="store.dice.open" class="dice-panel anim-pop" aria-label="Bandeja de dados">
      <div class="dice-head">BANDEJA DE DADOS <button class="btn icon sm ghost" style="background:transparent;border:0;color:#000" @click="store.dice.open = false" aria-label="Fechar"><X :size="18" /></button></div>
      <div class="dice-body">
        <div class="result" v-if="last">
          <div class="total roll-in" :key="last.at" :class="flag">{{ last.total }}</div>
          <div class="expr">{{ last.label ? last.label + ' · ' : '' }}{{ last.expr }}<template v-if="last.adv"> · {{ last.adv > 0 ? 'Vantagem' : 'Desvantagem' }}</template></div>
          <div class="breakdown">
            <template v-for="(p, i) in last.parts" :key="i">
              <span v-if="i > 0 || p.sign < 0"> {{ sign(p.sign) }} </span>
              <template v-if="p.rolls"><span v-for="(v, j) in p.rolls" :key="j" class="die-face" :class="{ drop: !p.kept.includes(j) }">{{ v }}</span></template>
              <template v-else>{{ p.label }}</template>
            </template>
          </div>
          <span v-if="flag === 'crit'" class="flag crit">20 natural · acerto crítico!</span>
          <span v-if="flag === 'fumble'" class="flag fumble">1 natural · erro automático</span>
        </div>
        <div class="dice-quick">
          <button v-for="d in quick" :key="d" @click="rollExpr('1' + d)">{{ d }}</button>
        </div>
        <div class="adv-row">
          <button class="chip" :class="{ on: store.dice.adv < 0 }" @click="store.dice.adv = store.dice.adv < 0 ? 0 : -1">Desvantagem</button>
          <button class="chip" :class="{ on: store.dice.adv === 0 }" @click="store.dice.adv = 0">Normal</button>
          <button class="chip" :class="{ on: store.dice.adv > 0 }" @click="store.dice.adv = store.dice.adv > 0 ? 0 : 1">Vantagem</button>
        </div>
        <form class="dice-form" @submit.prevent="rollExpr(expr)">
          <input v-model="expr" type="text" placeholder="ex.: 2d6+3, 4d6kh3" aria-label="Expressão de dados" :style="err ? 'border-color: var(--red)' : ''" />
          <button class="btn" type="submit">Rolar</button>
        </form>
        <p class="w-note" style="margin:-4px 0 10px">Vantagem e Desvantagem valem para rolagens de 1d20. Clique em qualquer dado do livro para rolar.</p>
        <div v-if="store.dice.history.length > 1">
          <div class="w-row" style="justify-content:space-between"><b style="font:700 13px var(--font-ui);letter-spacing:1.5px;color:var(--ink-3)">HISTÓRICO</b>
            <button class="btn sm ghost" @click="store.dice.history.splice(1)"><Trash2 :size="14" /> Limpar</button></div>
          <ul class="history">
            <li v-for="h in store.dice.history.slice(1)" :key="h.at"><span>{{ h.label ? h.label + ' · ' : '' }}{{ h.expr }}{{ h.adv ? (h.adv > 0 ? ' (V)' : ' (D)') : '' }}</span><b>{{ h.total }}</b></li>
          </ul>
        </div>
      </div>
    </section>
  
</template>
