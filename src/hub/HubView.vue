<script setup>
// Página inicial do HUB, em três categorias: Campanhas (as wikis de campanha, num carrossel), Sistemas
// (os livros de regras de cada sistema) e Jogos.
import { ref } from 'vue'
import { ArrowRight, Plus, Gamepad2, BookOpen, ChevronLeft, ChevronRight } from 'lucide-vue-next'
import games from '../games/index.js'
import stories from './campanhas.js'
// ids das campanhas publicadas em dragons_breath_lore/campaigns/<id>.json (gerado no build pelo vite.config.js)
import published from 'virtual:campanhas-publicadas'
import { sistemaList, asset } from '../core/sistema.js'
import { store } from '../core/store.js'

const list = sistemaList()
/** A animação das capas foi feita para 4 imagens; campanhas com menos repetem as primeiras. */
const covers = s => Array.from({ length: Math.max(4, s.images.length) }, (_, i) => s.images[i % s.images.length]).slice(0, Math.max(4, s.images.length))
const last = u => store.lastRead?.[u.id]
/** A Campanha tem Wiki publicada: o cartão vira link. */
const isPublished = s => published.includes(s.id)

/** O carrossel de Campanhas anda uma "página" (a largura visível) por clique. */
const track = ref(null)
const slide = dir => track.value?.scrollBy({ left: dir * track.value.clientWidth * 0.9, behavior: 'smooth' })
</script>

<template>
  <div class="hub">
    <span class="hub-kicker hub-brand">Taverna Bafo de Dragão - HUB</span>

    <section class="hub-stories">
      <header class="hub-sub s-head">
        <div>
          <span class="hub-kicker">Wikis de campanha</span>
          <h2>Campanhas</h2>
          <p>Tudo de cada campanha: personagens, eventos e histórias.</p>
        </div>
        <div class="s-nav">
          <button class="s-arrow" aria-label="Campanhas anteriores" @click="slide(-1)"><ChevronLeft :size="22" /></button>
          <button class="s-arrow" aria-label="Próximas campanhas" @click="slide(1)"><ChevronRight :size="22" /></button>
        </div>
      </header>
      <div ref="track" class="s-track">
        <component :is="isPublished(s) ? 'RouterLink' : 'article'" v-for="s in stories" :key="s.id" class="s-card" :class="{ 's-live': isPublished(s) }"
          v-bind="isPublished(s) ? { to: '/campanhas/' + s.id, 'aria-label': 'Abrir a Wiki de ' + s.name } : { 'aria-label': s.name + ', em breve' }">
          <div class="s-cover" aria-hidden="true">
            <img v-for="(img, i) in covers(s)" :key="i" :src="img" alt="" loading="lazy" :style="{ '--i': i, '--n': 4 }" />
          </div>
          <div class="s-body">
            <span v-if="isPublished(s)" class="s-soon s-open"><BookOpen :size="13" /> Wiki</span>
            <span v-else class="s-soon">Em breve</span>
            <h3 class="s-name">{{ s.name }}</h3>
          </div>
        </component>
      </div>
    </section>

    <header class="hub-sub hub-systems">
      <span class="hub-kicker">Livros de regras</span>
      <h2>Sistemas</h2>
      <p>Cada sistema é um livro completo, com regras, visual e ferramentas próprios.</p>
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
          <h2 class="u-name">Próximo sistema</h2>
          <p class="u-pitch">O HUB foi feito para crescer: cada novo sistema entra com seu livro, seu tema e suas ferramentas, sem mexer nos outros.</p>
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
