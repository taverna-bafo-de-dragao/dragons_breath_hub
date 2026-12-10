<script setup>
defineProps({ node: Object })
import { archetypes } from '../lib/book.js'
import { archetypeIcon } from '../lib/iconmap.js'
import MdiIcon from '../../../components/MdiIcon.vue'
const ACC = ['ferrugem', 'sangue', 'osso', 'bile', 'aco', 'ambar']
</script>

<template>
  <div class="img-grid deso-arch-grid">
    <RouterLink v-for="(a, i) in archetypes" :key="a.id" :to="'/desolacao/arquetipos/' + a.id" class="img-card" :class="'ac-' + ACC[i % ACC.length]">
      <img v-if="a.img" :src="'./img/desolation/' + a.img" :alt="a.name" loading="lazy" />
      <span class="tag">{{ a.ficha['Perícia do Arquétipo'] }}</span>
      <span class="lbl">
        <span class="card-ic"><MdiIcon :name="archetypeIcon(a.name) || 'account'" :size="22" /></span>
        <b>{{ a.name }}</b>
        <span>{{ a.specs.map(s => s.name).join(' · ') }}</span>
      </span>
    </RouterLink>
  </div>
</template>
