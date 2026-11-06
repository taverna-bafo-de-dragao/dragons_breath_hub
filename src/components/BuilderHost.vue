<script setup>
// Tela Construir do universo ativo (criação de equipamentos), quando ele tem uma.
import { U, up } from '../core/universe.js'
</script>

<template>
  <component v-if="U()?.builder" :is="U().builder.component" />
  <div v-else class="page-wrap"><article class="article">
    <h1 class="chap-title" style="margin-top:60px">Construção indisponível</h1>
    <p>Este universo ainda não tem uma tela de construção. <RouterLink :to="up('/')">Voltar ao início</RouterLink></p>
  </article></div>
</template>
