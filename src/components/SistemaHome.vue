<script setup>
// Página inicial do sistema ativo (cada sistema traz a sua).
import { U } from '../core/sistema.js'
</script>

<template>
  <component :is="U()?.home" />
</template>
