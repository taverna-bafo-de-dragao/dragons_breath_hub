<script setup>
import { computed } from 'vue'
import { Search, BookOpen, ArrowRight, Dices } from 'lucide-vue-next'
import { chapters, archetypes } from '../lib/book.js'
import { chapterIcon } from '../lib/iconmap.js'
import { store } from '../../../core/store.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import ArchetypeGrid from './ArchetypeGrid.vue'

const BG = ['av-paulista', 'masp', 'se', 'barricadas', 'liberdade'].map(n => `./img/desolation/scenarios/${n}.jpg`)
const last = computed(() => store.lastRead?.desolacao)
const specs = archetypes.reduce((s, a) => s + a.specs.length, 0)

const STAGES = [
  ['Incubação', '4d4 dias', 'timer-sand'],
  ['Infectado', 'ND ¼', 'biohazard'],
  ['Variantes', 'ND ½', 'virus'],
  ['Estirpes', 'ND 2–7', 'skull'],
  ['Nêmesis', 'ND 9', 'skull-crossbones']
]
const RES = [
  ['food-drumstick', 'Comida', '1 a 3 porções por dia'],
  ['cup-water', 'Água', '1 L por dia, o dobro no verão'],
  ['water', 'Sangue', '10 a 16 pontos, pelo Porte'],
  ['brain', 'Sanidade', '7 + SAB, no máximo 12'],
  ['ammunition', 'Munição', 'cada tiro é Ruído']
]
</script>

<template>
  <div class="home deso-home">
    <section class="deso-hero">
      <div class="deso-bg" aria-hidden="true"><img v-for="(src, i) in BG" :key="src" :src="src" alt="" :style="{ animationDelay: (i * 8) + 's' }" /></div>
      <div class="deso-grain" aria-hidden="true"></div>
      <div class="deso-hero-inner">
        <img class="deso-logo" :src="'./img/desolation/logo-desolacao.jpg'" alt="Desolação" width="1100" height="733" />
        <span class="kicker">Survival horror · São Paulo</span>
        <p class="deso-lead">O surto acabou com tudo em poucos dias. O que mata primeiro não são os Infectados: é a fome, a sede, o sangue perdido, a mente que quebra e a mordida que não dá sinais.</p>
        <div class="hero-actions">
          <RouterLink class="btn" to="/desolacao/regras"><BookOpen :size="18" /> Começar a ler</RouterLink>
          <RouterLink class="btn ghost" to="/desolacao/criacao">Criar um sobrevivente <ArrowRight :size="16" /></RouterLink>
          <button class="btn ghost" @click="store.search.open = true"><Search :size="16" /> Buscar</button>
        </div>
        <RouterLink v-if="last" class="continue" :to="last.path">Continuar de onde parou: <b>{{ last.title }}</b> <ArrowRight :size="16" /></RouterLink>
        <div class="meta">{{ chapters.length }} capítulos · {{ archetypes.length }} Arquétipos · {{ specs }} Especialidades · Dia 5: Novato</div>
      </div>
    </section>

    <section class="deso-res" aria-label="Recursos controlados">
      <div v-for="[ic, t, d] in RES" :key="t" class="deso-res-item"><MdiIcon :name="ic" :size="28" /><b>{{ t }}</b><span>{{ d }}</span></div>
    </section>

    <h2 class="sec-title">Capítulos</h2>
    <div class="chap-grid">
      <RouterLink v-for="c in chapters" :key="c.id" :to="'/desolacao/' + c.id" class="chap-card" :class="['ac-' + c.accent, { soon: c.soon }]">
        <span class="n">{{ c.num }}</span>
        <span class="ic"><MdiIcon :name="chapterIcon(c.num)" :size="26" /></span>
        <h3>{{ c.title }}</h3>
        <p>{{ c.subtitle }}</p>
        <span v-if="c.soon" class="soon-tag">Em produção</span>
      </RouterLink>
    </div>

    <h2 class="sec-title">A Infecção</h2>
    <RouterLink to="/desolacao/infectados/os-estagios-da-infeccao" class="deso-stages">
      <span v-for="([n, nd, ic], i) in STAGES" :key="n" class="deso-stage">
        <MdiIcon :name="ic" :size="30" /><b>{{ n }}</b><small>{{ nd }}</small>
        <i v-if="i < STAGES.length - 1" class="arrow">›</i>
      </span>
    </RouterLink>

    <h2 class="sec-title">Ferramentas de mesa</h2>
    <div class="tools-grid">
      <RouterLink class="tool" to="/desolacao/ficha"><MdiIcon name="card-account-details-star" :size="26" /><span><b>Ficha do sobrevivente</b><span>Crie em 9 passos e acompanhe sangue, sanidade e suprimentos.</span></span></RouterLink>
      <button class="tool" @click="store.dice.open = true"><Dices :size="26" /><span><b>Bandeja de dados</b><span>Expressões, Vantagem e Desvantagem, histórico. Atalho: D.</span></span></button>
      <RouterLink class="tool" to="/desolacao/criacao/tipo-sanguineo"><MdiIcon name="blood-bag" :size="26" /><span><b>Tipo Sanguíneo</b><span>Role o d100 com a distribuição brasileira.</span></span></RouterLink>
      <RouterLink class="tool" to="/desolacao/sobrevivencia/sanidade"><MdiIcon name="brain" :size="26" /><span><b>Tabelas de loucura</b><span>Curta, longa e indefinida, roláveis.</span></span></RouterLink>
      <button class="tool" @click="store.search.open = true"><Search :size="26" /><span><b>Busca no livro</b><span>Ctrl + K em qualquer página.</span></span></button>
    </div>

    <h2 class="sec-title">Arquétipos</h2>
    <ArchetypeGrid />
  </div>
</template>
