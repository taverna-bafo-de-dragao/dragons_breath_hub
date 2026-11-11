<script setup lang="ts">
// Página do Mestre (#/jogos/card-brawl/mestre): escolhe o que editar. Sem link no jogo nem na Wiki.
import { computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Layers, Swords, FileDown, ChevronRight } from 'lucide-vue-next'
import { PROFILES } from '../engine/ai/personality'
import { allIds, changedCount, downloadPatch, master } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'

const router = useRouter()
onMounted(() => { document.title = 'Card Brawl Tactics · Mestre' })

const cards = computed(() => Object.keys(master.saved).length)
const opponents = computed(() => Object.keys(master.opponents).length)
const collections = computed(() => Object.keys(master.newCollections).length)
const pending = computed(() => { void cards.value; void opponents.value; void collections.value; return changedCount() })

const ITEMS = computed(() => [
  { to: '/jogos/card-brawl/mestre/cartas', icon: Layers, title: 'Cartas', text: `${allIds().length} cartas: atributos, efeitos, arte, voz e animações.`, changed: cards.value },
  { to: '/jogos/card-brawl/mestre/oponentes', icon: Swords, title: 'Oponentes', text: `${PROFILES.length} invocadores: nome, arquétipo, parâmetros da IA e coleções.`, changed: opponents.value },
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
    <p v-if="collections" class="mh-sub">{{ collections }} coleção(ões) nova(s) entram no patch.</p>
  </div>
</template>
