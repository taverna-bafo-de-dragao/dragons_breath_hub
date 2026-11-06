<script setup>
// Bloco :::faccoes (e página inicial) — as três Facções lado a lado, com Traço, Vício, Base e retratos.
import { factions } from '../lib/book.js'
import { asset } from '../../../core/universe.js'
import { renderInline } from '../../../core/inline.js'
defineProps({ node: Object })
</script>

<template>
  <div class="hp-factions">
    <RouterLink v-for="f in factions" :key="f.id" :to="'/hipoteticos/militantes/' + f.id" class="hp-faction" :class="'cor-' + f.cor">
      <div class="hp-faction-faces" aria-hidden="true">
        <img v-for="b in f.backgrounds.slice(0, 4)" :key="b.id" :src="asset(b.img, 'hipoteticos')" alt="" loading="lazy" />
      </div>
      <div class="hp-faction-body">
        <span class="hp-faction-lado">{{ f.lado }}</span>
        <h3>{{ f.nome }}</h3>
        <p class="hp-faction-intro">{{ f.intro }}</p>
        <dl>
          <template v-for="r in f.rules" :key="r.k">
            <dt>{{ r.k.split(' · ')[0] }}</dt>
            <dd v-html="(r.k.includes(' · ') ? '<b>' + r.k.split(' · ')[1] + ':</b> ' : '') + renderInline(r.v, { plain: true })"></dd>
          </template>
        </dl>
        <span class="hp-faction-more">{{ f.backgrounds.length }} Backgrounds ›</span>
      </div>
    </RouterLink>
  </div>
</template>
