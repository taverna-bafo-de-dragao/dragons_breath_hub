<script setup lang="ts">
// Menu principal do jogo (main_menu.gd): os três mascotes, o resumo do jogador e as telas.
import { computed } from 'vue'
import { Swords, Layers, LibraryBig, Store, UserRound, Settings2, BookOpen, Info, LayoutGrid, Castle } from 'lucide-vue-next'
import { wiki } from '../data.js'
import SpriteAnim from '../SpriteAnim.vue'
import { CARDS } from './setup'
import { useProgress } from './store'
import { VERSION_LABEL } from '../version'

const emit = defineEmits<{ (e: 'go', screen: string): void; (e: 'wiki'): void; (e: 'hub'): void }>()
const progress = useProgress()

const MASCOTS = ['halfling_bard', 'goblin_occultist', 'lizardfolk_gladiator']
const mascots = computed(() => MASCOTS.map(id => (wiki.byId as Record<string, any>)[id]?.sprite).filter(Boolean))
const status = computed(() => {
  void progress.revision
  return { name: progress.displayName, level: progress.accountLevel(), distinct: progress.distinctCards(), total: CARDS.all().length, coins: progress.coins }
})
const ITEMS = [
  { screen: 'jogar', label: 'Jogar', hint: 'Escolha o baralho; o oponente é sorteado', icon: Swords, primary: true },
  { screen: 'masmorra', label: 'Masmorra', hint: 'Explore salas, pegue chaves e itens; o PV não volta', icon: Castle },
  { screen: 'baralhos', label: 'Baralhos', hint: 'Monte e salve baralhos de 20 cartas', icon: Layers },
  { screen: 'colecao', label: 'Coleção', hint: 'Suas cartas, e venda das repetidas', icon: LibraryBig },
  { screen: 'loja', label: 'Loja', hint: 'Pacotes de 5 cartas', icon: Store },
  { screen: 'perfil', label: 'Perfil', hint: 'Nome, nível e habilidade de invocador', icon: UserRound },
  { screen: 'opcoes', label: 'Opções', hint: 'Arte das cartas, som e ritmo', icon: Settings2 },
  { screen: 'creditos', label: 'Créditos', hint: 'Quem fez o que há no jogo', icon: Info },
]
</script>

<template>
  <div class="mm">
    <button class="cb-btn ghost mm-hub" title="Voltar ao Hub" @click="emit('hub')"><LayoutGrid :size="16" /> Hub</button>
    <div class="mm-hero">
      <div class="mm-mascots">
        <SpriteAnim v-for="(s, i) in mascots" :key="i" :sprite="s" :scale="6" :fps="5" />
      </div>
      <span class="op-kicker">Jogo de cartas tático</span>
      <h1 class="mm-title"><img class="mm-emblem" :src="'./games/card-brawl-web/emblem-pixel.png'" alt="" />Card Brawl Tactics</h1>
      <p class="mm-status">
        <b>{{ status.name }}</b> · nível {{ status.level }} · {{ status.distinct }} de {{ status.total }} cartas · {{ status.coins }} moedas
      </p>
    </div>
    <nav class="mm-grid">
      <button v-for="it in ITEMS" :key="it.screen" class="mm-item" :class="{ primary: it.primary }" @click="emit('go', it.screen)">
        <component :is="it.icon" :size="26" />
        <span><b>{{ it.label }}</b><small>{{ it.hint }}</small></span>
      </button>
      <button class="mm-item" @click="emit('wiki')">
        <BookOpen :size="26" />
        <span><b>Como jogar</b><small>Regras, mecânicas e todas as cartas na Wiki</small></span>
      </button>
    </nav>
    <span class="mm-version" title="Versão do jogo">{{ VERSION_LABEL }}</span>
  </div>
</template>
