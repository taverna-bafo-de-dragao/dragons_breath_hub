<script setup lang="ts">
// Página do Mestre · Sons (#/jogos/card-brawl/mestre/sons): o som de cada evento da interface, um dos
// arquivos de public/games/card-brawl-web/sfx (ou nenhum). Vale na hora; o patch grava data/sounds.json.
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft, FileDown, Undo2, Volume2 } from 'lucide-vue-next'
import { BASE_SOUNDS, EVENT_SOUNDS, SOUND_EVENTS, type SoundEvent } from '../play/audio'
import SoundField from './SoundField.vue'
import { applyPatchNow, changedCount, isSoundChanged, master, revertSound, saveSound } from './store'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'

const router = useRouter()
onMounted(() => { document.title = 'Card Brawl Tactics · Mestre · Sons' })

const INFO: Record<SoundEvent, { title: string; note: string }> = {
  card: { title: 'Carta', note: 'Comprar uma carta, apresentar uma carta e virar as cartas ao abrir um pacote.' },
  splash: { title: 'Splash Art e efeito especial', note: 'A Splash Art de entrada e a apresentação do efeito especial.' },
  equip: { title: 'Equipamento', note: 'Equipar uma criatura (e ensinar uma habilidade).' },
  cursor: { title: 'Cursor', note: 'O mouse passando por qualquer opção: menu, carta, token…' },
  select: { title: 'Seleção', note: 'Clicar numa opção.' },
}
const message = ref('')
const pending = computed(() => changedCount())
const base = (k: SoundEvent) => BASE_SOUNDS[k] ?? null
function set(k: SoundEvent, v: string | null): void { saveSound(k, v); message.value = `${INFO[k].title}: ${v ?? 'sem som'}.` }
function revert(k: SoundEvent): void { revertSound(k); message.value = `${INFO[k].title}: som original.` }
async function patch(): Promise<void> {
  message.value = 'Aplicando o patch…'
  message.value = (await applyPatchNow()).message
}
</script>

<template>
  <div class="mcfg">
    <header class="mst-bar mcfg-bar">
      <button class="cb-btn ghost" title="Mestre" @click="router.push('/jogos/card-brawl/mestre')"><ArrowLeft :size="15" /></button>
      <div>
        <h2>Sons</h2>
        <small>{{ Object.keys(master.sounds).length }} evento(s) com som trocado · arquivos de public/games/card-brawl-web/sfx</small>
      </div>
      <span v-if="message" class="ms-notice">{{ message }}</span>
      <CreateMenu />
      <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Aplicar patch ({{ pending }})</button>
    </header>
    <div class="mcfg-groups">
      <section v-for="k in SOUND_EVENTS" :key="k" class="mst-box" :class="{ 'ma-changed': isSoundChanged(k) }">
        <h3><Volume2 :size="18" /> {{ INFO[k].title }} <small>{{ INFO[k].note }}</small>
          <button class="cb-btn ghost mo-reset" :disabled="!isSoundChanged(k)" title="Voltar ao som original" @click="revert(k)"><Undo2 :size="14" /> Original</button>
        </h3>
        <SoundField :value="EVENT_SOUNDS[k]" @update="v => set(k, v)" />
        <small class="ms-note">Original: {{ base(k) ?? 'nenhum' }}</small>
      </section>
    </div>
  </div>
</template>
