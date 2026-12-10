<script setup>
import { ref, computed } from 'vue'
import { Dices, X, Trash2, ChevronDown } from 'lucide-vue-next'
import { store, doRoll } from '../core/store.js'

// Ícones dos dados (D4–D12 na cor de cada tipo de dano; D20) e os símbolos de vantagem e desvantagem
const DICE = import.meta.glob('../stories/img/dnd/dice/D*.png', { eager: true, query: '?url', import: 'default' })
const UI = import.meta.glob('../stories/img/dnd/interface/{Advantage,Disadvantage}_Icon.png', { eager: true, query: '?url', import: 'default' })
const diceUrl = name => DICE[`../stories/img/dnd/dice/${name}.png`] || ''
const advIcon = UI['../stories/img/dnd/interface/Advantage_Icon.png']
const disIcon = UI['../stories/img/dnd/interface/Disadvantage_Icon.png']

/** O ícone de um dado de `f` faces no tipo `type` (Fire, Physical, Healing…); d100 usa o D10. */
function dieIcon(f, type) {
  if (f === 20) return diceUrl('D20')
  const n = f === 100 ? 10 : f
  if (![4, 6, 8, 10, 12].includes(n)) return ''
  return diceUrl(`D${n}_${type || 'Physical'}`) || diceUrl(`D${n}_Physical`)
}
const bg = url => (url ? { '--die-bg': `url("${url}")` } : undefined)
/** Faces do termo de dados: "1d8" → 8; "d20" → 20. */
const facesOf = p => Number(String(p.label).split('d')[1]) || 0
/** O dado principal de uma rolagem (o primeiro termo com dados): o fundo do total. */
const mainIcon = r => { const p = r?.parts.find(x => x.rolls); return p ? dieIcon(facesOf(p), r.type) : '' }

const expr = ref('1d20')
const quick = [4, 6, 8, 10, 12, 20, 100]
const last = computed(() => store.dice.last)
const err = ref(false)
/** Histórico recolhido por padrão. */
const showHistory = ref(false)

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
const damageTotal = h => (h.damage?.length ? h.damage.map(d => d.total).join(' / ') : '')
</script>

<template>
  <button class="dice-fab" @click="store.dice.open = !store.dice.open" :aria-label="store.dice.open ? 'Fechar dados' : 'Abrir dados'" title="Dados (D)">
    <X v-if="store.dice.open" :size="28" /><Dices v-else :size="30" />
  </button>

    <section v-if="store.dice.open" class="dice-panel anim-pop" aria-label="Bandeja de dados">
      <div class="dice-head">BANDEJA DE DADOS <button class="btn icon sm ghost" style="background:transparent;border:0;color:#000" @click="store.dice.open = false" aria-label="Fechar"><X :size="18" /></button></div>
      <div class="dice-body">
        <div class="adv-row">
          <button class="chip" :class="{ on: store.dice.adv < 0 }" @click="store.dice.adv = store.dice.adv < 0 ? 0 : -1"><img :src="disIcon" alt="" />Desvantagem</button>
          <button class="chip" :class="{ on: store.dice.adv === 0 }" @click="store.dice.adv = 0">Normal</button>
          <button class="chip" :class="{ on: store.dice.adv > 0 }" @click="store.dice.adv = store.dice.adv > 0 ? 0 : 1"><img :src="advIcon" alt="" />Vantagem</button>
        </div>
        <div class="result" v-if="last">
          <div class="total roll-in" :key="last.at" :class="[flag, { 'has-die': mainIcon(last) }]" :style="bg(mainIcon(last))">{{ last.total }}</div>
          <!-- só o nome da rolagem: a expressão e a vantagem já aparecem nos dados -->
          <div class="expr">{{ last.label || 'Rolagem' }}</div>
          <div class="breakdown">
            <template v-for="(p, i) in last.parts" :key="i">
              <span v-if="i > 0 || p.sign < 0" class="op"> {{ sign(p.sign) }} </span>
              <template v-if="p.rolls"><span v-for="(v, j) in p.rolls" :key="j" class="die-face" :class="{ drop: !p.kept.includes(j), 'has-die': dieIcon(facesOf(p), last.type) }" :style="bg(dieIcon(facesOf(p), last.type))" :title="'d' + facesOf(p)">{{ v }}</span></template>
              <span v-else class="flat">{{ p.label }}</span>
            </template>
          </div>
          <span v-if="flag === 'crit'" class="flag crit">20 natural · acerto crítico!</span>
          <span v-if="flag === 'fumble'" class="flag fumble">1 natural · erro automático</span>

          <!-- ataque: o dano logo abaixo (no crítico, com os dados em dobro) -->
          <div v-if="last.damage?.length" class="dmg-rolls">
            <div v-for="(d, k) in last.damage" :key="k" class="dmg-roll">
              <div class="total sm roll-in" :class="{ 'has-die': mainIcon(d) }" :style="bg(mainIcon(d))">{{ d.total }}</div>
              <div class="expr">{{ d.label || 'Dano' }}</div>
              <div class="breakdown">
                  <template v-for="(p, i) in d.parts" :key="i">
                    <span v-if="i > 0 || p.sign < 0" class="op"> {{ sign(p.sign) }} </span>
                    <template v-if="p.rolls"><span v-for="(v, j) in p.rolls" :key="j" class="die-face" :class="{ drop: !p.kept.includes(j), 'has-die': dieIcon(facesOf(p), d.type) }" :style="bg(dieIcon(facesOf(p), d.type))" :title="'d' + facesOf(p)">{{ v }}</span></template>
                    <span v-else class="flat">{{ p.label }}</span>
                  </template>
              </div>
            </div>
          </div>
        </div>
        <div class="dice-quick">
          <button v-for="f in quick" :key="f" :class="{ 'has-die': dieIcon(f) }" :style="bg(dieIcon(f))" :title="'Rolar 1d' + f" @click="rollExpr('1d' + f)"><span>d{{ f }}</span></button>
        </div>
        <form class="dice-form" @submit.prevent="rollExpr(expr)">
          <input v-model="expr" type="text" placeholder="ex.: 2d6+3, 4d6kh3" aria-label="Expressão de dados" :style="err ? 'border-color: var(--red)' : ''" />
          <button class="btn" type="submit">Rolar</button>
        </form>
        <p class="w-note" style="margin:-4px 0 10px">Vantagem e Desvantagem valem para rolagens de 1d20. Clique em qualquer dado do livro para rolar.</p>
        <div v-if="store.dice.history.length > 1" class="history-box">
          <div class="w-row" style="justify-content:space-between">
            <button class="history-toggle" :aria-expanded="showHistory" @click="showHistory = !showHistory">
              <ChevronDown :size="15" :class="{ open: showHistory }" /> HISTÓRICO ({{ store.dice.history.length - 1 }})
            </button>
            <button v-if="showHistory" class="btn sm ghost" @click="store.dice.history.splice(1)"><Trash2 :size="14" /> Limpar</button>
          </div>
          <ul v-if="showHistory" class="history">
            <li v-for="h in store.dice.history.slice(1)" :key="h.at"><span>{{ h.label ? h.label + ' · ' : '' }}{{ h.expr }}{{ h.adv ? (h.adv > 0 ? ' (V)' : ' (D)') : '' }}<small v-if="damageTotal(h)"> · dano {{ damageTotal(h) }}</small></span><b>{{ h.total }}</b></li>
          </ul>
        </div>
      </div>
    </section>

</template>
