<script setup lang="ts">
// Equipamento no formulário da ficha: a grade 7×2 e, para o espaço escolhido, nome, tipo, raridade,
// imagem e a ficha do item (ItemSheetForm), com a prévia calculada (ItemCard). Altera o rascunho da
// ficha recebida (gravado junto com a página).
import { computed, ref } from 'vue'
import { ImagePlus, Plus, Trash2 } from 'lucide-vue-next'
import EquipGrid from '../EquipGrid.vue'
import ItemCard from '../ItemCard.vue'
import ImagePicker from './ImagePicker.vue'
import ItemSheetForm from './ItemSheetForm.vue'
import { EQUIP_SLOTS, EQUIP_TYPE, RARITIES, blankItem, rarityOf, typeDefaults, type Sheet } from '../sheet'
import { imageUrl, type ImageOption, type ImageSetId } from '../images'

const props = defineProps<{ sheet: Sheet }>()
const selected = ref(EQUIP_SLOTS[0].id)
const slot = computed(() => EQUIP_SLOTS.find(s => s.id === selected.value)!)
const item = computed(() => props.sheet.equipment[selected.value] ?? null)
const type = computed(() => (item.value ? EQUIP_TYPE[item.value.type] : null))
const typeOptions = computed(() => slot.value.types.map(id => EQUIP_TYPE[id]).filter(Boolean))

const equip = () => { props.sheet.equipment[selected.value] = blankItem(slot.value) }
const unequip = () => { props.sheet.equipment[selected.value] = null }
/**
 * Trocar o tipo traz os dados do novo tipo (dano, propriedades, CA) da tabela do Livro do Jogador e
 * apaga a imagem se ela era de outra pasta. Encantamento, bônus e o resto da ficha ficam.
 */
function setType(id: string) {
  const it = item.value
  if (!it) return
  const dir = EQUIP_TYPE[id]?.dir
  if (it.image && dir && !it.image.startsWith(`dnd/equipment/${dir}/`)) it.image = ''
  it.type = id
  Object.assign(it, typeDefaults(id))
}

const picking = ref(false)
const pickSet = computed<ImageSetId | null>(() => (type.value ? `equip:${type.value.dir}` : null))
function onPick(o: ImageOption | null) {
  const it = item.value
  if (!it) return
  it.image = o?.key ?? ''
  if (o && !it.name.trim()) it.name = o.label
}
</script>

<template>
  <div class="hs-eqf">
    <EquipGrid :equipment="sheet.equipment" :selected="selected" @select="selected = $event" />

    <div class="hs-eqf-panel">
      <header>
        <b>{{ slot.label }}</b>
        <button v-if="item" type="button" class="btn ghost sm" @click="unequip"><Trash2 :size="14" /> Remover</button>
      </header>
      <template v-if="item">
        <div class="hs-eqf-row">
          <button type="button" class="hs-eqf-img" :class="'r-' + item.rarity" :style="rarityOf(item.rarity).color ? { '--rar': rarityOf(item.rarity).color } : undefined"
            :aria-label="`Escolher imagem (${type?.label})`" title="Escolher imagem" @click="picking = true">
            <img v-if="imageUrl(item.image) || imageUrl(slot.empty)" :src="imageUrl(item.image) || imageUrl(slot.empty)" alt="" :class="{ fallback: !imageUrl(item.image) }" />
            <ImagePlus class="hs-eqf-plus" :size="16" />
          </button>
          <label class="grow"><span>Nome</span><input v-model="item.name" type="text" :placeholder="type?.label" /></label>
        </div>
        <div class="hs-fields">
          <label class="grow">
            <span>Tipo</span>
            <span class="hs-inline">
              <img v-if="type" class="hs-eqf-typeic" :src="imageUrl(type.icon)" alt="" />
              <select :value="item.type" :disabled="typeOptions.length < 2" @change="setType(($event.target as HTMLSelectElement).value)">
                <option v-for="t in typeOptions" :key="t.id" :value="t.id">{{ t.label }}</option>
              </select>
            </span>
          </label>
          <label class="grow">
            <span>Raridade</span>
            <select v-model="item.rarity" :style="rarityOf(item.rarity).color ? { borderColor: rarityOf(item.rarity).color } : undefined">
              <option v-for="r in RARITIES" :key="r.id" :value="r.id">{{ r.label }}</option>
            </select>
          </label>
        </div>
        <ItemSheetForm :item="item" :owner="sheet" />
        <p class="hs-sf-h">Prévia</p>
        <ItemCard :item="item" :owner="sheet" :slot-label="slot.label" />
      </template>
      <div v-else class="hs-eqf-empty">
        <p class="hs-meta">Espaço vazio.</p>
        <button type="button" class="btn sm" @click="equip"><Plus :size="14" /> Equipar</button>
      </div>
    </div>

    <ImagePicker v-if="picking && pickSet" :set="pickSet" :current="item?.image ?? ''" @pick="onPick" @close="picking = false" />
  </div>
</template>
