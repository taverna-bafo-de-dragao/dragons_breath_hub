<script setup lang="ts">
// Opções (options_menu.gd e game_settings.gd): arte das cartas, ritmo da partida, volumes e
// recomeçar o progresso.
import { ref } from 'vue'
import { RotateCcw } from 'lucide-vue-next'
import { ART_MODE_LABELS, HUD_SCALES, hudScaleFor, resetSettings, settings, useProgress, type ArtMode } from './store'
import ScreenHead from './ScreenHead.vue'

const emit = defineEmits<{ (e: 'back'): void }>()
const progress = useProgress()
const notice = ref('')
const autoScale = hudScaleFor(0, window.innerWidth, window.innerHeight)
const SPEEDS = [{ ms: 900, label: 'Lento' }, { ms: 500, label: 'Normal' }, { ms: 200, label: 'Rápido' }]
const VOLUMES: { key: keyof typeof settings.volumes; label: string }[] = [
  { key: 'master', label: 'Geral' }, { key: 'music', label: 'Música' }, { key: 'effects', label: 'Efeitos' },
]

function resetProgress(): void {
  if (!confirm('Apagar todo o progresso? Coleção, moedas, nível, baralhos e habilidades voltam ao começo.')) return
  progress.reset()
  progress.save()
  settings.lastDeck = ''
  notice.value = 'Progresso recomeçado.'
}
</script>

<template>
  <div class="ms opt">
    <ScreenHead title="Opções" @back="emit('back')" />
    <section class="opt-group">
      <h2 class="pf-h">Arte das cartas</h2>
      <div class="opt-choices">
        <label v-for="(label, mode) in ART_MODE_LABELS" :key="mode" class="opt-choice" :class="{ on: settings.cardArt === mode }">
          <input v-model="settings.cardArt" type="radio" :value="(mode as ArtMode)" /> {{ label }}
        </label>
      </div>
      <p class="ms-note">A Splash Art só existe em algumas cartas; as outras continuam com o sprite.</p>
    </section>
    <section class="opt-group">
      <h2 class="pf-h">Tamanho da interface</h2>
      <div class="opt-choices">
        <label v-for="k in HUD_SCALES" :key="k" class="opt-choice" :class="{ on: settings.hudScale === k }">
          <input v-model="settings.hudScale" type="radio" :value="k" /> {{ k ? Math.round(k * 100) + '%' : 'Automático' }}
        </label>
      </div>
      <label class="cbm-auto"><input v-model="settings.fullscreen" type="checkbox" /> Abrir o jogo em tela cheia</label>
      <p class="ms-note">Painéis, cartas da mão, baralho e cemitério durante a partida. No automático, nesta janela: {{ Math.round(autoScale * 100) }}%. O tabuleiro ocupa o espaço que sobra.</p>
    </section>
    <section class="opt-group">
      <h2 class="pf-h">Partida</h2>
      <label class="cbm-auto"><input v-model="settings.autoDraw" type="checkbox" /> Comprar a carta do turno automaticamente</label>
      <label class="cbm-auto"><input v-model="settings.splashEntrance" type="checkbox" /> Mostrar a Splash Art em tela cheia quando a carta entra em jogo</label>
      <div class="opt-choices">
        <span>Ritmo do oponente:</span>
        <label v-for="s in SPEEDS" :key="s.ms" class="opt-choice" :class="{ on: settings.opponentDelay === s.ms }">
          <input v-model="settings.opponentDelay" type="radio" :value="s.ms" /> {{ s.label }}
        </label>
      </div>
    </section>
    <section class="opt-group">
      <h2 class="pf-h">Som</h2>
      <label v-for="v in VOLUMES" :key="v.key" class="opt-vol">
        <span>{{ v.label }}</span>
        <input v-model.number="settings.volumes[v.key]" type="range" min="0" max="1" step="0.05" />
        <b>{{ Math.round(settings.volumes[v.key] * 100) }}%</b>
      </label>
      <p class="ms-note">O som começa no primeiro clique (regra dos navegadores). Algumas cartas trazem tema e voz próprios.</p>
    </section>
    <section class="opt-group">
      <h2 class="pf-h">Progresso</h2>
      <p class="ms-note">O progresso fica guardado neste navegador.</p>
      <div class="opt-choices">
        <button class="cb-btn" @click="resetSettings">Opções padrão</button>
        <button class="cb-btn danger" @click="resetProgress"><RotateCcw :size="15" /> Recomeçar progresso</button>
      </div>
      <p v-if="notice" class="ms-notice">{{ notice }}</p>
    </section>
  </div>
</template>
