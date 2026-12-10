<script setup lang="ts">
// Os 14 espaços de equipamento em grade 7×2 (Proteção, Armas, Extra). A moldura mostra a raridade;
// espaço vazio mostra o ícone padrão apagado. Clicar num espaço emite `select` (o gerenciador abre o
// editor do item). Com `tooltips` (Wiki), os detalhes do item flutuam ao lado do espaço no hover
// (ou com o foco, no teclado e no toque).
import { EQUIP_SECTIONS, EQUIP_SLOTS, EQUIP_TYPE, rarityOf, type Equipment, type EquipSlot, type Sheet } from './sheet'
import ItemCard from './ItemCard.vue'
import { imageUrl } from './images'

const props = defineProps<{ equipment: Equipment; selected?: string; tooltips?: boolean; owner?: Sheet }>()
const emit = defineEmits<{ select: [slotId: string] }>()

const sections = EQUIP_SECTIONS.map(s => ({ ...s, slots: EQUIP_SLOTS.filter(x => x.section === s.id) }))
const itemOf = (slot: EquipSlot) => props.equipment[slot.id] ?? null
/** Imagem do item, ou o ícone padrão do espaço. */
const imageOf = (slot: EquipSlot) => imageUrl(itemOf(slot)?.image) || imageUrl(slot.empty)
const typeOf = (slot: EquipSlot) => { const it = itemOf(slot); return it ? EQUIP_TYPE[it.type] ?? null : null }
/**
 * Lado do balão: à esquerda da grade (Wiki larga, grade à direita do stat block) ou à direita, quando
 * não há espaço à esquerda (celular, coluna estreita).
 */
function place(e: Event) {
  const cell = e.currentTarget as HTMLElement
  const grid = cell.parentElement?.getBoundingClientRect()
  if (!grid) return
  cell.dataset.side = grid.left >= 310 || window.innerWidth - grid.right < 310 ? 'left' : 'right'
}
function tip(slot: EquipSlot): string {
  const it = itemOf(slot)
  if (!it) return `${slot.label}: vazio`
  return [it.name.trim() || EQUIP_TYPE[it.type]?.label, EQUIP_TYPE[it.type]?.label, rarityOf(it.rarity).label].filter(Boolean).join(' · ')
}
</script>

<template>
  <div class="hs-eq">
    <section v-for="sec in sections" :key="sec.id" class="hs-eq-sect">
      <b class="hs-eq-h">{{ sec.label }}</b>
      <ul class="hs-eq-grid">
        <li v-for="slot in sec.slots" :key="slot.id" class="hs-eq-cell" @mouseenter="place" @focusin="place">
          <button type="button" class="hs-eq-slot" :class="[{ empty: !itemOf(slot), on: selected === slot.id }, itemOf(slot) ? 'r-' + itemOf(slot)!.rarity : '']"
            :style="itemOf(slot) && rarityOf(itemOf(slot)!.rarity).color ? { '--rar': rarityOf(itemOf(slot)!.rarity).color } : undefined"
            :title="tooltips ? undefined : tip(slot)" :aria-label="tip(slot)" :aria-pressed="selected === slot.id" @click="emit('select', slot.id)">
            <img v-if="imageOf(slot)" :src="imageOf(slot)" alt="" />
          </button>
          <div v-if="tooltips && itemOf(slot) && owner" class="hs-eq-detail card" role="tooltip">
            <ItemCard :item="itemOf(slot)!" :owner="owner" :slot-label="slot.label" />
          </div>
          <div v-else-if="tooltips" class="hs-eq-detail" role="tooltip">
            <img :src="imageOf(slot)" alt="" />
            <div>
              <small>{{ slot.label }}</small>
              <template v-if="itemOf(slot)">
                <b>{{ itemOf(slot)!.name.trim() || typeOf(slot)?.label }}</b>
                <span class="hs-eq-type"><img v-if="typeOf(slot)" :src="imageUrl(typeOf(slot)!.icon)" alt="" />{{ typeOf(slot)?.label }}</span>
                <span class="hs-eq-rar" :style="rarityOf(itemOf(slot)!.rarity).color ? { color: rarityOf(itemOf(slot)!.rarity).color } : undefined">{{ rarityOf(itemOf(slot)!.rarity).label }}</span>
              </template>
              <b v-else>Vazio</b>
            </div>
          </div>
        </li>
      </ul>
    </section>
  </div>
</template>
