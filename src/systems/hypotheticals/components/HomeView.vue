<script setup>
import { computed } from 'vue'
import { Search, BookOpen, ArrowRight, Dices } from 'lucide-vue-next'
import { chapters, factions } from '../lib/book.js'
import { chapterIcon } from '../lib/iconmap.js'
import { ATTR } from '../lib/terms.js'
import { store } from '../../../core/store.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import FactionGrid from './FactionGrid.vue'
import DieIcon from './DieIcon.vue'

const last = computed(() => store.lastRead?.hipoteticos)
const bgs = factions.reduce((s, f) => s + f.backgrounds.length, 0)
const IMG = p => './img/hypotheticals/' + p

// os quatro candidatos de exemplo das artes, um por cor
const CANDIDATOS = [
  ['pai-dos-pobres', 'Pai dos Pobres', 'vermelho'],
  ['extremo-centro', 'Extremo Centro', 'amarelo'],
  ['felino-glorioso', 'Felino Glorioso', 'amarelo'],
  ['capitao-bonossauro', 'Capitão Bonossauro', 'azul']
]
const RES = [
  ['heart-pulse', 'Integridade', '20 + Militância + Estratégia + Comunicação'],
  ['cash-multiple', 'Orçamento', '10 + Popularidade + Manipulação + Aliados'],
  ['drama-masks', 'Cara de Pau', 'a Inspiração do jogo, máximo 1'],
  ['stamper', 'Processos', 'a ficha que a Suprema Corte acumula'],
  ['vote', 'Urnas', '45 no Bostil; a maioria é 23']
]
</script>

<template>
  <div class="home hp-home">
    <section class="hp-hero">
      <img class="hp-hero-art" :src="IMG('capa.jpg')" alt="Dois candidatos disputam no cabo de guerra a urna amarrada sobre o mapa do Bostil, enquanto a Suprema Corte observa com o martelo erguido" width="1376" height="768" />
      <div class="hp-hero-inner">
        <img class="hp-logo" :src="IMG('logo-hipoteticos.svg')" alt="Hipotéticos: Eleições no Bostil" width="900" height="270" />
        <span class="kicker">Sátira política · Bostil</span>
        <p class="hp-lead">Você é um Militante. Seu trabalho é colocar um Hipotético, a versão exagerada e moralmente flexível do seu candidato, no comando do Bostil, sem ser pego pela Suprema Corte.</p>
        <div class="hero-actions">
          <RouterLink class="btn" to="/hipoteticos/regras"><BookOpen :size="18" /> Começar a ler</RouterLink>
          <RouterLink class="btn ghost" to="/hipoteticos/ficha">Criar um Hipotético <ArrowRight :size="16" /></RouterLink>
          <button class="btn ghost" @click="store.search.open = true"><Search :size="16" /> Buscar</button>
        </div>
        <RouterLink v-if="last" class="continue" :to="last.path">Continuar de onde parou: <b>{{ last.title }}</b> <ArrowRight :size="16" /></RouterLink>
        <div class="meta">{{ chapters.length }} capítulos · 3 Facções · {{ bgs }} Backgrounds · 6 atributos</div>
      </div>
    </section>

    <section class="hp-attrs" aria-label="Os seis atributos">
      <RouterLink v-for="(v, a) in ATTR" :key="a" :to="'/hipoteticos/hipotetico/atributos/' + a.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()" class="hp-attr" :style="{ '--c': v[1] }">
        <MdiIcon :name="v[0]" :size="26" /><b>{{ a }}</b>
      </RouterLink>
    </section>

    <section class="hp-res" aria-label="Recursos">
      <div v-for="[ic, t, d] in RES" :key="t" class="hp-res-item"><MdiIcon :name="ic" :size="26" /><b>{{ t }}</b><span>{{ d }}</span></div>
    </section>

    <h2 class="sec-title">Capítulos</h2>
    <div class="chap-grid">
      <RouterLink v-for="c in chapters" :key="c.id" :to="'/hipoteticos/' + c.id" class="chap-card" :class="'ac-' + c.accent">
        <span class="n">{{ c.num }}</span>
        <span class="ic"><MdiIcon :name="chapterIcon(c.num)" :size="26" /></span>
        <h3>{{ c.title }}</h3>
        <p>{{ c.subtitle }}</p>
      </RouterLink>
    </div>

    <h2 class="sec-title">Facções</h2>
    <FactionGrid />

    <h2 class="sec-title">Ferramentas de mesa</h2>
    <div class="tools-grid">
      <RouterLink class="tool" to="/hipoteticos/ficha"><MdiIcon name="card-account-details-star" :size="26" /><span><b>Ficha do Hipotético</b><span>Crie em 6 passos e acompanhe Integridade, Orçamento e Processos.</span></span></RouterLink>
      <RouterLink class="tool" to="/hipoteticos/construir"><MdiIcon name="vote" :size="26" /><span><b>Mapa de Apuração</b><span>Para a Suprema Corte: quem controla cada Território, Urnas e placar.</span></span></RouterLink>
      <RouterLink class="tool" to="/hipoteticos/bostil/mapa-do-bostil"><MdiIcon name="map" :size="26" /><span><b>Mapa do Bostil</b><span>Vizinhos, Urnas e a distância entre os Territórios.</span></span></RouterLink>
      <RouterLink class="tool" to="/hipoteticos/poderes/custo"><MdiIcon name="calculator-variant" :size="26" /><span><b>Calculadora de Poder</b><span>Nível, Efeitos, alvo, alcance e duração: o custo na hora.</span></span></RouterLink>
      <RouterLink class="tool" to="/hipoteticos/regras/processos/punicoes-da-suprema-corte-1d6"><MdiIcon name="gavel" :size="26" /><span><b>Punições da Suprema Corte</b><span>Role o <DieIcon :n="6" :size="16" /> da tabela e veja o que te espera.</span></span></RouterLink>
      <button class="tool" @click="store.dice.open = true"><Dices :size="26" /><span><b>Bandeja de dados</b><span><DieIcon :n="20" :size="16" />, Vantagem e Desvantagem, histórico. Atalho: D.</span></span></button>
      <button class="tool" @click="store.search.open = true"><Search :size="26" /><span><b>Busca no livro</b><span>Ctrl + K em qualquer página.</span></span></button>
    </div>

    <h2 class="sec-title">Candidatos hipotéticos</h2>
    <p class="hp-cand-note">Qualquer semelhança é mera coincidência, juramos.</p>
    <div class="hp-cands">
      <figure v-for="[f, n, cor] in CANDIDATOS" :key="f" class="hp-cand" :class="'cor-' + cor">
        <img :src="IMG('candidatos/' + f + '.jpg')" :alt="n" loading="lazy" />
        <figcaption>{{ n }}</figcaption>
      </figure>
    </div>
  </div>
</template>
