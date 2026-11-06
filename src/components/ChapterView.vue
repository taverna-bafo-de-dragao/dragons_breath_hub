<script setup>
import { computed, ref, watch, nextTick, onMounted, onBeforeUnmount, provide } from 'vue'
import { useRoute } from 'vue-router'
import Blocks from './Blocks.vue'
import { renderTree } from '../core/render.js'
import { store } from '../core/store.js'
import { U, up, asset } from '../core/universe.js'
import MdiIcon from './MdiIcon.vue'
import { chapterIcon, pageIcon } from '../core/iconmap.js'

const route = useRoute()
const book = computed(() => U()?.book)
const r = computed(() => book.value?.resolve(route.params.cap, route.params.a, route.params.b))
const chapter = computed(() => r.value?.chapter)
const page = computed(() => r.value?.page)
const nodes = computed(() => page.value ? renderTree(page.value.blocks) : [])
const isArch = computed(() => !!page.value?.attrs?.arquetipo)
const arch = computed(() => isArch.value ? U()?.archetype?.find(page.value.id) : null)
const levelBar = computed(() => isArch.value ? U()?.archetype?.levelBar : null)
const wide = computed(() => page.value?.id === 'lista')

// nível do herói por arquétipo (persistido), quando o universo tem seletor de nível
const heroLevel = computed({
  get: () => levelBar.value ? (store.heroLevel[page.value.id] ?? 1) : null,
  set: v => { if (levelBar.value) store.heroLevel[page.value.id] = v }
})
provide('heroLevel', heroLevel)
provide('sectionHref', id => book.value.pageHref(chapter.value, page.value, id))

const titleIcon = computed(() => page.value?.title ? (pageIcon(page.value) || chapterIcon(chapter.value.num)) : chapterIcon(chapter.value?.num))
const heroImg = computed(() => asset(page.value?.attrs?.img))
const accentClass = computed(() => page.value?.attrs?.cor ? 'cor-' + page.value.attrs.cor : 'ac-' + chapter.value?.accent)
const title = computed(() => page.value?.title || chapter.value?.title)
const kicker = computed(() => {
  if (!chapter.value) return ''
  if (isArch.value) return `Capítulo ${chapter.value.num} · Arquétipo`
  if (page.value?.title && chapter.value.pages.length > 1) return `Capítulo ${chapter.value.num} · ${chapter.value.short}`
  return `Capítulo ${chapter.value.num}`
})
const subtitle = computed(() => {
  if (arch.value) return U().archetype.subtitle?.(arch.value) || ''
  if (!page.value?.title || page.value === chapter.value.pages[0]) return chapter.value?.subtitle
  return ''
})

// páginas vizinhas (atravessando capítulos)
const flat = computed(() => (book.value?.chapters || []).flatMap(c => c.pages.map(p => ({ c, p }))))
const idx = computed(() => flat.value.findIndex(x => x.p === page.value))
const prev = computed(() => idx.value > 0 ? flat.value[idx.value - 1] : null)
const next = computed(() => idx.value >= 0 && idx.value < flat.value.length - 1 ? flat.value[idx.value + 1] : null)
const label = x => x.p.title || x.c.title

const toc = computed(() => page.value?.toc || [])
const hasToc = computed(() => !wide.value && toc.value.length > 1)

// rolagem até a seção e scrollspy
function scrollToSection() {
  const s = r.value?.section
  if (!s) return
  nextTick(() => setTimeout(() => {
    const el = document.getElementById(s)
    if (el && el.offsetParent !== null) el.scrollIntoView({ behavior: 'auto', block: 'start' })
  }, 80))
}
watch(() => route.fullPath, () => {
  scrollToSection()
  const u = U()?.id
  if (u && chapter.value) store.lastRead = { ...store.lastRead, [u]: { path: route.path, title: title.value, cap: chapter.value.short } }
}, { immediate: true })

let observer = null
function observe() {
  observer?.disconnect()
  observer = new IntersectionObserver(entries => {
    const vis = entries.filter(e => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
    if (vis[0]) store.activeSection = vis[0].target.id
  }, { rootMargin: '-70px 0px -65% 0px' })
  document.querySelectorAll('.article h2[id], .article h3[id]').forEach(h => observer.observe(h))
}
const progress = ref(0)
function onScroll() {
  const h = document.documentElement
  progress.value = Math.min(100, (h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight)) * 100)
}
onMounted(() => { nextTick(observe); window.addEventListener('scroll', onScroll, { passive: true }); onScroll() })
watch(page, () => nextTick(observe))
onBeforeUnmount(() => { observer?.disconnect(); window.removeEventListener('scroll', onScroll) })
</script>

<template>
  <div v-if="r" :class="accentClass">
    <div class="progress" :style="{ width: progress + '%' }"></div>
    <div class="page-wrap" :class="{ wide, 'toc-mini': hasToc && store.tocHidden, 'no-toc': !hasToc }">
      <article class="article">
        <header class="chap-head" :class="{ 'has-img': heroImg }">
          <img v-if="heroImg" class="hero-img" :src="heroImg" :alt="title" />
          <div><span class="kicker"><MdiIcon :name="chapterIcon(chapter.num)" :size="15" /> {{ kicker }}</span></div>
          <h1 class="chap-title"><span v-if="titleIcon" class="title-ic"><MdiIcon :name="titleIcon" :size="56" /></span>{{ title }}</h1>
          <p v-if="subtitle" class="chap-sub">{{ subtitle }}</p>
        </header>

        <component v-if="levelBar" :is="levelBar" v-model="heroLevel" :ficha="arch?.ficha" />

        <Blocks :nodes="nodes" />

        <nav class="pager" aria-label="Navegação entre páginas">
          <RouterLink v-if="prev" :to="book.pageHref(prev.c, prev.p)" class="prev"><small>← Anterior</small><b>{{ label(prev) }}</b></RouterLink>
          <RouterLink v-if="next" :to="book.pageHref(next.c, next.p)" class="next"><small>Próximo →</small><b>{{ label(next) }}</b></RouterLink>
        </nav>
      </article>
      <aside v-if="hasToc" class="page-toc" :class="{ 'toc-collapsed': store.tocHidden }" aria-label="Nesta página">
        <button type="button" class="toc-toggle" :title="store.tocHidden ? 'Mostrar o índice da página' : 'Recolher o índice da página'" :aria-expanded="!store.tocHidden" @click="store.tocHidden = !store.tocHidden">
          <MdiIcon :name="store.tocHidden ? 'format-list-bulleted' : 'chevron-double-right'" :size="18" /><h4 v-if="!store.tocHidden">Nesta página</h4>
        </button>
        <template v-if="!store.tocHidden">
          <RouterLink v-for="t in toc" :key="t.id" :to="book.pageHref(chapter, page, t.id)" :class="['l' + t.level, { active: store.activeSection === t.id }]">{{ t.text }}</RouterLink>
        </template>
      </aside>
    </div>
  </div>
  <div v-else class="page-wrap"><article class="article"><h1 class="chap-title" style="margin-top:60px">Página não encontrada</h1><p><RouterLink :to="up('/')">Voltar ao início</RouterLink></p></article></div>
</template>
