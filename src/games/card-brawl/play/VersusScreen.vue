<script setup lang="ts">
// Tela de versus, antes da partida: o perfil de cada invocador (nome, avatar, nível, baralho, o que
// tem nele, a habilidade de invocador e os elementos), uma linha de cada vez, e depois a Iniciativa
// de cada um no d20. Quem tirou mais começa. A partida já foi preparada no motor (e espera, `held`):
// as rolagens mostradas são as que decidiram quem começa.
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { CONFIG } from '../engine/config'
import { CARD_TYPE_LABELS, CREATURE_CLASS_LABELS, CardType, ELEMENT_LABELS, Element } from '../engine/enums'
import { cardType, isCreature } from '../engine/cards'
import { skillById } from '../engine/economy/levels'
import { COLLECTION_LABELS } from '../engine/enums'
import GameIcon from '../GameIcon.vue'
import SummonerAvatar from './SummonerAvatar.vue'
import { profileById } from './setup'
import { useProgress } from './store'
import { opponentLore } from './lore'
import type { MatchController } from './controller'

const props = defineProps<{ ctl: MatchController }>()
const emit = defineEmits<{ (e: 'done'): void }>()

/** O que cada lado mostra, na ordem das linhas. */
const sides = computed(() => [0, 1].map(seat => {
  const setup = props.ctl.setup
  const deck = setup.decks[seat].map(id => props.ctl.card(id)).filter(c => !!c)
  const count = (pred: (c: any) => boolean) => deck.filter(pred).length
  // classes das criaturas, depois os outros tipos (só o que o baralho tem)
  const classes = Object.entries(CREATURE_CLASS_LABELS).map(([k, label]) => ({ icon: label, n: count(c => isCreature(c) && c.creature_class === Number(k)) }))
  const types = [CardType.ABILITY, CardType.SPELL, CardType.EQUIPMENT, CardType.SCENARIO].map(t => ({ icon: CARD_TYPE_LABELS[t], n: count(c => cardType(c) === t) }))
  const elements = Object.entries(ELEMENT_LABELS).filter(([k]) => Number(k) !== Element.NONE)
    .map(([k, label]) => ({ icon: label, n: count(c => (c as any).element === Number(k)) })).filter(x => x.n > 0)
  const human = seat === props.ctl.human
  // nível: o da conta (jogador); do oponente, a média dos níveis das cartas do baralho dele
  const level = human ? useProgress().accountLevel() : Math.max(1, Math.round(deck.reduce((n, c) => n + (c!.lvl ?? 1), 0) / Math.max(1, deck.length)))
  const profile = human ? null : profileById(setup.profileId)
  const deckName = human ? setup.deckName : (profile?.collections.map(c => COLLECTION_LABELS[c]).filter(Boolean).join(' · ') || 'Baralho variado')
  const lore = human ? null : opponentLore(setup.profileId)
  const skill = setup.skills[seat] ? skillById(setup.skills[seat]!.id) : null
  return {
    seat, human, name: setup.names[seat], avatar: setup.avatars?.[seat] ?? null, level, deckName, cards: deck.length,
    counts: [...classes, ...types].filter(x => x.n > 0), skill: skill?.skill_name ?? null, elements,
    origin: lore?.origin ?? null, line: lore?.line ?? null,
    roll: props.ctl.state.getPlayer(seat).initiativeRoll,
  }
}))
const first = props.ctl.state.activePlayer
/** O avatar acompanha a altura da janela (a tela inteira cabe sem rolar). */
const avatarSize = Math.round(Math.max(56, Math.min(136, window.innerHeight * 0.2)))

// --- linha do tempo: perfil (linha a linha), pausa, d20, pausa, partida ---
const ROWS = 8
const phase = ref<'profile' | 'roll' | 'result'>('profile')
const shown = ref<[number, number]>([0, 0])
const timers: ReturnType<typeof setTimeout>[] = []
let spin: ReturnType<typeof setInterval> | null = null
const at = (ms: number, fn: () => void) => timers.push(setTimeout(fn, ms))
onMounted(() => {
  const profileEnd = ROWS * CONFIG.ui_versus_step + 400
  at(profileEnd + CONFIG.ui_versus_hold, () => {
    phase.value = 'roll'
    spin = setInterval(() => { shown.value = [1 + Math.floor(Math.random() * 20), 1 + Math.floor(Math.random() * 20)] }, 70)
  })
  const rolled = profileEnd + CONFIG.ui_versus_hold + CONFIG.ui_versus_roll
  at(rolled, () => {
    if (spin) clearInterval(spin)
    spin = null
    shown.value = [sides.value[0].roll, sides.value[1].roll]
    phase.value = 'result'
  })
  at(rolled + CONFIG.ui_versus_after, () => emit('done'))
})
onBeforeUnmount(() => { for (const t of timers) clearTimeout(t); if (spin) clearInterval(spin) })
function skip(): void { for (const t of timers) clearTimeout(t); if (spin) clearInterval(spin); emit('done') }
</script>

<template>
  <div class="vs" :style="{ '--step': CONFIG.ui_versus_step + 'ms' }" @click="skip">
    <section v-for="s in sides" :key="s.seat" :style="{ gridColumn: s.seat === ctl.human ? 1 : 3 }" class="vs-side" :class="{ mine: s.human, first: phase === 'result' && first === s.seat }">
      <h2 class="vs-row vs-name" style="--i: 0">{{ s.name }}</h2>
      <div class="vs-row vs-avatar" style="--i: 1"><SummonerAvatar :card-id="s.avatar" :fx="null" :size="avatarSize" /></div>
      <div class="vs-row vs-level" style="--i: 2">Nível <b>{{ s.level }}</b><span v-if="s.origin" class="vs-origin"> · {{ s.origin }}</span></div>
      <div class="vs-row vs-deck" style="--i: 3">{{ s.deckName }} · {{ s.cards }} cartas</div>
      <div class="vs-row vs-icons" style="--i: 4">
        <span v-for="x in s.counts" :key="x.icon" :title="x.icon"><GameIcon :name="x.icon" :size="18" />{{ x.n }}</span>
      </div>
      <div class="vs-row vs-skill" style="--i: 5">
        <GameIcon name="Habilidade" :size="18" /><span>{{ s.skill ?? 'Sem habilidade de invocador' }}</span>
      </div>
      <div class="vs-row vs-icons" style="--i: 6">
        <span v-for="x in s.elements" :key="x.icon" :title="x.icon"><GameIcon :name="x.icon" :size="18" />{{ x.n }}</span>
      </div>
      <p class="vs-row vs-line" style="--i: 7" :class="{ empty: !s.line }">{{ s.line ? '“' + s.line + '”' : '·' }}</p>
      <div class="vs-die" :class="{ on: phase !== 'profile', rolling: phase === 'roll' }">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          <polygon points="50,4 92,28 92,72 50,96 8,72 8,28" />
          <polyline points="50,4 22,62 78,62 50,4" /><polyline points="8,28 22,62 8,72" /><polyline points="92,28 78,62 92,72" /><polyline points="22,62 50,96 78,62" />
        </svg>
        <b>{{ phase === 'profile' ? '' : shown[s.seat] }}</b>
      </div>
      <span class="vs-start" :class="{ on: phase === 'result' && first === s.seat }">Começa!</span>
    </section>
    <div class="vs-mid"><span>VS</span><small>Iniciativa: d20</small></div>
    <small class="vs-skip">Clique para pular</small>
  </div>
</template>

<style scoped>
.vs { position: fixed; inset: 0; z-index: 50; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); grid-template-rows: 1fr; align-items: center; gap: clamp(8px, 3vw, 32px); padding: clamp(10px, 4vh, 32px) clamp(10px, 3vw, 32px); background: radial-gradient(circle at 50% 40%, #1b1f2b, #08090c 70%); color: var(--ink, #e8e8ee); font-family: var(--font-ui); cursor: pointer; overflow: hidden; }
.vs-side { grid-row: 1; display: flex; flex-direction: column; align-items: center; gap: clamp(4px, 1.6vh, 12px); text-align: center; min-width: 0; }
.vs-row { opacity: 0; animation: vs-in .4s ease-out forwards; animation-delay: calc(var(--i) * var(--step)); max-width: 100%; }
@keyframes vs-in { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; } }
.vs-name { margin: 0; font: clamp(18px, 5.5vh, 40px)/1 var(--font-display); letter-spacing: 1.5px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.vs-side.mine .vs-name { color: var(--cb, #8be04e); }
.vs-side:not(.mine) .vs-name { color: var(--foe, #ff5a4f); }
.vs-avatar { display: flex; justify-content: center; padding: 6px; border-radius: 6px; background: rgba(255, 255, 255, .04); }
.vs-level { font: 600 clamp(12px, 2.4vh, 18px) var(--font-ui); color: var(--ink-2, #b9bccb); }
.vs-level b { font: clamp(16px, 4vh, 28px) var(--font-display); color: var(--ink, #fff); margin-left: 4px; }
.vs-deck { font-size: clamp(10px, 1.8vh, 13px); color: var(--ink-3, #868a9a); }
.vs-icons { display: flex; flex-wrap: wrap; justify-content: center; gap: 4px 12px; font: 700 clamp(12px, 2.2vh, 16px) var(--font-ui); }
.vs-icons span, .vs-skill { display: inline-flex; align-items: center; gap: 5px; }
.vs-origin { font: 500 clamp(11px, 2vh, 15px) var(--font-ui); color: var(--ink-3, #868a9a); }
.vs-line { margin: 0; max-width: min(340px, 100%); font: italic 500 clamp(11px, 2vh, 15px)/1.35 var(--font-ui); color: var(--ink, #e8e8ee); }
.vs-line.empty { visibility: hidden; }
.vs-skill { font: 600 clamp(11px, 2vh, 15px) var(--font-ui); color: var(--ink-2, #b9bccb); }
.vs-die { position: relative; width: clamp(48px, 13vh, 96px); height: clamp(48px, 13vh, 96px); margin-top: clamp(2px, 1.4vh, 10px); opacity: 0; transform: scale(.6); transition: opacity .25s, transform .25s; }
.vs-die.on { opacity: 1; transform: none; }
.vs-die.rolling svg { animation: vs-spin .35s linear infinite; }
@keyframes vs-spin { to { transform: rotate(360deg); } }
.vs-die svg { width: 100%; height: 100%; fill: #20242f; stroke: #c8ccd8; stroke-width: 2.5; stroke-linejoin: round; }
.vs-die b { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; padding-top: 14%; font: clamp(18px, 4.6vh, 34px) var(--font-display); text-shadow: 0 2px 0 #000; }
.vs-side.first .vs-die svg { stroke: var(--cb, #8be04e); filter: drop-shadow(0 0 10px rgba(139, 224, 78, .6)); }
.vs-start { font: clamp(14px, 3vh, 22px) var(--font-display); letter-spacing: 1px; color: var(--cb, #8be04e); opacity: 0; transition: opacity .3s; }
.vs-start.on { opacity: 1; }
.vs-mid { grid-column: 2; grid-row: 1; display: flex; flex-direction: column; align-items: center; gap: 6px; }
.vs-mid span { font: clamp(32px, 10vh, 72px)/1 var(--font-display); letter-spacing: 3px; color: #fff; text-shadow: 0 4px 0 #000; }
.vs-mid small { font-size: 11px; color: var(--ink-3, #868a9a); text-transform: uppercase; letter-spacing: 1px; text-align: center; }
.vs-skip { position: absolute; bottom: 8px; left: 50%; transform: translateX(-50%); font-size: 11px; color: var(--ink-3, #868a9a); }
</style>
