<script setup>
// Perfil da Especialidade (:::perfil imagem): retrato inteiro à esquerda e, à direita, uma linha por campo.
import { computed } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import { renderInline } from '../../../core/inline.js'
import { asset } from '../../../core/universe.js'
import { ATTR_ICON } from '../lib/terms.js'
import { splitItems, titleCase, itemIcon } from '../lib/items.js'

const props = defineProps({ node: { type: Object, required: true } })
const ABBR = { FOR: 'Força', DES: 'Destreza', CON: 'Constituição', INT: 'Inteligência', SAB: 'Sabedoria', CAR: 'Carisma' }

const img = computed(() => asset(props.node.arg))
const desc = computed(() => props.node.children.find(c => c.t === 'p')?.html || '')
const fields = computed(() => {
  const out = {}
  for (const c of props.node.children) if (c.t === 'ul') for (const it of c.items) {
    const m = it.md.match(/^\*\*([^*]+?):\*\*\s*(.*)$/)
    if (m) out[m[1].replace(/\s*\(CA \d+\)/, '')] = { md: m[2], ca: m[1].match(/\(CA (\d+)\)/)?.[1] }
  }
  return out
})
const list = s => splitItems(s).map(x => x.replace(/\.$/, ''))
const attrs = computed(() => list(fields.value['Atributos']?.md).map(x => { const [ab, v] = x.split(' '); return { name: ABBR[ab], ab, v } }))
const saves = computed(() => list(fields.value['Testes de Resistência']?.md))
const skills = computed(() => list(fields.value['Perícias']?.md))
const profs = computed(() => list(fields.value['Proficiências']?.md))
const items = key => list(fields.value[key]?.md).map(x => ({ icon: itemIcon(x), html: renderInline(titleCase(x), { noTerms: true }) }))
const ROWS = [['Equipamento', 'bag-personal'], ['Proteção', 'shield-half-full'], ['Recursos', 'food-drumstick']]
</script>

<template>
  <div class="spec-profile">
    <div class="sp-img"><img v-if="img" :src="img" alt="" loading="lazy" /><MdiIcon v-else name="account" :size="96" /></div>
    <div class="sp-body">
      <p v-if="desc" class="sp-desc" v-html="desc"></p>
      <div class="sp-row">
        <span class="sp-k"><MdiIcon name="account-star" :size="18" /> Atributos</span>
        <div class="sp-chips">
          <span v-for="a in attrs" :key="a.ab" class="sp-chip attr" :title="a.name"><MdiIcon :name="ATTR_ICON[a.name]" :size="17" />{{ a.ab }} <b>{{ a.v }}</b></span>
        </div>
      </div>
      <div class="sp-row">
        <span class="sp-k"><MdiIcon name="shield-star" :size="18" /> Testes de Resistência</span>
        <div class="sp-chips"><span v-for="s in saves" :key="s" class="sp-chip"><MdiIcon :name="ATTR_ICON[s] || 'shield-star'" :size="17" />{{ s }}</span></div>
      </div>
      <div class="sp-row">
        <span class="sp-k"><MdiIcon name="star-circle" :size="18" /> Perícias</span>
        <div class="sp-chips"><span v-for="s in skills" :key="s" class="sp-chip"><MdiIcon name="star-circle" :size="17" />{{ s }}</span></div>
      </div>
      <div class="sp-row">
        <span class="sp-k"><MdiIcon name="star-box" :size="18" /> Proficiências</span>
        <div class="sp-chips"><span v-for="s in profs" :key="s" class="sp-chip"><MdiIcon name="star-box" :size="17" />{{ s }}</span></div>
      </div>
      <template v-for="[k, ic] in ROWS" :key="k">
        <div v-if="fields[k]" class="sp-row">
          <span class="sp-k"><MdiIcon :name="ic" :size="18" /> {{ k }}<b v-if="fields[k].ca" class="sp-ca"><MdiIcon name="shield-half-full" :size="15" /> CA {{ fields[k].ca }}</b></span>
          <ul class="sp-items">
            <li v-for="(it, i) in items(k)" :key="i"><MdiIcon :name="it.icon" :size="17" /><span v-html="it.html"></span></li>
          </ul>
        </div>
      </template>
    </div>
  </div>
</template>
