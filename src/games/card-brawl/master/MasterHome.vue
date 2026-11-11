<script setup lang="ts">
// Página do Mestre (#/jogos/card-brawl/mestre): escolhe o que editar. Sem link no jogo nem na Wiki.
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Layers, Swords, FileDown, ChevronRight, Library, SlidersHorizontal, Film, BookText, Shapes } from 'lucide-vue-next'
import { PROFILES } from '../engine/ai/personality'
import { allIds, changedCount, collectionIds, downloadPatch, master } from './store'
import { CONFIG_SPECS } from '../engine/config'
import '../play/play.css'
import '../play/meta.css'
import './master.css'

const router = useRouter()
onMounted(() => { document.title = 'Card Brawl Tactics · Mestre' })

const cards = computed(() => Object.keys(master.saved).length)
const opponents = computed(() => Object.keys(master.opponents).length)
const collections = computed(() => new Set([...Object.keys(master.collections), ...Object.keys(master.newCollections)]).size)
const config = computed(() => Object.keys(master.config).length)
const pending = computed(() => changedCount())

const ITEMS = computed(() => [
  { to: '/jogos/card-brawl/mestre/cartas', icon: Layers, title: 'Cartas', text: `${allIds().length} cartas: atributos, efeitos, arte, voz e animações.`, changed: cards.value },
  { to: '/jogos/card-brawl/mestre/oponentes', icon: Swords, title: 'Oponentes', text: `${PROFILES.length} invocadores: nome, arquétipo, parâmetros da IA e coleções.`, changed: opponents.value },
  { to: '/jogos/card-brawl/mestre/colecoes', icon: Library, title: 'Coleções', text: `${collectionIds().length} coleções: nome, ícone, descrição e o pacote da loja (preço, nível, cartas).`, changed: collections.value },
  { to: '/jogos/card-brawl/mestre/animacoes', icon: Film, title: 'Animações', text: 'Invocação, efeito, ataque e morte padrão de cada elemento, com folha, cor e ritmo.', changed: Object.keys(master.animations).length },
  { to: '/jogos/card-brawl/mestre/descricao', icon: BookText, title: 'Descrição', text: 'Os textos padrão do jogo: efeitos de classe, condições, ativadores e formas de alvo.', changed: Object.values(master.texts).reduce((n, g) => n + Object.keys(g ?? {}).length, 0) },
  { to: '/jogos/card-brawl/mestre/icones', icon: Shapes, title: 'Ícones', text: 'O ícone de cada termo: tipos, atributos, tendência, tamanhos, elementos, ativadores, efeitos, condições, alvos e filtros.', changed: Object.keys(master.icons).length },
  { to: '/jogos/card-brawl/mestre/configuracoes', icon: SlidersHorizontal, title: 'Configurações', text: `${CONFIG_SPECS.length} variáveis do motor: regras, IA, economia, animações e intervalos.`, changed: config.value },
])
</script>

<template>
  <div class="mh">
    <header class="mh-head">
      <div>
        <span class="op-kicker">Card Brawl Tactics</span>
        <h1>Mestre</h1>
      </div>
      <button class="cb-btn primary" :disabled="!pending" @click="downloadPatch"><FileDown :size="15" /> Patch ({{ pending }})</button>
    </header>
    <p class="mh-sub">Salvar guarda as mudanças nesta sessão (o jogo já usa a versão salva). O Patch baixa um .md com tudo o que mudou, para atualizar a base.</p>
    <nav class="mh-grid">
      <button v-for="it in ITEMS" :key="it.to" class="mh-item" @click="router.push(it.to)">
        <component :is="it.icon" :size="34" class="mh-icon" />
        <span class="mh-body">
          <b>{{ it.title }}</b>
          <small>{{ it.text }}</small>
          <em v-if="it.changed">{{ it.changed }} alterado(s)</em>
        </span>
        <ChevronRight :size="22" class="mh-go" />
      </button>
    </nav>
  </div>
</template>
