<script setup>
defineProps({ node: Object })
import { origins } from '../lib/book.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import { originIcon } from '../lib/iconmap.js'
const COR = { tecnologica: 'Amarela', parahumana: 'Azul', mutante: 'Vermelha', visitante: 'Verde' }
</script>

<template>
  <div class="img-grid">
    <RouterLink v-for="o in origins" :key="o.id" :to="'/vanguarda/origens/' + o.id" class="img-card" :class="'cor-' + o.cor">
      <img :src="'./img/vanguarda/' + o.img" :alt="o.name" loading="lazy" />
      <span class="tag">{{ o.lineages.length }} Linhagens</span>
      <span class="lbl"><span class="card-ic"><MdiIcon :name="originIcon(o.name)" :size="22" /></span><b>{{ o.name }}</b><span>Assinatura {{ COR[o.cor] }}</span></span>
    </RouterLink>
  </div>
</template>
