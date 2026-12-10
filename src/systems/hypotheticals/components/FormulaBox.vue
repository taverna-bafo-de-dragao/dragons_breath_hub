<script setup>
// Bloco :::formula — as fórmulas do livro (Integridade, Orçamento, Custo de Poder) em destaque.
import Blocks from '../../../components/Blocks.vue'
defineProps({ node: { type: Object, required: true } })
</script>

<template>
  <div class="hp-formula"><Blocks :nodes="node.children" /></div>
</template>
