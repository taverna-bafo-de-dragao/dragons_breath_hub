<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { store } from '../core/store.js'
import { U, up } from '../core/universe.js'
import MdiIcon from './MdiIcon.vue'
import { chapterIcon, headingIcon, pageIcon as uPageIcon } from '../core/iconmap.js'

const route = useRoute()
const book = computed(() => U()?.book)
const cur = computed(() => route.params.cap ? book.value?.resolve(route.params.cap, route.params.a, route.params.b) : null)
const pageIcon = pg => uPageIcon(pg) || 'book-open-page-variant'
const secIcon = s => headingIcon(s.text) || 'format-list-bulleted'
const inSheet = computed(() => route.name === 'ficha')
const inBuilder = computed(() => route.name === 'construir')
// recolhido: só os ícones (o nome vai para o title); no celular o menu é sempre a gaveta completa
const mini = computed(() => store.navMini)

function isActivePage(ch, pg) {
  return cur.value && cur.value.chapter.id === ch.id && cur.value.page === pg
}
</script>

<template>
  <nav v-if="book" class="sidenav" :class="{ 'nav-collapsed': mini }" aria-label="Capítulos">
    <button type="button" class="sn-toggle" :title="mini ? 'Expandir o menu' : 'Recolher o menu'" :aria-expanded="!mini" @click="store.navMini = !store.navMini">
      <MdiIcon :name="mini ? 'chevron-double-right' : 'chevron-double-left'" :size="18" /><span class="sn-lbl">Recolher menu</span>
    </button>
    <RouterLink v-if="U().sheet" :to="up('/ficha')" class="sn-cap sn-ficha" :class="{ active: inSheet }" :title="U().sheet.label">
      <span class="num"><MdiIcon name="card-account-details-star" :size="20" /></span><span class="sn-lbl">{{ U().sheet.label }}</span>
    </RouterLink>
    <RouterLink v-if="U().builder" :to="up('/construir')" class="sn-cap sn-ficha sn-builder" :class="{ active: inBuilder }" :title="U().builder.label">
      <span class="num"><MdiIcon :name="U().builder.icon || 'hammer-wrench'" :size="20" /></span><span class="sn-lbl">{{ U().builder.label }}</span>
    </RouterLink>
    <div v-for="ch in book.chapters" :key="ch.id" class="sn-chapter" :class="['ac-' + ch.accent, { soon: ch.soon }]">
      <RouterLink :to="book.pageHref(ch)" class="sn-cap" :class="{ active: cur?.chapter.id === ch.id }" :title="ch.num + '. ' + ch.short">
        <span class="num"><MdiIcon :name="chapterIcon(ch.num) || 'book-open-page-variant'" :size="20" /></span><span class="sn-lbl">{{ ch.num }}. {{ ch.short }}</span>
        <small v-if="ch.soon" class="sn-soon">em breve</small>
      </RouterLink>
      <div v-if="cur?.chapter.id === ch.id" class="sn-pages">
        <template v-if="ch.single">
          <RouterLink v-for="s in ch.pages[0].toc.filter(t => t.level === 2)" :key="s.id" :to="book.pageHref(ch, ch.pages[0], s.id)"
            class="sn-page" :class="{ active: store.activeSection === s.id }" :title="s.text"><MdiIcon :name="secIcon(s)" :size="15" /><span class="sn-lbl">{{ s.text }}</span></RouterLink>
        </template>
        <template v-else>
          <template v-for="pg in ch.pages" :key="pg.id">
            <RouterLink :to="book.pageHref(ch, pg)" class="sn-page" :class="{ active: isActivePage(ch, pg) }" :title="pg.title"><MdiIcon :name="pageIcon(pg)" :size="15" /><span class="sn-lbl">{{ pg.title }}</span></RouterLink>
            <template v-if="isActivePage(ch, pg)">
              <RouterLink v-for="s in pg.toc.filter(t => t.level === 2)" :key="s.id" :to="book.pageHref(ch, pg, s.id)"
                class="sn-sec" :class="{ active: store.activeSection === s.id }" :title="s.text"><MdiIcon :name="secIcon(s)" :size="13" /><span class="sn-lbl">{{ s.text }}</span></RouterLink>
            </template>
          </template>
        </template>
      </div>
    </div>
    <RouterLink to="/" class="sn-hub" title="Outros universos"><MdiIcon name="earth" :size="18" /> <span class="sn-lbl">Outros universos</span></RouterLink>
    <div class="sn-foot">Ícones: <a href="https://pictogrammers.com/library/mdi/" target="_blank" rel="noopener">Material Design Icons</a> (Apache 2.0) e <a href="https://fontawesome.com" target="_blank" rel="noopener">Font Awesome Free</a> (CC BY 4.0)</div>
  </nav>
</template>
