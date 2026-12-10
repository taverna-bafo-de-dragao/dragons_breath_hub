<script setup lang="ts">
// Uma habilidade no bloco (traço, ação, ação bônus, reação, lendária), recolhida: só o nome (e o ícone,
// no Hub). Ao abrir: origem e nível, o item que a concede, a recarga (só no Hub) e a descrição.
import { computed } from 'vue'
import { imageUrl, uiIcon } from './images'
import { FEATURE_ORIGINS, actionTypeOf, rechargeText, type Feature } from './sheet'

// `block`: markdown de bloco (parágrafos e listas) para textos longos, como os traços herdados das páginas.
const props = defineProps<{ feature: Feature; md: (s: string) => string; hub?: boolean; block?: (s: string) => string; open?: boolean }>()
const f = computed(() => props.feature)
/** "Classe, nível 5 · Anel de Proteção" */
const meta = computed(() => {
  const o = FEATURE_ORIGINS.find(x => x.id === f.value.origin && x.id)?.label
  return [[o, f.value.level != null ? `nível ${f.value.level}` : ''].filter(Boolean).join(', '), f.value.source ?? ''].filter(Boolean).join(' · ')
})
const recharge = computed(() => (props.hub ? rechargeText(f.value) : ''))
const action = computed(() => actionTypeOf(f.value.actionType))
</script>

<template>
  <details class="hs-spd hs-fd" :open="open" :data-label="f.name.trim() || null">
    <summary>
      <img v-if="hub && f.image && imageUrl(f.image)" class="hs-spd-ic" :src="imageUrl(f.image)" alt="" />
      <b><i v-html="md((f.name.trim() || 'Sem nome').replace(/\.$/, ''))"></i></b>
      <img v-if="hub && action && imageUrl(action.icon)" class="hs-fd-act" :src="imageUrl(action.icon)" :alt="action.label" :title="action.label" />
    </summary>
    <p v-if="meta || recharge" class="hs-fd-meta">
      <span v-if="meta">{{ meta }}</span>
      <span v-if="recharge" class="hs-sb-rech"><img :src="uiIcon('Recharge_Icons')" alt="" />{{ recharge }}</span>
    </p>
    <div v-if="f.text.trim() && block" class="hs-fd-text" v-html="block(f.text)"></div>
    <p v-else-if="f.text.trim()" v-html="md(f.text)"></p>
  </details>
</template>
