<script setup>
// Ficha de criatura (:::criatura Nome (ND x)), no formato clássico de bloco de estatísticas:
// cabeçalho, descrição, valores principais, atributos em linha, propriedades e habilidades em parágrafos.
import { computed } from 'vue'
import { renderInline } from '../../../core/inline.js'
import { slugify } from '../../../core/markdown.js'
import { fmtMod, modOf } from '../../../core/dice.js'

const props = defineProps({ node: { type: Object, required: true } })
const FIELDS = ['Tamanho', 'CA', 'PV', 'Deslocamento', 'Atributos']
const PROPS = ['Testes de Resistência', 'Perícias', 'Resistências', 'Sentidos']

const name = computed(() => props.node.arg.replace(/\s*\(ND [^)]*\)\s*$/, ''))
const nd = computed(() => props.node.arg.match(/\(ND ([^)]*)\)/)?.[1] || '')
const id = computed(() => slugify(props.node.arg))
const inl = md => renderInline(md, { noTerms: true })

const parsed = computed(() => {
  const f = {}, traits = [], desc = [], notes = []
  for (const c of props.node.children) {
    if (c.t === 'p') {
      if (/^\*[^*]/.test(c.md) && !desc.length) desc.push(inl(c.md.replace(/^\*|\*$/g, '')))
      else notes.push(inl(c.md))
    } else if (c.t === 'ul') for (const it of c.items) {
      const m = it.md.match(/^\*\*([^*]+?):\*\*\s*(.*)$/)
      if (!m) continue
      if (FIELDS.includes(m[1]) || PROPS.includes(m[1])) f[m[1]] = m[2]
      else traits.push({ name: m[1], html: inl(m[2]) })
    }
  }
  return { f, traits, desc: desc[0] || '', notes }
})
const attrs = computed(() => String(parsed.value.f['Atributos'] || '').split('·').map(x => x.trim()).filter(Boolean).map(x => {
  const [ab, v] = x.split(/\s+/)
  return { ab, v, mod: fmtMod(modOf(Number(v))) }
}))
// "19 (3d8+6)" → valor e detalhe
const split = s => { const m = String(s || '').match(/^([^(]+?)\s*\((.*)\)$/); return m ? [m[1], m[2]] : [s, ''] }
const ca = computed(() => split(parsed.value.f['CA']))
const pv = computed(() => split(parsed.value.f['PV']))
</script>

<template>
  <article class="creature" :id="id">
    <header class="cr-head">
      <div>
        <h3 class="cr-name">{{ name }}</h3>
        <span class="cr-type">{{ parsed.f['Tamanho'] }}</span>
      </div>
      <span v-if="nd" class="cr-nd"><small>ND</small>{{ nd }}</span>
    </header>
    <p v-if="parsed.desc" class="cr-desc" v-html="parsed.desc"></p>

    <div class="cr-core">
      <div><span>CA</span><b>{{ ca[0] }}</b><small v-if="ca[1]">{{ ca[1] }}</small></div>
      <div><span>PV</span><b>{{ pv[0] }}</b><small v-if="pv[1]" v-html="inl(pv[1])"></small></div>
      <div><span>Deslocamento</span><b>{{ parsed.f['Deslocamento'] }}</b></div>
    </div>

    <div class="cr-attrs">
      <div v-for="a in attrs" :key="a.ab"><span>{{ a.ab }}</span><b>{{ a.v }}</b><small>{{ a.mod }}</small></div>
    </div>

    <dl v-if="PROPS.some(k => parsed.f[k])" class="cr-props">
      <template v-for="k in PROPS" :key="k">
        <div v-if="parsed.f[k]"><dt>{{ k }}</dt><dd v-html="inl(parsed.f[k])"></dd></div>
      </template>
    </dl>

    <div class="cr-actions">
      <p v-for="t in parsed.traits" :key="t.name"><b>{{ t.name }}.</b> <span v-html="t.html"></span></p>
    </div>
    <p v-for="(n, i) in parsed.notes" :key="i" class="cr-note" v-html="n"></p>
  </article>
</template>
