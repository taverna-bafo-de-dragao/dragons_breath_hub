<script setup lang="ts">
// Formulário de um Tipo de chave: nome, cor da porta e da chave, e a ordem das camadas de tranca.
import { KeyRound } from 'lucide-vue-next'
import type { KeyTypeDef } from '../../dungeon/data'

const props = defineProps<{ rec: KeyTypeDef }>()
const k = props.rec
</script>

<template>
  <section class="mst-box">
    <h3><KeyRound :size="18" /> Tipo de chave</h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Nome</span><input v-model="k.name" type="text" /></label>
      <label class="mf"><span class="mf-label">Cor <small>· da porta e da chave</small></span>
        <span class="dg-color">
          <input v-model="k.color" type="color" />
          <input v-model="k.color" type="text" />
        </span>
      </label>
      <label class="mf"><span class="mf-label">Ordem <small>· a menor tranca primeiro, mais perto da Entrada</small></span><input v-model.number="k.order" type="number" min="0" max="99" /></label>
    </div>
  </section>
</template>
