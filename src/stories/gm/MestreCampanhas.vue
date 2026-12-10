<script setup lang="ts">
// Gerenciador de Campanhas (#/campanhas/mestre/:campanha?/:pagina?), só no servidor local.
// Sem campanha na rota: a lista de campanhas. Com campanha: a árvore e o editor de páginas.
import { computed, onMounted, ref, shallowRef } from 'vue'
import { useRoute } from 'vue-router'
import { campanhas, type CampanhasStore } from '../store'
import { loadAllTemplates } from '../systems'
import CampaignList from './CampaignList.vue'
import CampaignEditor from './CampaignEditor.vue'
import { provideCampaign } from '../campaignContext'
import { publishedUrl } from '../wiki/load'
// ids de dragons_breath_lore/campaigns/<id>.json (gerado pelo vite.config.js)
import published from 'virtual:campanhas-publicadas'
import '../campanhas.css'

const route = useRoute()
// os modelos dos sistemas carregam antes das campanhas (as páginas deles entram em cada campanha)
const store = shallowRef<CampanhasStore | null>(null)
const failed = ref('')
/** As campanhas publicadas que este navegador ainda não tem entram sozinhas (as que ele já tem não mudam). */
async function loadPublished(st: CampanhasStore) {
  for (const id of published) {
    if (st.get(id)) continue
    try {
      const res = await fetch(publishedUrl(id), { cache: 'no-cache' })
      const text = res.ok ? await res.text() : ''
      if (text && !/^\s*</.test(text)) st.importText(text)
    } catch { /* sem o arquivo: fica de fora */ }
  }
}
loadAllTemplates()
  .then(async () => { const st = campanhas(); st.addSystems(); await loadPublished(st); store.value = st })
  .catch(() => { failed.value = 'Não foi possível carregar os sistemas.'; store.value = campanhas() })
const campaignId = computed(() => String(route.params.campanha ?? ''))
const pageId = computed(() => String(route.params.pagina ?? ''))
const campaign = computed(() => (campaignId.value && store.value ? store.value.get(campaignId.value) : null))
provideCampaign(campaign)

onMounted(() => { document.title = 'Campanhas · Mestre' })
</script>

<template>
  <div class="hs">
    <p v-if="!store" class="hs-empty hs-wide">Carregando os sistemas…</p>
    <CampaignEditor v-else-if="campaign" :campaign="campaign" :page-id="pageId" />
    <div v-else-if="campaignId" class="hs-empty hs-wide">
      <h2>Campanha não encontrada</h2>
      <p>Não há campanha <code>{{ campaignId }}</code> neste navegador. Ela não foi publicada (dragons_breath_lore/campaigns/) nem criada aqui.</p>
      <RouterLink class="btn" to="/campanhas/mestre">Ver campanhas</RouterLink>
    </div>
    <CampaignList v-else />
  </div>
</template>
