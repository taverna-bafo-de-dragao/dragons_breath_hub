<script setup>
import { ref, computed } from 'vue'
const BASE = { Tecnológica: 50, Parahumana: 220, Mutante: 0, Visitante: 130 }
const nat = ref('Parahumana')
const shift = ref(0)
const hue = computed(() => ((BASE[nat.value] + shift.value) % 360 + 360) % 360)
const color = computed(() => `hsl(${hue.value} 90% 55%)`)
const pos = computed(() => {
  // conic-gradient começa no topo e gira no sentido horário; o vermelho (0°) fica no topo
  const a = (hue.value - 90) * Math.PI / 180
  return { left: 77 + 60 * Math.cos(a) + 'px', top: 77 + 60 * Math.sin(a) + 'px', background: color.value }
})
</script>

<template>
  <div class="w-row" style="gap:28px;align-items:center">
    <div class="wheel" aria-hidden="true"><span class="dot" :style="pos"></span></div>
    <div style="flex:1;min-width:220px">
      <div class="w-row"><label>Natureza
        <select v-model="nat" @change="shift = 0"><option v-for="(_, k) in BASE" :key="k">{{ k }}</option></select></label></div>
      <div class="w-row"><label style="flex:1">Giro da matiz <input type="range" min="-180" max="180" v-model.number="shift" style="flex:1" /></label></div>
      <div class="w-row"><span class="swatch" :style="{ background: color, color }"></span>
        <span class="w-note">A cada novo Nível de Poder desbloqueado, o jogador pode girar a matiz da assinatura no círculo de cores.</span></div>
    </div>
  </div>
</template>
