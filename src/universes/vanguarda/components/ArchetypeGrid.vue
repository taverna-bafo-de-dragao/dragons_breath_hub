<script setup>
defineProps({ node: Object })
import { archetypes } from '../lib/book.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import { archetypeIcon } from '../lib/iconmap.js'
const ACC = ['amarelo', 'vermelho', 'azul', 'violeta', 'verde', 'ciano']
</script>

<template>
  <div class="img-grid">
    <RouterLink v-for="(a, i) in archetypes" :key="a.id" :to="'/vanguarda/arquetipos/' + a.id" class="img-card" :class="'ac-' + ACC[i % ACC.length]">
      <img v-if="a.img" :src="'./img/vanguarda/' + a.img" :alt="a.name" loading="lazy" />
      <span v-else class="noimg"><MdiIcon :name="archetypeIcon(a.name)" :size="96" /></span>
      <span class="tag">{{ a.ficha['Matriz de Vitalidade'] }} · {{ a.specs.length }} Especializações</span>
      <span class="lbl"><span class="card-ic"><MdiIcon :name="archetypeIcon(a.name)" :size="22" /></span><b>{{ a.name }}</b><span>{{ a.ficha['Parâmetro principal'] }}</span></span>
    </RouterLink>
  </div>
</template>
