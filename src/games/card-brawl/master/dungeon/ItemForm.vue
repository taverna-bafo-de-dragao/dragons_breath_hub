<script setup lang="ts">
// Formulário de um Item: pickup do pixelfx (com prévia na lateral), cor, efeito, valor e peso.
import { computed, watch } from 'vue'
import { Gem } from 'lucide-vue-next'
import { PICKUP_IDS } from '../../play/pixelfx'
import { ITEM_EFFECTS, TIMING_LABELS, type ItemDef, type ItemEffect, type KeyTypeDef } from '../../dungeon/data'
import { currentRecord, recordIds } from '../dungeonStore'
import { master } from '../store'

const props = defineProps<{ rec: ItemDef }>()
const it = props.rec
const effects = Object.entries(ITEM_EFFECTS).map(([k, e]) => ({ value: k as ItemEffect, label: e.label }))
const effect = computed(() => ITEM_EFFECTS[it.effect])
const keys = computed(() => { void master.dungeons.keys; return recordIds('keys').map(id => currentRecord<KeyTypeDef>('keys', id)!).sort((a, b) => a.order - b.order) })
const pickupLabel = (id: string) => id.replace(/^pickups\//, '').replace(/-/g, ' ')
// trocar o efeito sugere o pickup e a cor dele (a chave pega a cor do tipo)
watch(() => it.effect, e => {
  const def = ITEM_EFFECTS[e]
  if (def) it.pickup = def.pickup
  if (e === 'key' && !it.key) it.key = keys.value[0]?.id ?? null
})
watch(() => it.key, k => { if (it.effect === 'key' && k) it.tint = currentRecord<KeyTypeDef>('keys', k)?.color ?? it.tint })
</script>

<template>
  <section class="mst-box">
    <h3><Gem :size="18" /> Item</h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Nome</span><input v-model="it.name" type="text" /></label>
      <label class="mf"><span class="mf-label">Efeito</span>
        <select v-model="it.effect"><option v-for="e in effects" :key="e.value" :value="e.value">{{ e.label }}</option></select>
      </label>
      <label v-if="effect?.value === 'number'" class="mf"><span class="mf-label">Valor <small>· {{ effect.unit }}</small></span><input v-model.number="it.value" type="number" min="1" max="9999" /></label>
      <label v-if="effect?.value === 'key'" class="mf"><span class="mf-label">Tipo de chave</span>
        <select v-model="it.key"><option v-for="k in keys" :key="k.id" :value="k.id">{{ k.name }}</option></select>
      </label>
      <label class="mf"><span class="mf-label">Momento</span><input type="text" :value="effect ? TIMING_LABELS[effect.timing] : ''" disabled /></label>
      <label class="mf"><span class="mf-label">Peso <small>· quando a Masmorra não tem tabela própria</small></span><input v-model.number="it.weight" type="number" min="0.1" step="0.5" /></label>
      <label class="mf"><span class="mf-label">Pickup <small>· animação do pixelfx</small></span>
        <select v-model="it.pickup"><option v-for="p in PICKUP_IDS" :key="p" :value="p">{{ pickupLabel(p) }}</option></select>
      </label>
      <label class="mf"><span class="mf-label">Cor <small>· vazio = a do efeito</small></span>
        <span class="dg-color">
          <input type="color" :value="it.tint ?? '#ffffff'" @input="it.tint = ($event.target as HTMLInputElement).value" />
          <input type="text" :value="it.tint ?? ''" placeholder="Nenhuma" @change="it.tint = ($event.target as HTMLInputElement).value.trim() || null" />
        </span>
      </label>
    </div>
    <p v-if="it.effect === 'energy'" class="ms-note">O elemento é sorteado quando o jogador pega o cristal, e a cor dele acompanha o elemento.</p>
  </section>
</template>
