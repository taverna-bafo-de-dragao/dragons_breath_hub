<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import Blocks from './Blocks.vue'
import { splitByH3 } from '../core/render.js'
import { svg } from '../core/iconmap.js'
import { asset } from '../core/universe.js'

const props = defineProps({ node: { type: Object, required: true } })
const route = useRoute()
const tabs = computed(() => splitByH3(props.node.children).filter(g => g.head))
const active = ref(0)

function syncFromRoute() {
  const s = route.params.b || route.params.a
  const i = tabs.value.findIndex(t => t.head.id === s)
  if (i >= 0) {
    active.value = i
    nextTick(() => document.getElementById('tab-' + tabs.value[i].head.id)?.scrollIntoView({ block: 'start' }))
  }
}
watch(() => route.fullPath, syncFromRoute, { immediate: true })
const img = t => asset(t.head.attrs?.img)
// ícone de toda Especialização: círculo azul com o ícone (briefing v8)
const badge = (t, size = '') => t.head.icon ? `<span class="spec-badge ${size}">${svg(t.head.icon)}</span>` : ''
</script>

<template>
  <div class="tabs">
    <div class="tab-list" role="tablist">
      <button v-for="(t, i) in tabs" :key="t.head.id" class="tab-btn" :class="{ on: i === active }" role="tab"
        :aria-selected="i === active" @click="active = i">
        <span v-html="badge(t)"></span>{{ t.head.text }}
      </button>
    </div>
    <div v-for="(t, i) in tabs" v-show="i === active" :key="t.head.id" class="tab-panel" role="tabpanel" :id="'tab-' + t.head.id">
      <div v-if="img(t)" class="spec-hero"><img :src="img(t)" :alt="t.head.text" loading="lazy" />
        <h3 :id="t.head.id"><span v-html="badge(t, 'lg')"></span>{{ t.head.text }}</h3></div>
      <h3 v-else class="spec-title" :id="t.head.id"><span v-html="badge(t, 'lg')"></span>{{ t.head.text }}</h3>
      <Blocks :nodes="t.blocks" />
    </div>
  </div>
</template>
