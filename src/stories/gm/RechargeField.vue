<script setup lang="ts">
// Campo de recarga (Recursos, habilidades da ficha, características/ações/magias dos itens): sem
// recarga, descanso curto, descanso longo ou Cargas — esta com o número de cargas ao lado. Altera o
// objeto recebido (campos `recharge` e `charges`).
import { RECHARGES, type Recharge } from '../sheet'

const props = defineProps<{ target: { recharge?: Recharge; charges?: number | null }; label?: string }>()
function setCharges(v: string) {
  const n = Math.trunc(Number(v))
  props.target.charges = v.trim() === '' || !Number.isFinite(n) ? null : Math.max(0, n)
}
</script>

<template>
  <span class="hs-rcf">
    <label>
      <span>{{ label ?? 'Recarga' }}</span>
      <select :value="target.recharge ?? ''" @change="target.recharge = ($event.target as HTMLSelectElement).value as Recharge">
        <option v-for="x in RECHARGES" :key="x.id" :value="x.id">{{ x.label }}</option>
      </select>
    </label>
    <label v-if="target.recharge === 'cargas'" class="hs-rcf-n">
      <span>Cargas</span>
      <input :value="target.charges ?? ''" type="number" min="0" placeholder="0" @input="setCharges(($event.target as HTMLInputElement).value)" />
    </label>
  </span>
</template>
