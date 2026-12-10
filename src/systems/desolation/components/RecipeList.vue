<script setup>
// :::receitas — grade com as receitas de fabricação de uma Vantagem.
import { computed } from 'vue'
import { recipeHtml } from '../lib/recipes.js'

const props = defineProps({ node: { type: Object, required: true } })
const cards = computed(() => props.node.children.filter(c => c.t === 'box' && c.name === 'receita').map(recipeHtml))
</script>

<template>
  <p class="recipes-label">Receitas:</p>
  <div class="recipe-grid">
    <div v-for="(h, i) in cards" :key="i" v-html="h"></div>
  </div>
</template>
