<script setup lang="ts">
// Equipamento na Wiki (só leitura): a grade, com a ficha de cada item flutuando no hover do espaço.
import EquipGrid from './EquipGrid.vue'
import type { Sheet } from './sheet'

defineProps<{ sheet: Sheet }>()
</script>

<template>
  <div class="hs-eqv">
    <EquipGrid :equipment="sheet.equipment" :owner="sheet" tooltips />
  </div>
</template>
