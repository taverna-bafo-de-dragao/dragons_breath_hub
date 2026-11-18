<script setup lang="ts">
// Página do Mestre · Masmorras (#/jogos/card-brawl/mestre/masmorras/:kind?/:id?): os registros do
// modo Masmorra (docs/MASMORRA.md, seção 6) — Masmorras, Salas, Grupos de Inimigos, Itens e Tipos de
// chave. "Salvar" guarda nesta sessão; o patch leva tudo para data/dungeons.json.
import { computed, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Search, Save, FileDown, Undo2, AlertTriangle, CircleX, ArrowLeft, Trash2, Castle, Square, Skull, Gem, KeyRound, Plus } from 'lucide-vue-next'
import { loadWiki, wiki } from '../data.js'
import { ELEMENT_LABELS } from '../engine/enums'
import SpriteAnim from '../SpriteAnim.vue'
import {
  DUNGEON_KINDS, ITEM_EFFECTS, KIND_LABELS, TIMING_LABELS, roomShape,
  type DungeonDef, type DungeonKind, type DungeonRecord, type EnemyGroupDef, type ItemDef, type KeyTypeDef, type RoomDef,
} from '../dungeon/data'
import {
  createRecord, currentRecord, dungeonContext, isRecordChanged, isRecordNew, originalRecord, recordDraft, recordIds, recordUsers,
  removeRecord, removedRecords, revertRecord, saveRecord, validateRecord,
} from './dungeonStore'
import { applyPatchNow, changedCount, diff, master } from './store'
import { fitSprite } from './roster'
import '../play/play.css'
import '../play/meta.css'
import './master.css'
import CreateMenu from './CreateMenu.vue'
import PixelFxPreview from './PixelFxPreview.vue'
import RoomPreview from './dungeon/RoomPreview.vue'
import DungeonForm from './dungeon/DungeonForm.vue'
import RoomForm from './dungeon/RoomForm.vue'
import GroupForm from './dungeon/GroupForm.vue'
import ItemForm from './dungeon/ItemForm.vue'
import KeyForm from './dungeon/KeyForm.vue'
import MapPreview from './dungeon/MapPreview.vue'

const route = useRoute()
const router = useRouter()
const ready = ref(false)
onMounted(async () => {
  document.title = 'Card Brawl Tactics · Mestre · Masmorras'
  await loadWiki()
  ready.value = true
})

const ICONS: Record<DungeonKind, unknown> = { dungeons: Castle, rooms: Square, groups: Skull, items: Gem, keys: KeyRound }
const FORMS: Record<DungeonKind, unknown> = { dungeons: DungeonForm, rooms: RoomForm, groups: GroupForm, items: ItemForm, keys: KeyForm }
const kind = computed<DungeonKind>(() => (DUNGEON_KINDS.includes(route.params.kind as DungeonKind) ? route.params.kind as DungeonKind : 'dungeons'))
const id = computed(() => String(route.params.id ?? ''))
const base = (k: DungeonKind, i = '') => `/jogos/card-brawl/mestre/masmorras/${k}${i ? '/' + i : ''}`

// --- lista -------------------------------------------------------------------------------------
const q = ref('')
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const countOf = (k: DungeonKind) => { void master.dungeons[k]; return recordIds(k).length }
const list = computed(() => {
  void Object.keys(master.dungeons[kind.value]).length
  const needle = norm(q.value.trim())
  return recordIds(kind.value).map(i => currentRecord(kind.value, i)!).filter(Boolean)
    .filter(r => !needle || norm(r.name).includes(needle) || r.id.includes(needle))
    .sort((a, b) => kind.value === 'keys' ? (a as KeyTypeDef).order - (b as KeyTypeDef).order : a.name.localeCompare(b.name))
})
const removed = computed(() => { void master.dungeons[kind.value]; return removedRecords(kind.value).map(i => originalRecord(kind.value, i)!).filter(Boolean) })

/** Uma linha de resumo de cada registro, na lista. */
function summary(k: DungeonKind, r: DungeonRecord): string {
  switch (k) {
    case 'dungeons': { const m = r as DungeonDef; return `${m.rooms_min}–${m.rooms_max} salas · ${ELEMENT_LABELS[m.element]}` }
    case 'rooms': { const s = r as RoomDef; return `${roomShape(s.shape)?.label ?? '?'} · raio ${s.radius_min}–${s.radius_max}` }
    case 'groups': { const g = r as EnemyGroupDef; return `${g.hp} PV · nível ${g.level} · ${g.cards.length ? g.cards.length + ' cartas fixas' : 'das coleções'}` }
    case 'items': { const it = r as ItemDef; const e = ITEM_EFFECTS[it.effect]; return `${e?.label ?? it.effect}${e?.value === 'number' ? ' ' + it.value : ''} · ${e ? TIMING_LABELS[e.timing].toLowerCase() : ''}` }
    case 'keys': return (r as KeyTypeDef).color
  }
}

// --- edição ------------------------------------------------------------------------------------
const draft = ref<DungeonRecord | null>(null)
/** O tipo do rascunho aberto (a rota muda antes de o rascunho ser trocado). */
const dk = ref<DungeonKind>('dungeons')
const message = ref('')
const dirty = computed(() => !!draft.value && JSON.stringify(draft.value) !== JSON.stringify(currentRecord(dk.value, draft.value.id)))
function load(): void {
  dk.value = kind.value
  draft.value = id.value ? recordDraft(kind.value, id.value) : null
  message.value = ''
}
watch(() => `${kind.value}/${id.value}`, (now, before) => {
  if (draft.value && dirty.value && !confirm('Descartar as mudanças não salvas?')) {
    const [k, i] = (before ?? '').split('/')
    router.replace(base(k as DungeonKind, i))
    return
  }
  load()
}, { immediate: true })
const open = (i: string) => router.push(base(kind.value, i))
const close = () => router.push(base(kind.value))

const issues = computed(() => (draft.value ? validateRecord(dk.value, draft.value) : []))
const errors = computed(() => issues.value.filter(i => i.level === 'erro'))
function save(): void {
  if (!draft.value) return
  if (errors.value.length) { message.value = 'Corrija os erros antes de salvar.'; return }
  const saved = saveRecord(dk.value, draft.value)
  draft.value = recordDraft(dk.value, saved.id)
  message.value = isRecordChanged(dk.value, saved.id) ? 'Salvo nesta sessão. Aplique o patch para gravar.' : 'Igual ao original: nada a salvar.'
}
function revert(): void {
  if (!draft.value || !confirm('Voltar ao original?')) return
  revertRecord(dk.value, draft.value.id)
  load()
  message.value = 'Restaurado.'
}
const users = computed(() => (draft.value ? recordUsers(dk.value, draft.value.id) : []))
function remove(): void {
  if (!draft.value) return
  const what = `${KIND_LABELS[dk.value].one} ${draft.value.name}`
  if (users.value.length && !confirm(`${what} ainda é usado(a) por: ${users.value.join(', ')}. Remover mesmo assim?`)) return
  if (!users.value.length && !confirm(isRecordNew(dk.value, draft.value.id) ? `Remover ${what}?` : `Remover ${what}? Sai do arquivo quando o patch for aplicado.`)) return
  removeRecord(dk.value, draft.value.id)
  draft.value = null
  close()
}
function restore(i: string): void { revertRecord(kind.value, i); open(i) }
function create(): void {
  const name = prompt(`Nome: ${KIND_LABELS[kind.value].new}`)
  const rec = name ? createRecord(kind.value, name) : null
  if (rec) open(rec.id)
}

const changes = computed(() => {
  if (!draft.value) return []
  const o = originalRecord(dk.value, draft.value.id)
  return o ? diff(o, draft.value) : []
})
const showVal = (v: unknown) => (v === undefined ? '—' : typeof v === 'object' ? JSON.stringify(v) : String(v))

// prévias da lateral
const sprite = (cardId: string | null) => (ready.value && cardId ? (wiki.byId as Record<string, any>)[cardId]?.sprite ?? null : null)
const asRoom = computed(() => draft.value as RoomDef)
const asItem = computed(() => draft.value as ItemDef)
const asGroup = computed(() => draft.value as EnemyGroupDef)
const asKey = computed(() => draft.value as KeyTypeDef)
const asDungeon = computed(() => draft.value as DungeonDef)
/** Os registros em uso, para a prévia do mapa (refeita quando algo é salvo). */
const previewData = computed(() => { void JSON.stringify(master.dungeons); return dungeonContext().data })
const lockTotal = computed(() => (dk.value === 'dungeons' && draft.value ? Object.values(asDungeon.value.locks).reduce((n, v) => n + (Number(v) || 0), 0) : 0))

const pending = computed(() => { void master.dungeons; return changedCount() })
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
          <h1>Masmorras</h1>
          <CreateMenu />
          <button class="cb-btn primary" :disabled="!pending" @click="patch"><FileDown :size="15" /> Patch ({{ pending }})</button>
        </header>
        <nav class="dg-tabs">
          <button v-for="k in DUNGEON_KINDS" :key="k" :class="{ on: k === kind }" @click="router.push(base(k))">
            <component :is="ICONS[k]" :size="15" /> {{ KIND_LABELS[k].many }} <small>{{ countOf(k) }}</small>
          </button>
        </nav>
        <label class="cbx-search"><Search :size="15" /><input v-model="q" type="search" :placeholder="'Buscar em ' + KIND_LABELS[kind].many.toLowerCase() + '…'" /></label>
        <button class="cb-btn dg-new" @click="create"><Plus :size="14" /> {{ KIND_LABELS[kind].new }}</button>
        <ul class="mst-items">
          <li v-for="r in list" :key="r.id">
            <button :class="{ on: r.id === draft?.id, changed: isRecordChanged(kind, r.id) }" @click="open(r.id)">
              <span><b><i v-if="kind === 'keys'" class="dg-dot" :style="{ background: (r as KeyTypeDef).color }"></i>{{ r.name }}</b><small>{{ summary(kind, r) }}</small></span>
            </button>
          </li>
        </ul>
        <div v-if="removed.length" class="dg-removed">
          <small>Removidos (saem no patch)</small>
          <button v-for="r in removed" :key="r.id" class="cb-btn ghost" title="Desfazer a remoção" @click="restore(r.id)"><Undo2 :size="13" /> {{ r.name }}</button>
        </div>
      </aside>

      <main v-if="!draft" class="mst-edit mst-empty">
        <div class="dg-intro">
          <component :is="ICONS[kind]" :size="42" />
          <h2>{{ KIND_LABELS[kind].many }}</h2>
          <p v-if="kind === 'dungeons'">Cada Masmorra define o tamanho do mapa, as portas trancadas, as tabelas de sorteio, o chefe e a recompensa.</p>
          <p v-else-if="kind === 'rooms'">Cada Sala tem a forma de uma área de efeito (Quadrado, Círculo, Cone ou Cruz) e o que ela pode esconder.</p>
          <p v-else-if="kind === 'groups'">Grupos de Inimigos são criaturas sem invocador: baralho de até 10 cartas, pouco PV e, por padrão, não dão carta.</p>
          <p v-else-if="kind === 'items'">Itens são pickups do pixelfx com um efeito: cura, chave, bônus de PV ou EXP, energia ou moedas.</p>
          <p v-else>Os tipos de chave das portas trancadas, com a cor e a ordem das camadas.</p>
          <small>Escolha um registro na lista ou crie um novo.</small>
        </div>
      </main>

      <main v-else class="mst-edit">
        <header class="mst-bar">
          <button class="cb-btn ghost" title="Voltar à lista" @click="close"><ArrowLeft :size="15" /></button>
          <div>
            <h2>{{ draft.name || '(sem nome)' }}</h2>
            <small><code>{{ draft.id }}</code> · {{ KIND_LABELS[dk].one }}<template v-if="isRecordNew(dk, draft.id)"> · novo</template></small>
          </div>
          <span v-if="message" class="ms-notice">{{ message }}</span>
          <button class="cb-btn" title="Remover" @click="remove"><Trash2 :size="15" /> Remover</button>
          <button v-if="!isRecordNew(dk, draft.id)" class="cb-btn" :disabled="!isRecordChanged(dk, draft.id)" @click="revert"><Undo2 :size="15" /> Original</button>
          <button class="cb-btn primary" :disabled="!dirty || !!errors.length" @click="save"><Save :size="15" /> Salvar</button>
        </header>

        <div class="mst-cols">
          <div class="mst-form">
            <component :is="FORMS[dk]" :key="dk + '/' + draft.id" :rec="draft" />
          </div>

          <aside class="mst-side">
            <section class="mst-box dg-preview">
              <template v-if="dk === 'rooms'">
                <div class="dg-rooms">
                  <RoomPreview :shape="asRoom.shape" :radius="asRoom.radius_min" :size="130" />
                  <RoomPreview v-if="asRoom.radius_max !== asRoom.radius_min" :shape="asRoom.shape" :radius="asRoom.radius_max" :size="130" />
                </div>
                <small>Raio {{ asRoom.radius_min }}<template v-if="asRoom.radius_max !== asRoom.radius_min"> e {{ asRoom.radius_max }}</template></small>
              </template>
              <template v-else-if="dk === 'items'">
                <PixelFxPreview :id="asItem.pickup" :tint="asItem.tint" :size="150" />
                <b>{{ asItem.name }}</b>
                <small>{{ ITEM_EFFECTS[asItem.effect]?.label }} · {{ ITEM_EFFECTS[asItem.effect] ? TIMING_LABELS[ITEM_EFFECTS[asItem.effect].timing] : '' }}</small>
              </template>
              <template v-else-if="dk === 'groups'">
                <div class="op-face mo-face"><SpriteAnim v-if="sprite(asGroup.avatar)" :sprite="sprite(asGroup.avatar)" :scale="fitSprite(sprite(asGroup.avatar), 96)" /></div>
                <b>{{ asGroup.name }}</b>
                <small>{{ asGroup.hp }} PV · nível {{ asGroup.level }} · {{ asGroup.gives_card ? 'dá carta' : 'não dá carta' }}</small>
              </template>
              <template v-else-if="dk === 'keys'">
                <span class="dg-door" :style="{ background: asKey.color }"><KeyRound :size="30" /></span>
                <b>{{ asKey.name }}</b><small>Camada {{ asKey.order }}</small>
              </template>
              <template v-else>
                <Castle :size="40" />
                <b>{{ asDungeon.name }}</b>
                <small>{{ asDungeon.rooms_min }} a {{ asDungeon.rooms_max }} salas · {{ lockTotal }} porta(s) trancada(s) · até {{ asDungeon.groups_max }} grupo(s), {{ asDungeon.summoners_max }} invocador(es) e {{ asDungeon.items_max }} item(ns)</small>
              </template>
            </section>

            <MapPreview v-if="dk === 'dungeons' && !errors.length" :dungeon="asDungeon" :data="previewData" />

            <section v-if="issues.length" class="mst-box">
              <h3><AlertTriangle :size="18" /> Regras</h3>
              <ul class="mst-issues">
                <li v-for="i in issues" :key="i.text" :class="i.level"><component :is="i.level === 'erro' ? CircleX : AlertTriangle" :size="14" /> {{ i.text }}</li>
              </ul>
            </section>

            <section v-if="users.length" class="mst-box">
              <h3>Usado por</h3>
              <ul class="mst-diff"><li v-for="u in users" :key="u">{{ u }}</li></ul>
            </section>

            <section v-if="changes.length" class="mst-box">
              <h3>Diferenças do original</h3>
              <ul class="mst-diff">
                <li v-for="c in changes" :key="c.path"><code>{{ c.path }}</code>: {{ showVal(c.before) }} → <b>{{ showVal(c.after) }}</b></li>
              </ul>
            </section>
          </aside>
        </div>
      </main>
    </template>
  </div>
</template>

<style scoped>
.dg-tabs { display: flex; flex-direction: column; gap: 2px; }
.dg-tabs button { display: flex; align-items: center; gap: 8px; padding: 6px 8px; background: none; border: 0; border-left: 3px solid transparent; color: var(--ink-2); font: 600 13px var(--font-ui); cursor: pointer; text-align: left; }
.dg-tabs button small { margin-left: auto; color: var(--ink-3); }
.dg-tabs button.on { background: var(--panel); border-left-color: var(--cb); color: var(--ink); }
.dg-new { justify-content: center; }
.dg-removed { display: flex; flex-direction: column; gap: 4px; border-top: 1px solid var(--line); padding-top: 8px; }
.dg-removed small { font: 600 11px var(--font-ui); color: var(--ink-3); text-transform: uppercase; letter-spacing: 1px; }
.dg-intro { max-width: 460px; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 8px; color: var(--ink-3); }
.dg-intro h2 { font: 34px/1 var(--font-display); margin: 0; color: var(--ink); }
.dg-intro p { margin: 0; font: 500 14px/1.5 var(--font-ui); color: var(--ink-2); }
.dg-preview { display: flex; flex-direction: column; align-items: center; gap: 6px; text-align: center; }
.dg-preview b { font: 22px/1 var(--font-display); color: var(--ink); letter-spacing: .6px; }
.dg-preview small { font: 500 12px var(--font-ui); color: var(--ink-3); }
.dg-rooms { display: flex; gap: 8px; flex-wrap: wrap; justify-content: center; }
.dg-door { width: 64px; height: 84px; display: grid; place-items: center; border: 3px solid #000; border-radius: 30px 30px 2px 2px; color: #000; }
</style>
