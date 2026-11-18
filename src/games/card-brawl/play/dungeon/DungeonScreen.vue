<script setup lang="ts">
// Modo Masmorra (#/jogos/card-brawl/jogar/masmorra): o mapa da campanha (as Masmorras em ordem,
// concluídas, liberadas e trancadas), a incursão em andamento, a escolha do baralho (fica o mesmo até
// o fim, decisão D5) e o texto de entrada. O mapa da Masmorra não é salvo: sai da seed com os dados em
// uso (DUNGEON). Uma sala com inimigos abre a batalha; no fim, a incursão segue com o PV que sobrou.
import { computed, ref, shallowRef } from 'vue'
import { Castle, Lock, Check, Swords, Layers, Coins, Gift, Footprints } from 'lucide-vue-next'
import { CONFIG } from '../../engine/config'
import { ELEMENT_LABELS, COLLECTION_LABELS } from '../../engine/enums'
import { STARTER_DECK_NAME } from '../../engine/economy/progress'
import { collectionsOf } from '../../engine/cards'
import { Rng } from '../../engine/rng'
import { DUNGEON } from '../../dungeon/data'
import { generateDungeon } from '../../dungeon/generator'
import { flee, loadRun, newRun, saveRun, type RunEvent, type RunState } from '../../dungeon/run'
import { campaign, loadDone, markDone, prizeFor } from '../../dungeon/campaign'
import { CARDS } from '../setup'
import { MatchController } from '../controller'
import { screenWipe } from '../screens'
import { settings, useProgress } from '../store'
import { playerAvatar } from '../avatar'
import VersusScreen from '../VersusScreen.vue'
import MatchView from '../MatchView.vue'
import ScreenHead from '../ScreenHead.vue'
import GameIcon from '../../GameIcon.vue'
import GameCard from '../GameCard.vue'
import ExplorationView from './ExplorationView.vue'
import { afterBattle, battleSetup } from './battle'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const store = (() => { try { return window.localStorage } catch { return null } })()

// incursão salva (só a que ainda está em andamento e cuja Masmorra ainda existe)
const saved = store ? loadRun(store) : null
const run = shallowRef<RunState | null>(saved && saved.status === 'active' && DUNGEON.dungeons[saved.dungeon] ? saved : null)
/** Na tela de exploração (false = no mapa da campanha, com a incursão esperando). */
const exploring = ref(false)
const ended = ref<RunState | null>(null)
/** O prêmio do chefe, mostrado no fim da incursão. */
const prize = ref<{ coins: number; card: string | null } | null>(null)
/** Texto de entrada da Masmorra, mostrado ao entrar. */
const intro = ref<{ name: string; text: string } | null>(null)
const map = computed(() => {
  const r = run.value
  const d = r ? DUNGEON.dungeons[r.dungeon] : null
  return r && d ? generateDungeon(d, DUNGEON, r.seed) : null
})

// --- campanha ---
const done = ref(loadDone(store))
const level = computed(() => { void progress.revision; return progress.accountLevel() })
const steps = computed(() => campaign(DUNGEON, done.value, level.value))
const pick = ref<string>(steps.value.find(s => s.state === 'available')?.dungeon.id ?? steps.value.find(s => s.state === 'done')?.dungeon.id ?? '')
const picked = computed(() => steps.value.find(s => s.dungeon.id === pick.value) ?? null)
const deckNames = computed(() => { void progress.revision; return progress.deckNames().filter(n => !progress.validateOwned(progress.getDeck(n)).length) })
const deck = ref(settings.lastDeck && deckNames.value.includes(settings.lastDeck) ? settings.lastDeck : deckNames.value.includes(STARTER_DECK_NAME) ? STARTER_DECK_NAME : deckNames.value[0] ?? '')
const rewardCard = (id: string) => {
  const d = DUNGEON.dungeons[id]
  if (!d) return ''
  if (d.reward.card) return CARDS.get(d.reward.card)?.display_name ?? d.reward.card
  if (d.reward.collection !== null) return `uma carta de ${COLLECTION_LABELS[d.reward.collection] ?? 'uma coleção'}`
  return ''
}

function enter(): void {
  const s = picked.value
  if (!s || s.state === 'locked' || !deck.value) return
  if (run.value && !confirm('Há uma incursão em andamento. Começar outra a encerra como fuga. Continuar?')) return
  if (run.value) finish(flee(run.value), false)
  const d = s.dungeon
  const seed = (Math.floor(Math.random() * 0x7fffffff) >>> 0) || 1
  const m = generateDungeon(d, DUNGEON, seed)
  if (!m.rooms.length) { alert('Esta Masmorra não tem salas para sortear.'); return }
  settings.lastDeck = deck.value
  ended.value = null
  prize.value = null
  run.value = newRun(m, deck.value, CONFIG.starting_hp)
  if (store) saveRun(run.value, store)
  intro.value = d.intro ? { name: d.name, text: d.intro } : null
  void screenWipe(() => { exploring.value = true })
}
function resume(): void { if (run.value) void screenWipe(() => { exploring.value = true }) }
/** Volta da exploração para o mapa da campanha (a incursão fica salva). */
function toMap(): void { void screenWipe(() => { exploring.value = false }) }

// --- exploração ---
function update(next: RunState, events: RunEvent[]): void {
  for (const e of events) if (e.kind === 'pickup' && e.coins) { progress.earn(e.coins); progress.save() }
  run.value = next
  if (store) saveRun(next, store)
}
function doFlee(): void {
  if (!run.value) return
  const r = flee(run.value)
  if (exploring.value) void screenWipe(() => finish(r)); else finish(r)
}
/** A incursão acabou (fuga, derrota ou vitória): sai do salvamento e mostra o resultado. */
function finish(r: RunState, show = true): void {
  if (show) ended.value = r
  run.value = null
  exploring.value = false
  if (store) saveRun(null, store)
}

// --- batalha ---
const ctl = shallowRef<MatchController | null>(null)
const versus = ref(false)
const battleRoom = ref(-1)
const key = ref(0)
function battle(room: number): void {
  const r = run.value, m = map.value
  const d = r ? DUNGEON.dungeons[r.dungeon] : null
  if (!r || !m || !d) return
  const deckIds = progress.getDeck(r.deck)
  const setup = battleSetup(r, m, DUNGEON, d, room, { deck: deckIds.length ? deckIds : progress.getDeck(STARTER_DECK_NAME), deckName: r.deck, name: progress.displayName, skill: progress.loadout(), avatar: playerAvatar(progress) })
  if (!setup) return
  const next = new MatchController(setup, true)
  battleRoom.value = room
  void screenWipe(() => {
    ctl.value?.dispose()
    ctl.value = next
    if (import.meta.env.DEV) (window as any).__cb = next
    versus.value = true
    key.value++
  })
}
let leaving = false
function versusDone(): void {
  if (leaving) return
  leaving = true
  void screenWipe(() => { versus.value = false; leaving = false }).then(() => ctl.value?.release())
}
/** Sai do tabuleiro: com a partida acabada, aplica o resultado; no meio, a batalha recomeça depois. */
function leaveBattle(): void {
  const c = ctl.value, r = run.value, m = map.value
  if (!c) return
  const over = c.state.isOver() && c.rewards
  if (!over && !confirm('Sair da batalha? Ela recomeça do zero quando você voltar à sala.')) return
  void screenWipe(() => {
    if (over && r && m) {
      const out = afterBattle(r, m, battleRoom.value, c.state.getPlayer(c.human).hp, c.rewards!)
      if (out.run.status === 'won') { prize.value = grantPrize(out.run); finish(out.run) }
      else if (out.run.status === 'lost') finish(out.run)
      else { run.value = out.run; if (store) saveRun(out.run, store) }
    }
    c.dispose()
    ctl.value = null
    versus.value = false
  })
}
/** O prêmio do chefe: as moedas sempre; a carta (fixa ou sorteada da coleção) só na primeira conclusão. */
function grantPrize(r: RunState): { coins: number; card: string | null } {
  const d = DUNGEON.dungeons[r.dungeon]
  if (!d) return { coins: 0, card: null }
  const rule = prizeFor(d, done.value[d.id] ?? 0)
  let card: string | null = null
  if (rule.card) {
    card = d.reward.card && CARDS.get(d.reward.card) ? d.reward.card : null
    if (!card && d.reward.collection !== null) {
      const pool = CARDS.all().filter(c => collectionsOf(c).has(d.reward.collection!))
      if (pool.length) card = pool[new Rng(r.seed ^ 0x51ed27).randiRange(0, pool.length - 1)].id
    }
  }
  progress.earn(rule.coins)
  if (card) progress.addCard(card)
  progress.save()
  done.value = markDone(store, d.id)
  return { coins: rule.coins, card }
}
</script>

<template>
  <template v-if="ctl">
    <VersusScreen v-if="versus" :key="'vs' + key" :ctl="ctl" @done="versusDone" />
    <MatchView v-else :key="key" :ctl="ctl" @restart="leaveBattle" @choose="leaveBattle" @exit="leaveBattle" />
  </template>
  <div v-else-if="exploring && run && map" class="dgs-run">
    <ExplorationView :run="run" :map="map" :data="DUNGEON" :dungeon="DUNGEON.dungeons[run.dungeon]" :avatar="playerAvatar(progress)"
      @update="update" @flee="doFlee" @leave="toMap" @battle="battle" />
    <Transition name="dgs-pop" appear>
      <div v-if="intro" class="dgs-intro-pop" @click.self="intro = null">
        <article>
          <Castle :size="40" />
          <h2>{{ intro.name }}</h2>
          <p>{{ intro.text }}</p>
          <button class="cb-btn primary" @click="intro = null">Entrar</button>
        </article>
      </div>
    </Transition>
  </div>
  <div v-else class="ms dgs">
    <ScreenHead title="Masmorra" kicker="Campanha" @back="emit('back')" />

    <section v-if="ended" class="dgs-end" :class="ended.status">
      <b>{{ ended.status === 'won' ? 'Masmorra concluída!' : ended.status === 'lost' ? 'Derrota' : 'Você fugiu' }}</b>
      <span v-if="ended.status === 'won'">Você venceu o chefe de {{ DUNGEON.dungeons[ended.dungeon]?.name ?? 'a Masmorra' }}<template v-if="prize">: +{{ prize.coins }} moedas<template v-if="prize.card"> e a carta {{ CARDS.get(prize.card)?.display_name ?? prize.card }}</template></template>.</span>
      <span v-else-if="ended.status === 'lost'">Seu PV chegou a 0 em {{ DUNGEON.dungeons[ended.dungeon]?.name ?? 'uma Masmorra' }}. As chaves e os bônus ficaram para trás.</span>
      <span v-else>Você saiu de {{ DUNGEON.dungeons[ended.dungeon]?.name ?? 'uma Masmorra' }}. As chaves e os bônus ficaram para trás.</span>
      <small>Moedas pegas na incursão: {{ ended.coins }}</small>
      <div v-if="ended.status === 'won' && prize?.card" class="dgs-prize"><GameCard :id="prize.card" :playable="true" /></div>
    </section>

    <section v-if="run" class="dgs-current">
      <Footprints :size="22" />
      <span><b>Incursão em andamento</b><small>{{ DUNGEON.dungeons[run.dungeon]?.name }} · {{ run.hp }}/{{ run.maxHp }} PV · baralho {{ run.deck }}</small></span>
      <button class="cb-btn" @click="doFlee">Fugir</button>
      <button class="cb-btn primary" @click="resume">Continuar</button>
    </section>

    <div class="dgs-cols">
      <ol class="dgs-path">
        <li v-for="(s, i) in steps" :key="s.dungeon.id" :class="s.state" :style="{ '--i': i }">
          <button class="dgs-node" :class="{ on: pick === s.dungeon.id }" :disabled="s.state === 'locked'" @click="pick = s.dungeon.id">
            <span class="dgs-num">
              <Check v-if="s.state === 'done'" :size="18" /><Lock v-else-if="s.state === 'locked'" :size="16" /><template v-else>{{ i + 1 }}</template>
            </span>
            <span class="dgs-body">
              <b>{{ s.dungeon.name }}</b>
              <small><GameIcon :name="ELEMENT_LABELS[s.dungeon.element]" :size="13" /> {{ ELEMENT_LABELS[s.dungeon.element] }} · {{ s.dungeon.rooms_min }} a {{ s.dungeon.rooms_max }} salas<template v-if="s.times"> · concluída {{ s.times }}×</template></small>
              <em v-if="s.lock">Exige: {{ s.lock }}</em>
            </span>
          </button>
        </li>
      </ol>
      <p v-if="!steps.length" class="ms-note">Nenhuma Masmorra ainda. Crie uma no Mestre.</p>

      <Transition name="dgs-swap" mode="out-in">
      <aside v-if="picked" :key="picked.dungeon.id" class="dgs-detail">
        <h2>{{ picked.dungeon.name }}</h2>
        <p v-if="picked.dungeon.intro" class="dgs-text">{{ picked.dungeon.intro }}</p>
        <ul class="dgs-facts">
          <li><Castle :size="15" /> {{ picked.dungeon.rooms_min }} a {{ picked.dungeon.rooms_max }} salas</li>
          <li v-if="picked.dungeon.boss.opponent"><Swords :size="15" /> Termina num chefe</li>
          <li><Coins :size="15" /> {{ picked.dungeon.reward.coins }} moedas a cada conclusão</li>
          <li v-if="rewardCard(picked.dungeon.id)"><Gift :size="15" /> {{ rewardCard(picked.dungeon.id) }}<template v-if="picked.times"> (já recebida)</template><template v-else> na primeira conclusão</template></li>
        </ul>
        <p class="ms-note">O baralho fica o mesmo até o fim da incursão, e o PV não volta entre as batalhas.</p>
        <label class="dgs-deck"><Layers :size="16" /> Baralho
          <select v-model="deck"><option v-for="n in deckNames" :key="n" :value="n">{{ n }}</option></select>
        </label>
        <button class="cb-btn primary dgs-enter" :disabled="picked.state === 'locked' || !deck" @click="enter">
          {{ picked.state === 'done' ? 'Entrar de novo' : 'Entrar' }}
        </button>
      </aside>
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.dgs-run { position: relative; height: 100%; }
.dgs { animation: dgs-in .4s ease-out; }
@keyframes dgs-in { from { opacity: 0; } to { opacity: 1; } }
.dgs-path li { animation: dgs-step .45s cubic-bezier(.2, .9, .3, 1.1) both; animation-delay: calc(var(--i) * 70ms); }
@keyframes dgs-step { from { opacity: 0; translate: -16px 0; } to { opacity: 1; translate: 0 0; } }
.dgs-node .dgs-body, .dgs-num { transition: border-color .2s, background .2s, scale .2s, translate .2s; }
.dgs-node:hover:not(:disabled) .dgs-body { translate: 4px 0; }
.dgs-node.on .dgs-num { scale: 1.12; }
.available .dgs-num { animation: dgs-pulse 1.8s ease-in-out infinite; }
@keyframes dgs-pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(242, 194, 48, .5); } 50% { box-shadow: 0 0 0 6px rgba(242, 194, 48, 0); } }
.dgs-end, .dgs-current { animation: dgs-drop .45s cubic-bezier(.2, .9, .3, 1.2) both; }
@keyframes dgs-drop { from { opacity: 0; translate: 0 -10px; } to { opacity: 1; translate: 0 0; } }
.dgs-prize { animation: dgs-card .6s .2s cubic-bezier(.2, .9, .3, 1.3) both; }
@keyframes dgs-card { from { opacity: 0; scale: .6; rotate: -8deg; } to { opacity: 1; scale: 1; rotate: 0deg; } }
.dgs-swap-enter-active, .dgs-swap-leave-active { transition: opacity .18s, translate .18s; }
.dgs-swap-enter-from { opacity: 0; translate: 10px 0; }
.dgs-swap-leave-to { opacity: 0; translate: -10px 0; }
.dgs-pop-enter-active, .dgs-pop-leave-active { transition: opacity .3s; }
.dgs-pop-enter-active article { transition: scale .35s cubic-bezier(.2, .9, .3, 1.3); }
.dgs-pop-enter-from, .dgs-pop-leave-to { opacity: 0; }
.dgs-pop-enter-from article { scale: .85; }
@media (prefers-reduced-motion: reduce) { .dgs-path li, .dgs-end, .dgs-current, .dgs-prize, .available .dgs-num { animation: none; } }
.dgs-intro-pop { position: absolute; inset: 0; z-index: 20; display: grid; place-items: center; background: rgba(0, 0, 0, .7); }
.dgs-intro-pop article { width: min(460px, calc(100% - 32px)); display: flex; flex-direction: column; align-items: center; gap: 12px; padding: 26px; text-align: center; background: var(--panel); border: 2px solid #000; box-shadow: 8px 8px 0 #000; color: var(--cb); }
.dgs-intro-pop h2 { margin: 0; font: 36px/1 var(--font-display); color: var(--ink); letter-spacing: 1px; }
.dgs-intro-pop p { margin: 0; font: 500 15px/1.6 var(--font-ui); color: var(--ink-2); white-space: pre-line; }
.dgs-end { display: flex; flex-direction: column; gap: 4px; padding: 12px 14px; background: var(--panel); border: 1px solid var(--line); border-left: 4px solid var(--line-2); border-radius: 4px; font: 500 14px var(--font-ui); color: var(--ink-2); }
.dgs-end b { font: 26px/1 var(--font-display); color: var(--ink); font-weight: 400; letter-spacing: .8px; }
.dgs-end.won { border-left-color: var(--cb); }
.dgs-end.won b { color: var(--cb); }
.dgs-end.lost { border-left-color: #ff5a4f; }
.dgs-end small { color: var(--ink-3); }
.dgs-prize { margin-top: 8px; }
.dgs-current { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; padding: 10px 14px; background: color-mix(in srgb, var(--cb) 10%, var(--panel)); border: 1px solid var(--cb); border-radius: 4px; color: var(--cb); }
.dgs-current span { flex: 1; display: flex; flex-direction: column; gap: 2px; min-width: 180px; }
.dgs-current b { font: 22px/1 var(--font-display); color: var(--ink); font-weight: 400; letter-spacing: .6px; }
.dgs-current small { font: 600 12px var(--font-ui); color: var(--ink-3); }
.dgs-cols { display: grid; grid-template-columns: minmax(0, 1fr) 340px; gap: 16px; align-items: start; }
.dgs-path { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 0; }
.dgs-path li { position: relative; padding-left: 22px; }
.dgs-path li::before { content: ''; position: absolute; left: 39px; top: 0; bottom: 0; width: 3px; background: var(--line-2); }
.dgs-path li:first-child::before { top: 50%; }
.dgs-path li:last-child::before { bottom: 50%; }
.dgs-path li:only-child::before { display: none; }
.dgs-path li.done::before { background: var(--cb); }
.dgs-node { position: relative; width: 100%; display: flex; align-items: center; gap: 14px; margin: 6px 0; padding: 12px 14px 12px 0; background: none; border: 0; color: var(--ink-2); cursor: pointer; font: inherit; text-align: left; }
.dgs-node:disabled { cursor: not-allowed; opacity: .55; }
.dgs-num { flex: none; width: 38px; height: 38px; display: grid; place-items: center; border-radius: 50%; background: var(--panel); border: 3px solid var(--line-2); font: 20px/1 var(--font-display); color: var(--ink); z-index: 1; }
.done .dgs-num { border-color: var(--cb); color: var(--cb); }
.available .dgs-num { border-color: #f2c230; color: #f2c230; }
.dgs-node .dgs-body { flex: 1; display: flex; flex-direction: column; gap: 4px; padding: 10px 12px; background: var(--panel); border: 1px solid var(--line); border-radius: 4px; }
.dgs-node.on .dgs-body, .dgs-node:hover:not(:disabled) .dgs-body { border-color: var(--cb); }
.dgs-body b { font: 24px/1 var(--font-display); color: var(--ink); letter-spacing: .8px; font-weight: 400; }
.dgs-body small { display: inline-flex; align-items: center; gap: 4px; font: 600 12px var(--font-ui); color: var(--ink-3); }
.dgs-body em { font: 600 12px var(--font-ui); color: #f2c230; font-style: normal; }
.dgs-detail { position: sticky; top: 0; display: flex; flex-direction: column; gap: 10px; padding: 16px; background: var(--panel); border: 1px solid var(--line); border-radius: 4px; }
.dgs-detail h2 { margin: 0; font: 30px/1 var(--font-display); color: var(--ink); letter-spacing: 1px; }
.dgs-text { margin: 0; font: 500 14px/1.55 var(--font-ui); color: var(--ink-2); white-space: pre-line; }
.dgs-facts { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; font: 600 13px var(--font-ui); color: var(--ink-2); }
.dgs-facts li { display: flex; align-items: center; gap: 8px; }
.dgs-deck { display: flex; align-items: center; gap: 8px; font: 600 14px var(--font-ui); color: var(--ink-2); }
.dgs-deck select { flex: 1; height: 34px; background: #0b0d11; color: var(--ink); border: 1px solid var(--line-2); border-radius: 3px; font: 500 14px var(--font-ui); }
.dgs-enter { justify-content: center; height: 40px; font-size: 16px; }
@media (max-width: 800px) { .dgs-cols { grid-template-columns: 1fr; } .dgs-detail { position: static; } }
</style>
