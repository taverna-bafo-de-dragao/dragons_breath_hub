<script setup lang="ts">
// Botão "Novo" das páginas do Mestre: cria uma carta, um oponente, uma coleção ou um registro do
// modo Masmorra (Masmorra, Sala, Grupo de Inimigos, Item, Tipo de chave) e abre o editor dele. O registro já nasce salvo nesta sessão (entra no jogo e no patch); depois é só editar.
import { nextTick, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { Plus, Layers, Swords, Library, X, Castle, Square, Skull, Gem, KeyRound } from 'lucide-vue-next'
import { PERSONALITIES } from '../engine/ai/personality'
import { NEW_CARD_TYPES, addCollection, createCard, createOpponent, type NewCardClass } from './store'
import { createRecord } from './dungeonStore'
import { KIND_LABELS, type DungeonKind } from '../dungeon/data'

type Kind = 'card' | 'opponent' | 'collection' | DungeonKind
const KINDS: { kind: Kind; label: string; icon: unknown; placeholder: string; sep?: boolean }[] = [
  { kind: 'card', label: 'Nova Carta', icon: Layers, placeholder: 'Nome da carta' },
  { kind: 'opponent', label: 'Novo Oponente', icon: Swords, placeholder: 'Nome do oponente' },
  { kind: 'collection', label: 'Nova Coleção', icon: Library, placeholder: 'Nome da coleção' },
  { kind: 'dungeons', label: KIND_LABELS.dungeons.new, icon: Castle, placeholder: 'Nome da masmorra', sep: true },
  { kind: 'rooms', label: KIND_LABELS.rooms.new, icon: Square, placeholder: 'Nome da sala' },
  { kind: 'groups', label: KIND_LABELS.groups.new, icon: Skull, placeholder: 'Nome do grupo' },
  { kind: 'items', label: KIND_LABELS.items.new, icon: Gem, placeholder: 'Nome do item' },
  { kind: 'keys', label: KIND_LABELS.keys.new, icon: KeyRound, placeholder: 'Nome da chave (ex.: Ferro)' },
]
const ARCHETYPES = Object.values(PERSONALITIES).map(p => ({ value: p.id, label: p.display_name })).sort((a, b) => a.label.localeCompare(b.label))

const router = useRouter()
const open = ref(false)
const kind = ref<Kind | null>(null)
const name = ref('')
const cardClass = ref<NewCardClass>('CreatureCard')
const archetype = ref(PERSONALITIES.midrange ? 'midrange' : ARCHETYPES[0]?.value ?? '')
const error = ref('')
const root = ref<HTMLElement | null>(null)
const input = ref<HTMLInputElement | null>(null)

function toggle(): void { open.value = !open.value; if (!open.value) reset() }
function reset(): void { kind.value = null; name.value = ''; error.value = '' }
async function pick(k: Kind): Promise<void> {
  kind.value = k
  error.value = ''
  await nextTick()
  input.value?.focus()
}
function create(): void {
  if (!name.value.trim()) { error.value = 'Dê um nome.'; return }
  let to = ''
  if (kind.value === 'card') {
    const c = createCard(cardClass.value, name.value)
    if (c) to = `/jogos/card-brawl/mestre/cartas?id=${encodeURIComponent(c.id)}`
  } else if (kind.value === 'opponent') {
    const p = createOpponent(name.value, archetype.value)
    if (p) to = `/jogos/card-brawl/mestre/oponentes/${p.id}`
  } else if (kind.value === 'collection') {
    const id = addCollection(name.value)
    if (id !== null) to = `/jogos/card-brawl/mestre/colecoes/${id}`
  } else if (kind.value) {
    const rec = createRecord(kind.value, name.value)
    if (rec) to = `/jogos/card-brawl/mestre/masmorras/${kind.value}/${rec.id}`
  }
  if (!to) { error.value = 'Não foi possível criar.'; return }
  open.value = false
  reset()
  router.push(to)
}

// fecha ao clicar fora
const outside = (e: MouseEvent) => { if (open.value && root.value && !root.value.contains(e.target as Node)) { open.value = false; reset() } }
document.addEventListener('mousedown', outside)
onBeforeUnmount(() => document.removeEventListener('mousedown', outside))
</script>

<template>
  <div ref="root" class="mnew">
    <button class="cb-btn" :class="{ on: open }" title="Criar uma carta, um oponente, uma coleção ou um registro da Masmorra" @click="toggle"><Plus :size="15" /><span class="mnew-label">Novo</span></button>
    <div v-if="open" class="mnew-pop" @keydown.esc="toggle">
      <template v-if="!kind">
        <button v-for="k in KINDS" :key="k.kind" class="mnew-opt" :class="{ sep: k.sep }" @click="pick(k.kind)">
          <component :is="k.icon" :size="16" /> {{ k.label }}
        </button>
      </template>
      <form v-else class="mnew-form" @submit.prevent="create">
        <header>
          <b>{{ KINDS.find(k => k.kind === kind)!.label }}</b>
          <button type="button" class="mnew-x" title="Voltar" @click="reset"><X :size="14" /></button>
        </header>
        <label v-if="kind === 'card'" class="mf">
          <span class="mf-label">Tipo</span>
          <select v-model="cardClass">
            <option v-for="t in NEW_CARD_TYPES" :key="t.cls" :value="t.cls">{{ t.label }}</option>
          </select>
        </label>
        <label v-if="kind === 'opponent'" class="mf">
          <span class="mf-label">Arquétipo</span>
          <select v-model="archetype">
            <option v-for="a in ARCHETYPES" :key="a.value" :value="a.value">{{ a.label }}</option>
          </select>
        </label>
        <label class="mf">
          <span class="mf-label">Nome</span>
          <input ref="input" v-model="name" type="text" :placeholder="KINDS.find(k => k.kind === kind)!.placeholder" />
        </label>
        <small v-if="error" class="mnew-err">{{ error }}</small>
        <button type="submit" class="cb-btn primary" :disabled="!name.trim()"><Plus :size="14" /> Criar</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
.mnew { position: relative; display: inline-flex; }
.mnew-label { margin-left: 4px; }
.mnew-pop {
  position: absolute; top: calc(100% + 6px); right: 0; z-index: 50; min-width: 240px; padding: 8px;
  display: flex; flex-direction: column; gap: 4px;
  background: var(--panel); border: 1px solid var(--line-2); border-radius: 6px; color: var(--ink);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.45);
}
.mnew-opt {
  display: flex; align-items: center; gap: 8px; padding: 8px 10px; border: 0; border-radius: 6px;
  background: transparent; color: inherit; font: inherit; text-align: left; cursor: pointer;
}
.mnew-opt:hover { background: var(--line); }
.mnew-opt.sep { margin-top: 4px; border-top: 1px solid var(--line); border-radius: 0 0 6px 6px; padding-top: 10px; }
.mnew-form { display: flex; flex-direction: column; gap: 8px; }
.mnew-form header { display: flex; align-items: center; justify-content: space-between; }
.mnew-x { display: inline-flex; padding: 4px; border: 0; background: transparent; color: inherit; cursor: pointer; opacity: 0.7; }
.mnew-x:hover { opacity: 1; }
.mnew-err { color: #ff8a80; }
</style>
