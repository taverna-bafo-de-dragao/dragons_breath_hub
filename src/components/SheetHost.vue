<script setup>
// Ficha de personagem do sistema ativo, quando ele tem uma.
import { U, up } from '../core/sistema.js'
</script>

<template>
  <component v-if="U()?.sheet" :is="U().sheet.component" />
  <div v-else class="page-wrap"><article class="article">
    <h1 class="chap-title" style="margin-top:60px">Ficha em construção</h1>
    <p>Este sistema ainda não tem ficha de personagem interativa. <RouterLink :to="up('/')">Voltar ao início</RouterLink></p>
  </article></div>
</template>
