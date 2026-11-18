<script setup lang="ts">
// História: os capítulos da lore (data/lore.json), um de cada vez. O último fica trancado até a
// campanha existir (docs/LORE.md).
import { computed, ref } from 'vue'
import { Lock } from 'lucide-vue-next'
import { wiki } from '../data.js'
import SpriteAnim from '../SpriteAnim.vue'
import ScreenHead from './ScreenHead.vue'
import { LORE } from './lore'

const emit = defineEmits<{ (e: 'back'): void }>()
const index = ref(0)
const chapter = computed(() => LORE.chapters[index.value])
const sprite = computed(() => (chapter.value.sprite ? (wiki.byId as Record<string, any>)[chapter.value.sprite]?.sprite : null))
</script>

<template>
  <div class="ms lore">
    <ScreenHead title="História" :kicker="LORE.title" @back="emit('back')" />
    <nav class="lore-tabs">
      <button v-for="(c, i) in LORE.chapters" :key="c.id" class="lore-tab" :class="{ on: i === index, locked: c.locked }" @click="index = i">
        <small>Capítulo {{ i + 1 }}</small>
        <span><Lock v-if="c.locked" :size="13" /> {{ c.locked ? '???' : c.title }}</span>
      </button>
    </nav>
    <article class="lore-page" :key="chapter.id">
      <div v-if="sprite" class="lore-art"><SpriteAnim :sprite="sprite" :scale="6" :fps="5" /></div>
      <h2>{{ chapter.locked ? '???' : chapter.title }}</h2>
      <template v-if="chapter.locked">
        <p class="lore-locked"><Lock :size="18" /> {{ chapter.lockedText }}</p>
      </template>
      <template v-else>
        <blockquote v-if="chapter.epigraph">“{{ chapter.epigraph }}”</blockquote>
        <p v-for="(p, i) in chapter.paragraphs" :key="i">{{ p }}</p>
        <figure v-if="chapter.note" class="lore-note">
          <blockquote>{{ chapter.note.text }}</blockquote>
          <figcaption>— {{ chapter.note.song }}</figcaption>
        </figure>
      </template>
      <div class="lore-nav">
        <button class="cb-btn ghost" :disabled="index === 0" @click="index--">Anterior</button>
        <button class="cb-btn" :disabled="index === LORE.chapters.length - 1" @click="index++">Próximo</button>
      </div>
    </article>
  </div>
</template>

<style scoped>
.lore-tabs { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.lore-tab { display: flex; flex-direction: column; align-items: flex-start; gap: 2px; padding: 8px 12px; min-width: 150px; background: var(--panel); color: var(--ink-2); border: 1px solid var(--line); border-bottom: 3px solid var(--line-2); border-radius: 4px; cursor: pointer; font: inherit; text-align: left; }
.lore-tab small { font: 700 10px var(--font-ui); letter-spacing: 2px; text-transform: uppercase; color: var(--ink-3); }
.lore-tab span { display: inline-flex; align-items: center; gap: 5px; font: 19px/1 var(--font-display); letter-spacing: .6px; color: var(--ink); }
.lore-tab.on { border-bottom-color: var(--cb); }
.lore-tab.on span { color: var(--cb); }
.lore-tab.locked span { color: var(--ink-3); }
.lore-page { width: min(720px, 100%); margin: 6px auto 0; display: flex; flex-direction: column; gap: 12px; padding: 20px clamp(16px, 4vw, 36px) 24px; background: var(--panel); border: 1px solid var(--line); border-radius: 4px; animation: lore-in .35s ease-out; }
@keyframes lore-in { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
.lore-art { display: flex; justify-content: center; }
.lore-page .lore-note { margin: 6px 0 0; padding: 12px 16px; border-left: 3px solid var(--cb); background: color-mix(in srgb, var(--cb) 6%, transparent); }
.lore-page .lore-note blockquote { margin: 0; white-space: pre-line; text-align: left; font: italic 500 15px/1.5 var(--font-ui); color: var(--ink); }
.lore-page .lore-note figcaption { margin-top: 6px; font: 600 12px var(--font-ui); letter-spacing: 1px; color: var(--cb); }
.lore-page h2 { margin: 0; text-align: center; font: clamp(30px, 6vw, 44px)/1 var(--font-display); letter-spacing: 1px; color: var(--ink); }
.lore-page blockquote { margin: 0 auto 4px; text-align: center; font: italic 500 15px var(--font-ui); color: var(--cb); }
.lore-page p { margin: 0; font: 500 16px/1.6 var(--font-ui); color: var(--ink-2); }
.lore-locked { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 30px 0; font-style: italic; color: var(--ink-3) !important; }
.lore-nav { display: flex; justify-content: space-between; margin-top: 8px; }
</style>
