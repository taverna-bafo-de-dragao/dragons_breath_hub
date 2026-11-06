<script setup>
// Página inicial do universo ativo (cada universo traz a sua).
import { U } from '../core/universe.js'
</script>

<template>
  <component :is="U()?.home" />
</template>
