<script setup>
// Bloco :::mapa — o Mapa do Bostil no livro: clique num Território para ver os vizinhos, as Urnas e a
// distância em Viagens até cada um (o Alcance dos Poderes). Só o Território escolhido fica destacado.
// Regiões, Urnas e fronteiras vêm do livro (lib/book.js), então seguem o texto.
import { ref, computed } from 'vue'
import { territories, regions } from '../lib/book.js'
import { MAP_CREDIT } from '../lib/brasil-map.js'
import MdiIcon from '../../../components/MdiIcon.vue'
import BostilSvg from './BostilSvg.vue'

defineProps({ node: Object })

const REG_CLS = { Norte: 'norte', Nordeste: 'nordeste', 'Centro-Oeste': 'centro', Sudeste: 'sudeste', Sul: 'sul', 'Distrito Federal': 'df', Exterior: 'ext' }
const byCode = Object.fromEntries(territories.map(t => [t.code, t]))

const sel = ref(null)
// distância em Viagens a partir do selecionado (busca em largura pelas fronteiras)
const dist = computed(() => {
  if (!sel.value || !byCode[sel.value]) return {}
  const d = { [sel.value]: 0 }
  const q = [sel.value]
  while (q.length) {
    const c = q.shift()
    for (const n of byCode[c]?.adj || []) if (d[n] == null) { d[n] = d[c] + 1; q.push(n) }
  }
  return d
})
const cur = computed(() => sel.value ? byCode[sel.value] : null)
const regionOf = r => regions.find(x => x.nome === r)
const pick = c => { sel.value = sel.value === c ? null : c }
</script>

<template>
  <div class="hp-map">
    <figure class="hp-map-fig" @click.self="sel = null">
      <BostilSvg :selected="sel" :dist="dist" @pick="pick" @clear="sel = null" />
      <figcaption class="hp-map-credit"><a :href="MAP_CREDIT.url" target="_blank" rel="noopener">{{ MAP_CREDIT.text }}</a> · {{ MAP_CREDIT.license }}</figcaption>
    </figure>

    <aside class="hp-map-info" aria-live="polite">
      <template v-if="sel === 'NET'">
        <span class="hp-map-reg r-net">Internet</span>
        <h4><MdiIcon name="web" :size="22" /> Internet</h4>
        <p>Não tem Território nem Urna, só barulho. Para tomá-la, Dispute a Internet: Comunicação + Militância contra a Marca atual.</p>
        <p>Quem controla a Internet ganha +1 de Jogo de Cintura e, no fim do Primeiro Turno, converte os Territórios neutros mais próximos dos seus, até um número igual à metade da sua Militância (arredondada para baixo).</p>
      </template>
      <template v-else-if="cur">
        <span class="hp-map-reg" :class="'r-' + REG_CLS[cur.regiao]">{{ cur.regiao }}</span>
        <h4>{{ cur.code === 'EX' ? '' : cur.code + ' · ' }}{{ cur.nome }}</h4>
        <p class="hp-map-urnas"><MdiIcon name="vote" :size="18" /><span><b>{{ cur.urnas }}</b> Urna{{ cur.urnas > 1 ? 's' : '' }} neste Território</span></p>
        <p v-if="cur.adj.length"><b>Adjacentes:</b> {{ cur.adj.map(c => byCode[c]?.nome || c).join(', ') }}</p>
        <p v-else>Não é adjacente a nada: só se chega por Articular ou Fugir pro Exterior.</p>
        <p v-if="regionOf(cur.regiao)?.regra" class="hp-map-note">{{ regionOf(cur.regiao).regra }}</p>
        <p class="hp-map-hint">Os números no mapa são a distância em Viagens a partir daqui: o Alcance que um Poder precisa para chegar.</p>
      </template>
      <template v-else>
        <h4>Clique num Território</h4>
        <p>Veja os vizinhos, as Urnas e a distância até cada estado do Bostil.</p>
        <ul class="hp-map-legend">
          <li v-for="r in regions" :key="r.nome" :class="'r-' + REG_CLS[r.nome]"><i></i>{{ r.nome }} <small>{{ r.territorios }} × {{ r.urnas }} = {{ r.total }}</small></li>
        </ul>
      </template>
    </aside>
  </div>
</template>
