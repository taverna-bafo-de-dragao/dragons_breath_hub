<script setup>
import { Dices, Zap, Shield, Dna, UserPlus, Package, Search, Star, BookOpen, ArrowRight } from 'lucide-vue-next'
import { chapters, origins, powers, archetypes } from '../lib/book.js'
import { store } from '../../../core/store.js'
import ArchetypeGrid from './ArchetypeGrid.vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import { chapterIcon } from '../lib/iconmap.js'

const ICONS = { Dices, Dna, Shield, Zap, UserPlus, Package }
const stats = [
  [chapters.filter(c => !c.soon).length, 'capítulos'],
  [origins.reduce((s, o) => s + o.lineages.length, 0), 'linhagens'],
  [archetypes.length, 'arquétipos'],
  [archetypes.reduce((s, a) => s + a.specs.length, 0), 'especializações'],
  [powers.length, 'poderes']
]
</script>

<template>
  <div class="home">
    <section class="hero">
      <div class="hero-bg"><img v-for="o in origins" :key="o.id" :src="'./img/vanguarda/' + o.img" alt="" /></div>
      <img class="hero-logo" :src="'./img/vanguarda/logo-vanguard.png'" alt="Logo VANGUARD" width="320" height="320" />
      <div class="hero-inner">
        <span class="kicker">RPG de super-heróis · Livro Básico</span>
        <h1>PROJETO:<br><span>VANGUARDA</span></h1>
        <p>Equipes de heróis enfrentam ameaças grandes demais para pessoas comuns. Este é o livro interativo: regras navegáveis, dados roláveis, fichas de poder filtráveis e progressão por nível.</p>
        <div class="hero-actions">
          <RouterLink class="btn" to="/vanguarda/regras"><BookOpen :size="18" /> Começar a ler</RouterLink>
          <RouterLink class="btn ghost" to="/vanguarda/criacao">Criar um herói <ArrowRight :size="16" /></RouterLink>
          <button class="btn ghost" @click="store.search.open = true"><Search :size="16" /> Buscar</button>
        </div>
        <RouterLink v-if="store.lastRead?.vanguarda" class="continue" :to="store.lastRead?.vanguarda.path">Continuar de onde parou: <b>{{ store.lastRead?.vanguarda.title }}</b> <ArrowRight :size="16" /></RouterLink>
        <div class="meta">{{ stats.map(([n, l]) => n + ' ' + l).join(' · ') }}</div>
      </div>
    </section>

    <h2 class="sec-title">Capítulos</h2>
    <div class="chap-grid">
      <RouterLink v-for="c in chapters" :key="c.id" :to="'/vanguarda/' + c.id" class="chap-card" :class="['ac-' + c.accent, { soon: c.soon }]">
        <span class="n">{{ c.num }}</span>
        <span class="ic"><MdiIcon :name="chapterIcon(c.num)" :size="26" /></span>
        <h3>{{ c.title }}</h3>
        <p>{{ c.subtitle }}</p>
        <span v-if="c.soon" class="soon-tag">Em produção</span>
      </RouterLink>
    </div>

    <h2 class="sec-title">Ferramentas de mesa</h2>
    <div class="tools-grid">
      <RouterLink class="tool" to="/vanguarda/ficha"><MdiIcon name="card-account-details-star" :size="26" /><span><b>Ficha de personagem</b><span>Crie e acompanhe heróis com cálculo automático.</span></span></RouterLink>
      <button class="tool" @click="store.dice.open = true"><Dices :size="26" /><span><b>Bandeja de dados</b><span>Expressões, Vantagem e Desvantagem, histórico. Atalho: D.</span></span></button>
      <RouterLink class="tool" to="/vanguarda/poderes"><Zap :size="26" /><span><b>Navegador de poderes</b><span>{{ powers.length }} fichas com filtros por nível, categoria e marcadores.</span></span></RouterLink>
      <RouterLink class="tool" to="/vanguarda/poderes/lista?fav=1"><Star :size="26" /><span><b>Meus poderes</b><span>Monte a lista do seu herói com a estrela ({{ store.favorites.length }}).</span></span></RouterLink>
      <button class="tool" @click="store.search.open = true"><Search :size="26" /><span><b>Busca no livro</b><span>Ctrl + K em qualquer página.</span></span></button>
    </div>

    <h2 class="sec-title">Arquétipos</h2>
    <ArchetypeGrid />
  </div>
</template>
