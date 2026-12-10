<script setup>
// Custo em Orçamento: ícone do Orçamento + valor em verde + unidades entre parênteses, ex.: R$ 500 mil (5)
import MdiIcon from '../../../components/MdiIcon.vue'
import { fmtMoney, fmtUnits } from '../lib/money.js'
defineProps({ units: { type: Number, default: 0 }, plus: Boolean, size: { type: Number, default: 16 } })
</script>

<template>
  <span class="hp-cost" :title="fmtUnits(units)"><MdiIcon name="cash-multiple" :size="size" /><b>{{ plus && units > 0 ? '+' : '' }}{{ fmtMoney(units) }}</b> ({{ units }})</span>
</template>
