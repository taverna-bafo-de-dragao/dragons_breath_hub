<script setup>
// Página inicial do HUB: seletor dos universos disponíveis.
import { ArrowRight, Plus, Gamepad2, BookOpen } from 'lucide-vue-next'
import games from '../games/index.js'
import { universeList, asset } from '../core/universe.js'
import { store } from '../core/store.js'

const list = universeList()
const last = u => store.lastRead?.[u.id]
</script>

<template>
  <div class="hub">
    <header class="hub-head">
      <span class="hub-kicker">Taverna Bafo de Dragão - HUB</span>
      <h1>Escolha o seu universo</h1>
      <p>Cada universo é um livro completo, com regras, visual e ferramentas próprios.</p>
    </header>

    <div class="hub-grid">
      <article v-for="u in list" :key="u.id" class="u-card" :class="'u-' + u.id">
        <RouterLink :to="'/' + u.id" class="u-link" :aria-label="'Entrar em ' + u.name">
          <div class="u-cover" aria-hidden="true">
            <img v-for="(c, i) in u.covers" :key="c" :src="asset(c, u.id)" alt="" :style="{ '--i': i }" />
          </div>
          <div class="u-body">
            <img class="u-logo" :src="asset(u.logo, u.id)" :alt="u.name" />
            <span class="u-genre">{{ u.genre }}</span>
            <h2 class="u-name">{{ u.name }}</h2>
            <p class="u-tagline">{{ u.tagline }}</p>
            <p class="u-pitch">{{ u.pitch }}</p>
            <ul class="u-stats">
              <li v-for="[n, l] in u.stats()" :key="l"><b>{{ n }}</b>{{ l }}</li>
            </ul>
            <span class="u-enter">Entrar <ArrowRight :size="18" /></span>
          </div>
        </RouterLink>
        <RouterLink v-if="last(u)" class="u-continue" :to="last(u).path">Continuar: <b>{{ last(u).title }}</b></RouterLink>
      </article>

      <article class="u-card u-soon">
        <div class="u-body">
          <span class="u-soon-ic"><Plus :size="34" /></span>
          <h2 class="u-name">Próximo universo</h2>
          <p class="u-pitch">O HUB foi feito para crescer: cada novo universo entra com seu livro, seu tema e suas ferramentas, sem mexer nos outros.</p>
        </div>
      </article>
    </div>

    <section class="hub-games" v-if="games.length">
      <header class="hub-sub">
        <span class="hub-kicker">Jogue no navegador</span>
        <h2>Jogos</h2>
      </header>
      <div class="hub-grid">
        <article v-for="g in games" :key="g.id" class="u-card g-card">
          <div class="u-link">
            <div class="u-cover" aria-hidden="true"><img :src="g.cover" alt="" /></div>
            <div class="u-body">
              <span class="u-genre">{{ g.genre }}</span>
              <h2 class="u-name g-name"><img v-if="g.icon" class="g-icon" :src="g.icon" alt="" />{{ g.name }}</h2>
              <p class="u-tagline">{{ g.tagline }}</p>
              <p class="u-pitch">{{ g.pitch }}</p>
              <div class="g-actions">
                <a class="u-enter" :href="g.src" target="_blank" rel="noopener" :aria-label="'Jogar ' + g.name"><Gamepad2 :size="18" /> Jogar</a>
                <RouterLink v-if="g.wiki" class="u-enter g-wiki" :to="'/jogos/' + g.id + '/wiki'" :aria-label="'Wiki de ' + g.name"><BookOpen :size="18" /> Wiki</RouterLink>
              </div>
            </div>
          </div>
        </article>
      </div>
    </section>

    <footer class="hub-foot">Este site inclui material do <a href="https://dnd.wizards.com/resources/systems-reference-document" target="_blank" rel="noopener">System Reference Document 5.1 (SRD 5.1)</a>, da Wizards of the Coast LLC, licenciado sob a <a href="https://creativecommons.org/licenses/by/4.0/legalcode" target="_blank" rel="noopener">Creative Commons Atribuição 4.0 Internacional</a>.<br>Ícones: Material Design Icons (Apache 2.0) e Font Awesome Free (CC BY 4.0)</footer>
  </div>
</template>
