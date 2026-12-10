<script setup lang="ts">
// Os Recursos no bloco (antes das Ações). Hub: grade com ícone, nome, quantidade e o ícone de recarga;
// Clássico: "Fúria (3)". Recurso com descrição abre ao clicar, como as habilidades.
import { imageUrl, uiIcon } from './images'
import { rechargeText, type Resource } from './sheet'

defineProps<{ resources: (Resource & { item: string })[]; md: (s: string) => string; hub?: boolean }>()
const title = (r: Resource) => `${r.name.trim() || 'Recurso'}${r.qty !== null ? ` (${r.qty})` : ''}`
</script>

<template>
  <h3 class="hs-sb-h">Recursos</h3>
  <ul v-if="hub" class="hs-hx-res">
    <li v-for="(r, i) in resources" :key="i" :title="r.item ? `De ${r.item}` : undefined">
      <details v-if="r.text?.trim()" class="hs-res-d">
        <summary>
          <img v-if="imageUrl(r.image)" :src="imageUrl(r.image)" alt="" />
          <span>{{ r.name }}</span>
          <span class="hs-hx-num">{{ r.qty ?? '' }}</span>
          <img v-if="r.recharge" class="hs-hx-rec" :src="uiIcon('Recharge_Icons')" :alt="rechargeText(r)" :title="`Recarga: ${rechargeText(r)}`" />
        </summary>
        <p v-if="r.item" class="hs-fd-meta">{{ r.item }}</p>
        <p v-html="md(r.text ?? '')"></p>
      </details>
      <template v-else>
        <img v-if="imageUrl(r.image)" :src="imageUrl(r.image)" alt="" />
        <span>{{ r.name }}<small v-if="r.item"> · {{ r.item }}</small></span>
        <span class="hs-hx-num">{{ r.qty ?? '' }}</span>
        <img v-if="r.recharge" class="hs-hx-rec" :src="uiIcon('Recharge_Icons')" :alt="rechargeText(r)" :title="`Recarga: ${rechargeText(r)}`" />
      </template>
    </li>
  </ul>
  <template v-else>
    <details v-for="(r, i) in resources" :key="i" class="hs-spd hs-fd">
      <summary><b><i>{{ title(r) }}</i></b></summary>
      <p v-if="r.item" class="hs-fd-meta">{{ r.item }}</p>
      <p v-if="r.text?.trim()" v-html="md(r.text ?? '')"></p>
    </details>
  </template>
</template>
