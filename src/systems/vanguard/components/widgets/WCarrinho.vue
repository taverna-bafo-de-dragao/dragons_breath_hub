<script setup>
import { ref, computed } from 'vue'
import { store } from '../../../../core/store.js'
const budget = ref(300)
const total = computed(() => store.cart.reduce((s, i) => s + i.price, 0))
const fmt = n => n.toLocaleString('pt-BR') + ' cr'
</script>

<template>
  <p class="w-note" style="margin-top:0">Use o botão <b>+</b> nas tabelas deste capítulo para montar o equipamento do herói. O carrinho fica salvo neste navegador.</p>
  <div class="w-row"><label>Orçamento <input type="number" min="0" step="50" v-model.number="budget" style="width:110px" /></label>
    <span class="w-out" :style="{ color: total > budget ? 'var(--red)' : 'var(--ink)' }">{{ fmt(budget - total) }}<small>restantes</small></span></div>
  <div class="budget" :class="{ over: total > budget }"><div :style="{ width: Math.min(100, total / Math.max(1, budget) * 100) + '%' }"></div></div>
  <ul class="cart-list" v-if="store.cart.length">
    <li v-for="(it, i) in store.cart" :key="i"><span>{{ it.name }}</span><span>{{ fmt(it.price) }} <button class="btn sm ghost" @click="store.cart.splice(i, 1)" aria-label="Remover">×</button></span></li>
  </ul>
  <div class="w-row" v-if="store.cart.length"><b>Total: {{ fmt(total) }}</b><button class="btn sm ghost" @click="store.cart.splice(0)">Esvaziar</button></div>
</template>
