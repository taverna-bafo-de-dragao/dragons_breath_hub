<script setup lang="ts">
// Página do Mestre · Descrição (#/jogos/card-brawl/mestre/descricao): os textos padrão do jogo —
// efeitos de classe, condições, ativadores e formas de alvo. Cada texto tem Salvar (vale na hora nas
// cartas, no inspetor e na Wiki) e Original; o patch leva tudo para os dados.
import { computed, onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, Save, Undo2, FileDown, Search } from 'lucide-vue-next'
import { loadWiki } from '../data.js'
import GameIcon from '../GameIcon.vue'
import { TEXT_GROUPS, currentText, originalText, type TextGroupId } from './texts'
import { changedCount, applyPatchNow, isTextChanged, master, revertText, saveText } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Descrição'
  await loadWiki()
  ready.value = true
})

const groupId = ref<TextGroupId>('classEffects')
const group = computed(() => TEXT_GROUPS.find(g => g.id === groupId.value)!)
const q = ref('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
/** Rascunho por texto (o que está no campo), separado do que está salvo. */
const drafts = reactive<Record<string, string>>({})
const draftKey = (key: string) => `${groupId.value}:${key}`
const valueOf = (key: string) => drafts[draftKey(key)] ?? currentText(groupId.value, key)
const dirty = (key: string) => draftKey(key) in drafts && drafts[draftKey(key)] !== currentText(groupId.value, key)
const items = computed(() => {
  void Object.keys(master.texts).length
  const needle = norm(q.value.trim())
  return group.value.items.filter(i => !needle || norm(i.name).includes(needle) || norm(currentText(groupId.value, i.key)).includes(needle))
})
const changedIn = (id: TextGroupId) => Object.keys(master.texts[id] ?? {}).length

function save(key: string): void {
  saveText(groupId.value, key, valueOf(key))
  delete drafts[draftKey(key)]
}
function revert(key: string): void {
  revertText(groupId.value, key)
  delete drafts[draftKey(key)]
}
const message = ref('')
const pending = computed(() => changedCount())
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}
</script>

<template>
  <div class="mst">
    <p v-if="!ready" class="cb-loading">Carregando…</p>
    <template v-else>
      <aside class="mst-list">
        <header class="mst-head">
          <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
          <h1>Descrição</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
        </header>
        <p v-if="message" class="ms-notice">{{ message }}</p>
        <ul class="mst-items">
          <li v-for="g in TEXT_GROUPS" :key="g.id">
            <button class="mc-item" :class="{ on: g.id === groupId, changed: changedIn(g.id) }" @click="groupId = g.id">
              <GameIcon :name="g.icon" :size="18" />
              <span><b>{{ g.title }}</b><small>{{ g.items.length }} textos{{ changedIn(g.id) ? ` · ${changedIn(g.id)} alterado(s)` : '' }}</small></span>
            </button>
          </li>
        </ul>
      </aside>

      <main class="mst-edit">
        <header class="mst-bar">
          <GameIcon :name="group.icon" :size="28" />
          <div>
            <h2>{{ group.title }}</h2>
            <small>{{ group.note }}</small>
          </div>
          <label class="cbx-search mt-search"><Search :size="15" /><input v-model="q" type="search" placeholder="Buscar…" /></label>
        </header>
        <ul class="mt-list">
          <li v-for="i in items" :key="groupId + i.key" class="mst-box mt-item" :class="{ changed: isTextChanged(groupId, i.key) }">
            <div class="mt-head">
              <GameIcon :name="i.icon" :size="18" />
              <b>{{ i.name }}</b>
              <span class="mt-tools">
                <button class="cb-btn" :disabled="!isTextChanged(groupId, i.key)" title="Voltar ao texto original" @click="revert(i.key)"><Undo2 :size="14" /> Original</button>
                <button class="cb-btn primary" :disabled="!dirty(i.key)" @click="save(i.key)"><Save :size="14" /> Salvar</button>
              </span>
            </div>
            <textarea :value="valueOf(i.key)" rows="2" @input="drafts[draftKey(i.key)] = ($event.target as HTMLTextAreaElement).value"></textarea>
            <small v-if="isTextChanged(groupId, i.key)" class="mt-orig">Original: {{ originalText(groupId, i.key) }}</small>
          </li>
        </ul>
      </main>
    </template>
  </div>
</template>
