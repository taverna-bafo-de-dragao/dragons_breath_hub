<script setup>
// Página completa de uma carta: arte, atributos, efeitos de classe, efeito impresso e regras do tipo.
import { computed } from 'vue'
import { ArrowLeft, ArrowRight } from 'lucide-vue-next'
import { img, RARITY_COLORS, ELEMENT_COLORS, sectionCards, sectionInfo, sectionOf } from './data.js'
import SpriteAnim from './SpriteAnim.vue'
import GameIcon from './GameIcon.vue'
import { entryIconName } from './icons'

const props = defineProps({ card: Object, base: String })
const sec = computed(() => sectionOf(props.card))
const info = computed(() => sectionInfo(sec.value))
const siblings = computed(() => sectionCards(sec.value))
const idx = computed(() => siblings.value.findIndex(c => c.id === props.card.id))
const prev = computed(() => siblings.value[idx.value - 1])
const next = computed(() => siblings.value[idx.value + 1])
const lines = s => (s || '').split('\n').filter(Boolean)

const facts = computed(() => {
  const c = props.card, f = []
  f.push(['Tipo', c.typeLabel], ['Nível', c.lvl])
  if (c.expCost !== c.lvl) f.push(['Custo em EXP', c.expCost])
  if (c.energyCost !== undefined) f.push(['Energia Elemental', c.energyCost])
  f.push(['Raridade', c.rarity], ['Elemento', c.element])
  if (c.creatureClass) f.push(['Classe', c.creatureClass], ['Tipo de criatura', c.creatureType], ['Tendência', c.alignment], ['Tamanho', c.size + (c.extent > 1 ? ` (${c.extent}×${c.extent} casas)` : '')])
  if (c.targetClass) f.push(['Classe alvo', c.targetClass], ['Persistente', c.persistent ? 'Sim' : 'Não'])
  if (c.requiredClass) f.push(['Só para a classe', c.requiredClass])
  if (c.requiresAim !== undefined) f.push(['Precisa mirar', c.requiresAim ? 'Sim' : 'Não'])
  if (c.condition) f.push(['Objetivo', `${c.condition}: ${c.requiredCount}`])
  if (c.requiredElement) f.push(['Elemento exigido', c.requiredElement])
  if (c.duration !== undefined) f.push(['Duração', c.duration < 0 ? 'Permanente' : `${c.duration} turno(s)`], ['Substitui o cenário anterior', c.replacesPrevious ? 'Sim' : 'Não'])
  if (c.collections?.length) f.push(['Coleções', c.collections.join(', ')])
  if (c.immuneTo?.length) f.push(['Imune a', c.immuneTo.join(', ')])
  return f
})
const bonus = computed(() => Object.entries(props.card.bonus || {}).filter(([, v]) => v))
// efeitos de classe têm nome e descrição; o resto das entradas é o efeito impresso
const classEntries = computed(() => props.card.entries.filter(e => props.card.classEffects?.includes(e.name)))
const printedEntries = computed(() => props.card.entries.filter(e => !props.card.classEffects?.includes(e.name)))
</script>

<template>
  <article class="cbw-detail" :style="{ '--rar': RARITY_COLORS[card.rarity], '--el': ELEMENT_COLORS[card.element] || '#888' }">
    <div v-if="card.splash" class="cbw-page-bg" :style="{ backgroundImage: `url(&quot;${img(card.splash)}&quot;)` }" aria-hidden="true"></div>
    <nav class="cbw-crumbs">
      <RouterLink :to="base">Wiki</RouterLink> /
      <RouterLink :to="base + '/' + sec">{{ info?.name }}</RouterLink> /
      <span>{{ card.name }}</span>
    </nav>

    <div class="cbw-hero">
      <div class="cbw-hero-art">
        <div class="cbw-portrait">
          <SpriteAnim v-if="card.sprite" :sprite="card.sprite" :scale="10" />
          <GameIcon v-else :name="card.typeLabel" :size="120" :color="ELEMENT_COLORS[card.element] || '#d9d9e0'" class="gc-type-art" />
        </div>
      </div>
      <div class="cbw-hero-info">
        <span class="cbw-kicker">{{ info?.kicker }} · {{ info?.name }}</span>
        <h1>{{ card.name }}</h1>
        <div class="cbw-badges">
          <span class="cbw-badge cbw-badge-lvl">{{ card.energyCost !== undefined ? 'Energia ' + card.energyCost : 'Nível ' + card.lvl }}</span>
          <span class="cbw-badge cbw-badge-rar">{{ card.rarity }}</span>
          <span class="cbw-badge"><GameIcon :name="card.element" :size="18" />{{ card.element }}</span>
          <span class="cbw-badge"><GameIcon :name="card.creatureClass || card.typeLabel" :size="18" />{{ card.creatureClass || card.typeLabel }}</span>
        </div>
        <div v-if="card.atk !== undefined" class="cbw-bigstats">
          <div><b>{{ card.atk }}</b>ATK</div>
          <div><b>{{ card.def }}</b>DEF</div>
          <div><b>{{ card.vel }}</b>VEL</div>
        </div>
        <div v-if="bonus.length" class="cbw-bigstats">
          <div v-for="[k, v] in bonus" :key="k"><b>{{ v > 0 ? '+' + v : v }}</b>{{ k }}</div>
        </div>
        <p v-if="card.description" class="cbw-desc">{{ card.description }}</p>
      </div>
    </div>

    <div class="cbw-cols">
      <div>
        <section v-if="classEntries.length" class="cbw-box">
          <h2>Efeitos de classe</h2>
          <div v-for="e in classEntries" :key="e.name" class="cbw-entry">
            <span class="cbw-ico"><GameIcon :name="e.name" :size="22" /></span>
            <div><b>{{ e.name }}</b><p v-for="l in lines(e.description)" :key="l">{{ l }}</p></div>
          </div>
        </section>

        <section v-if="card.effect || printedEntries.length" class="cbw-box">
          <h2>Efeito especial{{ card.effect?.continuous ? ' (contínuo)' : '' }}</h2>
          <p v-if="card.effect && card.effect.text !== card.effect.parts.join(', ')" class="cbw-effect-name">{{ card.effect.text }}</p>
          <div v-for="(e, i) in printedEntries" :key="i" class="cbw-entry">
            <span class="cbw-ico"><GameIcon :name="entryIconName(e)" :size="22" /></span>
            <div><b v-if="e.name">{{ e.name }}</b><p v-for="l in lines(e.description)" :key="l">{{ l }}</p></div>
          </div>
        </section>
      </div>

      <section class="cbw-box">
        <h2>Ficha</h2>
        <dl class="cbw-facts">
          <template v-for="[k, v] in facts" :key="k"><dt>{{ k }}</dt><dd><GameIcon v-if="k === 'Tamanho'" :name="card.size" :size="18" /> {{ v }}</dd></template>
          <dt>ID</dt><dd><code>{{ card.id }}</code></dd>
        </dl>
      </section>
    </div>

    <nav class="cbw-pager">
      <RouterLink v-if="prev" :to="base + '/carta/' + prev.id" class="cbw-btn"><ArrowLeft :size="16" /> {{ prev.name }}</RouterLink>
      <span v-else></span>
      <RouterLink v-if="next" :to="base + '/carta/' + next.id" class="cbw-btn">{{ next.name }} <ArrowRight :size="16" /></RouterLink>
    </nav>
  </article>
</template>
