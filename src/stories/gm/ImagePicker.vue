<script setup lang="ts">
// Seletor de imagem em grade (token, splash art, classe, raça, divindade, antecedente), com busca e
// grupos. Abre como diálogo modal; Esc ou clique fora fecha.
import { computed, onMounted, ref } from 'vue'
import { Ban, Search, X } from 'lucide-vue-next'
import { ICON_TABS, imagesOf, resolveImage, setOf, type ImageOption, type ImageSetId } from '../images'

const props = defineProps<{ set: ImageSetId; current: string }>()
const emit = defineEmits<{ pick: [option: ImageOption | null]; close: [] }>()

const dialog = ref<HTMLDialogElement | null>(null)
const query = ref('')
// traços, ações e magias escolhem de qualquer pasta de ícones (Talentos, Ações, Magias, Genéricos), em abas;
// abre na aba do ícone atual ou na do tipo pedido
const tabbed = computed(() => ICON_TABS.some(t => t.id === props.set))
const currentKey = computed(() => resolveImage(props.current))
const initialTab = (): ImageSetId => ICON_TABS.find(t => currentKey.value.startsWith(setOf(t.id).dir + '/'))?.id ?? props.set
const tab = ref<ImageSetId>(initialTab())
const active = computed<ImageSetId>(() => (tabbed.value ? tab.value : props.set))
const meta = computed(() => setOf(active.value))
/** Imagens de equipamento: só a imagem na grade (o nome do arquivo não ajuda; fica na dica). */
const bare = computed(() => active.value.startsWith('equip:'))
const all = computed(() => imagesOf(active.value))
const groups = computed(() => {
  const q = query.value.trim().toLowerCase()
  const list = q ? all.value.filter(o => o.label.toLowerCase().includes(q) || o.key.toLowerCase().includes(q)) : all.value
  const out: { name: string; items: ImageOption[] }[] = []
  for (const o of list) {
    const last = out[out.length - 1]
    if (last && last.name === o.group) last.items.push(o)
    else out.push({ name: o.group, items: [o] })
  }
  return out
})

onMounted(() => dialog.value?.showModal())
const choose = (o: ImageOption | null) => { emit('pick', o); emit('close') }
const backdrop = (e: MouseEvent) => { if (e.target === dialog.value) emit('close') }
</script>

<template>
  <dialog ref="dialog" class="hs-picker" :aria-label="`Escolher ${meta.label}`" @close="emit('close')" @click="backdrop">
    <div class="hs-picker-box">
      <header class="hs-picker-head">
        <h2>{{ tabbed ? 'Ícone' : meta.label }}</h2>
        <div class="hs-search">
          <Search :size="15" />
          <input v-model="query" type="search" placeholder="Buscar" aria-label="Buscar imagem" autofocus />
        </div>
        <button class="btn ghost sm icon" aria-label="Fechar" @click="emit('close')"><X :size="16" /></button>
      </header>

      <div v-if="tabbed" class="hs-tabs hs-picker-tabs" role="tablist" aria-label="Pasta de ícones">
        <button v-for="t in ICON_TABS" :key="t.id" type="button" role="tab" :class="{ on: tab === t.id }" :aria-selected="tab === t.id" @click="tab = t.id">{{ t.label }} <small>{{ imagesOf(t.id).length }}</small></button>
      </div>
      <div class="hs-picker-body">
        <p v-if="!all.length" class="hs-empty">
          Nenhuma imagem ainda. Coloque arquivos .png, .jpg ou .webp em <code>src/stories/img/{{ meta.dir }}/</code> e elas aparecem aqui.
        </p>
        <p v-else-if="!groups.length" class="hs-empty">Nada encontrado para "{{ query }}".</p>
        <div class="hs-grid" :class="[meta.shape, { bare }]">
          <button type="button" class="hs-tile none" :class="{ on: !current }" aria-label="Nenhum" title="Nenhum" @click="choose(null)">
            <span class="hs-tile-img"><Ban :size="28" /></span>
            <span v-if="!bare" class="hs-tile-label">Nenhum</span>
          </button>
        </div>
        <section v-for="g in groups" :key="g.name">
          <h3 v-if="g.name">{{ g.name }}</h3>
          <div class="hs-grid" :class="[meta.shape, { bare }]">
            <button v-for="o in g.items" :key="o.key" type="button" class="hs-tile" :class="{ on: o.key === currentKey }" :title="o.label" :aria-label="o.label" @click="choose(o)">
              <span class="hs-tile-img"><img :src="o.url" :alt="''" loading="lazy" /></span>
              <span v-if="!bare" class="hs-tile-label">{{ o.label }}</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  </dialog>
</template>
