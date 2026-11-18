<script setup>
import { Search, Dices, Sun, Moon, Menu, Star, LayoutGrid } from 'lucide-vue-next'
import { store } from '../core/store.js'
import { U, up, asset } from '../core/universe.js'
</script>

<template>
  <header class="topbar">
    <button v-if="U()" class="tb-btn tb-menu" aria-label="Abrir navegação" @click="store.nav.open = !store.nav.open"><Menu :size="20" /></button>
    <RouterLink v-if="U()" :to="up('/')" class="logo">
      <img class="logo-mark" :src="asset(U().emblem)" alt="" width="40" height="40" />
      <span class="logo-text">{{ U().brand.join(' ') }}<small>Livro Básico · Playtest</small></span>
    </RouterLink>
    <RouterLink v-else to="/" class="logo">
      <img class="logo-hub" :src="'./img/hub-emblem.png'" alt="" width="40" height="40" />
      <span class="logo-text">Taverna Bafo de Dragão<small>HUB</small></span>
    </RouterLink>
    <div class="spacer"></div>
    <template v-if="U()">
      <RouterLink class="tb-btn tb-hub" to="/" title="Trocar de universo" aria-label="Trocar de universo"><LayoutGrid :size="18" /><span>Universos</span></RouterLink>
      <button class="tb-btn tb-search" @click="store.search.open = true" aria-label="Buscar no livro">
        <Search :size="18" /><span>{{ U().search?.placeholder || 'Buscar…' }}</span><kbd>Ctrl K</kbd>
      </button>
      <RouterLink v-if="U().powers?.favorites" class="tb-btn tb-fav" :to="up(U().powers.favorites)" title="Meus poderes favoritos" aria-label="Favoritos">
        <Star :size="18" /><span v-if="store.favorites.length">{{ store.favorites.length }}</span>
      </RouterLink>
    </template>
    <button class="tb-btn tb-dice" @click="store.dice.open = !store.dice.open" title="Bandeja de dados (D)" aria-label="Bandeja de dados"><Dices :size="18" /></button>
    <button class="tb-btn" @click="store.theme = store.theme === 'claro' ? 'escuro' : 'claro'" :title="store.theme === 'claro' ? 'Tema escuro' : 'Tema claro'" aria-label="Alternar tema">
      <Moon v-if="store.theme === 'claro'" :size="18" /><Sun v-else :size="18" />
    </button>
  </header>
</template>
