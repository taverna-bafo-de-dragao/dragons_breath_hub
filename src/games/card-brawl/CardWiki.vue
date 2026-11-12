<script setup>
// Wiki do Card Brawl Tactics.
// Rotas: #/jogos/card-brawl/wiki            visão geral
//        #/jogos/card-brawl/wiki/<seção>    lista (pasta de criaturas, tipo de carta, "todas", "mecanicas")
//        #/jogos/card-brawl/wiki/carta/<id> página da carta
import { computed, reactive, watch } from 'vue'
import { useRoute } from 'vue-router'
import { Search, Gamepad2, BookOpen, Layers, X, LayoutGrid } from 'lucide-vue-next'
import { wiki, loadWiki, img, CREATURE_GROUPS, OTHER_KINDS, slug, sectionCards, sectionInfo, haystack } from './data.js'
import CardTile from './CardTile.vue'
import CardDetail from './CardDetail.vue'
import Mechanics from './Mechanics.vue'
import SpriteAnim from './SpriteAnim.vue'
import './wiki.css'

const props = defineProps({ game: Object })
const route = useRoute()
loadWiki()

const base = computed(() => `/jogos/${props.game.id}/wiki`)
const sec = computed(() => route.params.sec || '')
const card = computed(() => (sec.value === 'carta' ? wiki.byId[route.params.id] : null))
const info = computed(() => sectionInfo(sec.value))

const groups = computed(() => CREATURE_GROUPS.map(g => {
  const cards = wiki.cards.filter(c => c.group === g.id)
  return { ...g, sec: slug(g.id), cards, face: cards.find(c => c.sprite) || cards[0] }
}))
const kinds = computed(() => OTHER_KINDS.map(k => {
  const cards = wiki.cards.filter(c => c.kind === k.kind)
  return { ...k, sec: k.id, cards, face: cards.find(c => c.rarityRank >= 3) || cards[0] }
}))

// filtros da lista
const f = reactive({ q: '', element: '', rarity: '', cls: '', lvl: '', sort: 'lvl' })
watch(sec, () => Object.assign(f, { q: '', element: '', rarity: '', cls: '', lvl: '' }))
const pool = computed(() => sectionCards(sec.value))
const opts = computed(() => {
  const u = k => [...new Set(pool.value.map(c => c[k]).filter(v => v !== undefined && v !== ''))]
  return {
    element: u('element').sort(), cls: u('creatureClass').sort(),
    rarity: [...new Set(pool.value.slice().sort((a, b) => a.rarityRank - b.rarityRank).map(c => c.rarity))],
    lvl: u('lvl').sort((a, b) => a - b)
  }
})
const list = computed(() => {
  const q = f.q.trim().toLowerCase()
  let l = pool.value.filter(c =>
    (!q || haystack(c).includes(q)) && (!f.element || c.element === f.element) && (!f.rarity || c.rarity === f.rarity) &&
    (!f.cls || c.creatureClass === f.cls) && (f.lvl === '' || c.lvl === +f.lvl))
  if (f.sort === 'name') l = l.slice().sort((a, b) => a.name.localeCompare(b.name, 'pt'))
  if (f.sort === 'rarity') l = l.slice().sort((a, b) => b.rarityRank - a.rarityRank || a.lvl - b.lvl)
  if (f.sort === 'atk') l = l.slice().sort((a, b) => (b.atk ?? -1) - (a.atk ?? -1))
  return l
})
const filtered = computed(() => f.q || f.element || f.rarity || f.cls || f.lvl !== '')

// busca global na visão geral
const gq = reactive({ q: '' })
const gResults = computed(() => {
  const q = gq.q.trim().toLowerCase()
  return q.length < 2 ? [] : wiki.cards.filter(c => haystack(c).includes(q)).slice(0, 60)
})
const totals = computed(() => ({ cards: wiki.cards.length, creatures: wiki.cards.filter(c => c.atk !== undefined).length }))

watch([card, info, () => props.game], () => {
  document.title = (card.value?.name || info.value?.name) ? (card.value?.name || info.value?.name) + ' · ' + props.game.name : props.game.name + ' · Wiki'
}, { immediate: true })
</script>

<template>
  <div class="cbw">
    <aside class="cbw-side">
      <!-- a Wiki não tem a barra do topo: a volta ao Hub fica aqui -->
      <RouterLink to="/" class="cbw-side-hub"><LayoutGrid :size="15" /> Hub</RouterLink>
      <RouterLink :to="base" class="cbw-side-title"><BookOpen :size="18" /> {{ game.name }}</RouterLink>
      <a :href="game.src" target="_blank" rel="noopener" class="cbw-play"><Gamepad2 :size="16" /> Jogar</a>
      <div class="cbw-side-h">Criaturas</div>
      <RouterLink v-for="g in groups" :key="g.id" :to="base + '/' + g.sec" class="cbw-side-link"
        :class="{ on: sec === g.sec || (card && card.group === g.id) }">{{ g.name }}<small>{{ g.cards.length }}</small></RouterLink>
      <div class="cbw-side-h">Outras cartas</div>
      <RouterLink v-for="k in kinds" :key="k.id" :to="base + '/' + k.sec" class="cbw-side-link"
        :class="{ on: sec === k.sec || (card && !card.group && card.kind === k.kind) }">{{ k.name }}<small>{{ k.cards.length }}</small></RouterLink>
      <div class="cbw-side-h">Referência</div>
      <RouterLink :to="base + '/todas'" class="cbw-side-link" :class="{ on: sec === 'todas' }"><span><Layers :size="14" /> Todas as cartas</span><small>{{ wiki.cards.length }}</small></RouterLink>
      <RouterLink :to="base + '/mecanicas'" class="cbw-side-link" :class="{ on: sec === 'mecanicas' }">Mecânicas</RouterLink>
    </aside>

    <main class="cbw-main">
      <p v-if="wiki.error" class="cbw-empty">Não foi possível carregar as cartas ({{ wiki.error }}).</p>
      <p v-else-if="!wiki.loaded" class="cbw-empty">Carregando cartas…</p>

      <!-- página da carta -->
      <template v-else-if="sec === 'carta'">
        <CardDetail v-if="card" :card="card" :base="base" :key="card.id" />
        <p v-else class="cbw-empty">Carta não encontrada.</p>
      </template>

      <!-- mecânicas -->
      <template v-else-if="sec === 'mecanicas'">
        <header class="cbw-head"><span class="cbw-kicker">Referência</span><h1>Mecânicas</h1>
          <p>Regras, efeitos de classe, ativadores, alvos, condições e elementos, com os mesmos nomes e textos do jogo.</p></header>
        <Mechanics />
      </template>

      <!-- lista de uma seção -->
      <template v-else-if="info">
        <header class="cbw-head"><span class="cbw-kicker">{{ info.kicker }}</span><h1>{{ info.name }}</h1><p>{{ info.blurb }}</p></header>
        <div class="cbw-filters">
          <label class="cbw-search"><Search :size="16" /><input v-model="f.q" placeholder="Buscar por nome, efeito, classe…" /></label>
          <select v-model="f.element" v-if="opts.element.length > 1"><option value="">Elemento</option><option v-for="o in opts.element" :key="o">{{ o }}</option></select>
          <select v-model="f.cls" v-if="opts.cls.length > 1"><option value="">Classe</option><option v-for="o in opts.cls" :key="o">{{ o }}</option></select>
          <select v-model="f.rarity" v-if="opts.rarity.length > 1"><option value="">Raridade</option><option v-for="o in opts.rarity" :key="o">{{ o }}</option></select>
          <select v-model="f.lvl" v-if="opts.lvl.length > 1"><option value="">Nível</option><option v-for="o in opts.lvl" :key="o" :value="o">Nível {{ o }}</option></select>
          <select v-model="f.sort"><option value="lvl">Ordem: nível</option><option value="name">Ordem: nome</option><option value="rarity">Ordem: raridade</option><option v-if="opts.cls.length" value="atk">Ordem: ATK</option></select>
          <button v-if="filtered" class="cbw-btn" @click="Object.assign(f, { q: '', element: '', rarity: '', cls: '', lvl: '' })"><X :size="14" /> Limpar</button>
          <span class="cbw-count">{{ list.length }} de {{ pool.length }}</span>
        </div>
        <div class="cbw-grid">
          <CardTile v-for="c in list" :key="c.id" :card="c" :to="base + '/carta/' + c.id" />
        </div>
        <p v-if="!list.length" class="cbw-empty">Nenhuma carta com esses filtros.</p>
      </template>

      <!-- visão geral -->
      <template v-else>
        <header class="cbw-head cbw-head-home">
          <span class="cbw-kicker">Wiki</span>
          <h1>{{ game.name }}</h1>
          <p>{{ totals.cards }} cartas, {{ totals.creatures }} delas criaturas, com atributos, efeitos e mecânicas tirados direto do jogo.</p>
          <label class="cbw-search cbw-search-big"><Search :size="18" /><input v-model="gq.q" placeholder="Buscar em todas as cartas…" /></label>
        </header>

        <template v-if="gq.q.trim().length >= 2">
          <p class="cbw-count">{{ gResults.length >= 60 ? 'Primeiros 60 resultados' : gResults.length + ' resultado(s)' }}</p>
          <div class="cbw-grid"><CardTile v-for="c in gResults" :key="c.id" :card="c" :to="base + '/carta/' + c.id" /></div>
        </template>
        <template v-else>
          <h2 class="cbw-h2">Criaturas</h2>
          <div class="cbw-groups">
            <RouterLink v-for="g in groups" :key="g.id" :to="base + '/' + g.sec" class="cbw-group">
              <div class="cbw-group-art">
                <SpriteAnim v-if="g.face?.sprite" :sprite="g.face.sprite" :scale="5" />
                <img v-else-if="g.face?.art" :src="img(g.face.art)" alt="" />
              </div>
              <b>{{ g.name }}</b><span>{{ g.blurb }}</span><small>{{ g.cards.length }} criaturas</small>
            </RouterLink>
          </div>
          <h2 class="cbw-h2">Outras cartas</h2>
          <div class="cbw-groups">
            <RouterLink v-for="k in kinds" :key="k.id" :to="base + '/' + k.sec" class="cbw-group">
              <div class="cbw-group-art"><img v-if="k.face?.art" :src="img(k.face.art)" alt="" /></div>
              <b>{{ k.name }}</b><span>{{ k.blurb }}</span><small>{{ k.cards.length }} cartas</small>
            </RouterLink>
            <RouterLink :to="base + '/mecanicas'" class="cbw-group cbw-group-mech">
              <div class="cbw-group-art"><BookOpen :size="44" /></div>
              <b>Mecânicas</b><span>Efeitos de classe, ativadores, alvos, condições e elementos.</span><small>Referência</small>
            </RouterLink>
          </div>
        </template>
      </template>
    </main>
  </div>
</template>
