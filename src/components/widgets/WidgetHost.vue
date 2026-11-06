<script setup>
// Ferramentas de mesa embutidas no texto (:::widget nome). As genéricas (d20) ficam aqui;
// cada universo acrescenta as suas em `widgets` (veja universes/*/index.js).
import { computed } from 'vue'
import { U } from '../../core/universe.js'
import Vantagem from './WVantagem.vue'
import Modificador from './WModificador.vue'
import Salto from './WSalto.vue'
import Iniciativa from './WIniciativa.vue'
import Ataque from './WAtaque.vue'
import Estabilizacao from './WEstabilizacao.vue'
import Concentracao from './WConcentracao.vue'

const props = defineProps({ name: String })
const COMMON = {
  vantagem: [Vantagem, 'Simulador de Vantagem'], modificador: [Modificador, 'Calculadora de modificador'],
  salto: [Salto, 'Calculadora de salto'], iniciativa: [Iniciativa, 'Rastreador de iniciativa'], ataque: [Ataque, 'Jogada de ataque'],
  estabilizacao: [Estabilizacao, 'Testes contra a morte'], concentracao: [Concentracao, 'CD de Concentração']
}
const w = computed(() => U()?.widgets?.[props.name] || COMMON[props.name])
</script>

<template>
  <section v-if="w" class="widget" :data-label="w[1]">
    <div class="widget-title">◆ {{ w[1] }}</div>
    <component :is="w[0]" />
  </section>
</template>
