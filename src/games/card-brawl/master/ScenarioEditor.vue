<script setup lang="ts">
// Cartas de cenário (RULE_CHANGES #19): os elementos e a Energia Elemental que concede aos dois
// invocadores, o clima no fundo do tabuleiro e o efeito Ambiente (objetos e regiões).
import { computed, reactive, ref } from 'vue'
import { Plus, Trash2, Mountain, Shapes, CloudRain } from 'lucide-vue-next'
import { ELEMENT_LABELS, TARGET_SHAPE_LABELS, TargetShape } from '../engine/enums'
import { scenarioElements, scenarioEnergy } from '../engine/cards'
import type { EnvironmentObjectData, EnvironmentRegionData, ScenarioCardData } from '../engine/types'
import { DEFAULT_WEATHER, ELEMENT_BOARD_TINT, WEATHER_OPTIONS, weatherOf } from '../play/scenarioLook'
import TintField from './TintField.vue'
import GameIcon from '../GameIcon.vue'
import EffectList from './EffectList.vue'
import PixelFxPreview from './PixelFxPreview.vue'
import { OPTIONS } from './schema'
import { spriteOptions } from './media'
import { GAME_ICON_NAMES } from '../icons'

const props = defineProps<{ card: ScenarioCardData }>()
const c = computed(() => props.card)

// --- elementos e energia ---------------------------------------------------------------------
const ELEMENT_OPTIONS = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ value: Number(v), label })).filter(o => o.value !== 0)
function toggleElement(v: number): void {
  if (v === c.value.element) return
  const list = [...(c.value.extra_elements ?? [])]
  const i = list.indexOf(v)
  if (i >= 0) list.splice(i, 1); else list.push(v)
  if (list.length) c.value.extra_elements = list; else delete c.value.extra_elements
  if (i >= 0 && c.value.elemental_energy) {
    delete c.value.elemental_energy[String(v)]
    if (!Object.keys(c.value.elemental_energy).length) delete c.value.elemental_energy
  }
}
const energyRows = computed(() => {
  const grants = scenarioEnergy(c.value)
  return scenarioElements(c.value).map(e => ({ e, label: ELEMENT_LABELS[e], value: grants.get(e) ?? 1, custom: c.value.elemental_energy?.[String(e)] !== undefined }))
})
function setEnergy(e: number, raw: string): void {
  const map = { ...(c.value.elemental_energy ?? {}) }
  const n = Number(raw)
  if (raw === '' || !Number.isFinite(n) || n === 1) delete map[String(e)]
  else map[String(e)] = Math.max(0, Math.round(n))
  if (Object.keys(map).length) c.value.elemental_energy = map; else delete c.value.elemental_energy
}

// --- clima -----------------------------------------------------------------------------------
const defaultWeather = computed(() => DEFAULT_WEATHER[c.value.element])
const defaultLabel = computed(() => {
  const d = defaultWeather.value
  return d ? `Padrão do elemento (${WEATHER_OPTIONS.find(o => o.value === 'pixelfx:' + d.fx)?.label ?? d.fx})` : 'Padrão do elemento (nenhum)'
})
const setWeather = (v: string) => { if (v) c.value.weather = v; else delete c.value.weather }
const weatherPreview = computed(() => weatherOf(c.value))
const setWeatherColor = (v: string) => { if (v === '') delete c.value.weather_color; else c.value.weather_color = Number(v) }
const setWeatherTint = (v: string | null) => { if (v) c.value.weather_tint = v; else delete c.value.weather_tint }
const weatherColorNull = computed(() => (c.value.weather || defaultWeather.value?.color == null ? 'Paleta do clima' : 'Padrão do elemento'))

// --- Ambiente --------------------------------------------------------------------------------
const env = computed(() => c.value.environment ?? null)
function ensureEnv() { if (!c.value.environment) c.value.environment = { objects: [], regions: [] } }
function cleanEnv() { const e = c.value.environment; if (e && !e.objects.length && !e.regions.length) delete c.value.environment }
function addObject(): void {
  ensureEnv()
  c.value.environment!.objects.push({ name: 'Rocha', count: 2, size: 1, hp: 4, sprite: null, color: '#7a7f8a' } as EnvironmentObjectData)
}
function removeObject(i: number): void { c.value.environment!.objects.splice(i, 1); cleanEnv() }
function addRegion(): void {
  ensureEnv()
  c.value.environment!.regions.push({ count: 1, min_radius: 1, max_radius: 2, shape: TargetShape.BLAST, color: '#3b6cff', effects: [] } as EnvironmentRegionData)
}
function removeRegion(i: number): void { c.value.environment!.regions.splice(i, 1); cleanEnv() }
const num = (v: string, min = 0) => Math.max(min, Math.round(Number(v) || 0))
const SPRITES = computed(() => spriteOptions())
// ícone do objeto: a busca de cada objeto (pelo nome do termo)
const iconQuery = reactive<Record<number, string>>({})
const norm = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
const iconsFor = (i: number) => {
  const q = norm((iconQuery[i] ?? '').trim())
  return GAME_ICON_NAMES.filter(n => !q || norm(n).includes(q)).slice(0, 60)
}
// Material Design: todos os ícones (carregados uma vez, quando a aba abre); busca em inglês
const iconTab = reactive<Record<number, 'jogo' | 'mdi'>>({})
const mdiIcons = ref<Record<string, string> | null>(null)
const mdiLoading = ref(false)
async function openMdi(i: number): Promise<void> {
  iconTab[i] = 'mdi'
  if (mdiIcons.value || mdiLoading.value) return
  mdiLoading.value = true
  mdiIcons.value = { ...(await import('@mdi/js')) } as unknown as Record<string, string>
  mdiLoading.value = false
}
const mdiFor = (i: number) => {
  if (!mdiIcons.value) return []
  const q = (iconQuery[i] ?? '').trim().toLowerCase().replace(/[\s_-]+/g, '')
  return Object.keys(mdiIcons.value).filter(k => k.startsWith('mdi') && (!q || k.toLowerCase().includes(q))).slice(0, 80)
}
const mdiLabel = (n: string) => n.replace(/^mdi:/, '').slice(3).replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase()
function pickGameIcon(o: EnvironmentObjectData, n: string): void { o.icon = n; delete o.icon_path }
function pickMdi(o: EnvironmentObjectData, n: string): void { if (mdiIcons.value) { o.icon = `mdi:${n}`; o.icon_path = mdiIcons.value[n] } }
const iconLabel = (o: EnvironmentObjectData) => (o.icon?.startsWith('mdi:') ? mdiLabel(o.icon) : o.icon)
function setLook(o: EnvironmentObjectData, kind: string): void {
  if (kind === 'icon') { o.sprite = null; if (!o.icon) o.icon = 'Cenário' }
  else if (kind === 'color') { o.sprite = null; o.icon = null; delete o.icon_path }
  else { o.icon = null; delete o.icon_path; o.sprite = kind }
}
const lookOf = (o: EnvironmentObjectData) => (o.sprite ? o.sprite : o.icon ? 'icon' : 'color')
/** As cores dos elementos, para escolher com um clique (além do seletor de cor). */
const ELEMENT_COLORS = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ label, hex: '#' + (ELEMENT_BOARD_TINT[Number(v)] ?? 0xffffff).toString(16).padStart(6, '0') }))
const REGION_SHAPES = OPTIONS.shape.filter(o => o.value !== TargetShape.SINGLE && o.value !== TargetShape.SELF)
</script>

<template>
  <section class="mst-box">
    <h3><GameIcon :name="ELEMENT_LABELS[card.element]" :size="20" /> Elementos e energia <small>o cenário concede energia aos dois invocadores; cada elemento extra e cada ponto acima de 1 soma 1 ao CardCost</small></h3>
    <h4>Elementos adicionais</h4>
    <div class="mchips small">
      <button v-for="o in ELEMENT_OPTIONS" :key="o.value" :class="{ on: o.value === card.element || (card.extra_elements ?? []).includes(o.value) }"
        :disabled="o.value === card.element" :title="o.value === card.element ? 'Elemento principal' : ''" @click="toggleElement(o.value)">
        <GameIcon :name="o.label" :size="14" /> {{ o.label }}
      </button>
    </div>
    <h4>Energia Elemental concedida <small>padrão 1 por elemento</small></h4>
    <div class="mst-energy">
      <label v-for="r in energyRows" :key="r.e" class="mf" :class="{ custom: r.custom }">
        <span class="mf-label"><GameIcon :name="r.label" :size="13" /> {{ r.label }}</span>
        <input type="number" min="0" max="12" :value="r.value" @change="setEnergy(r.e, ($event.target as HTMLInputElement).value)" />
      </label>
      <p v-if="!energyRows.length" class="ms-note">Sem elemento (Neutro): não concede energia.</p>
    </div>
  </section>

  <section class="mst-box">
    <h3><CloudRain :size="18" /> Clima <small>no fundo do tabuleiro enquanto o cenário estiver em jogo; as casas puxam para a cor do elemento</small></h3>
    <div class="ma-row">
      <label class="mf">
        <span class="mf-label">Clima</span>
        <select :value="card.weather ?? ''" @change="setWeather(($event.target as HTMLSelectElement).value)">
          <option value="">{{ defaultLabel }}</option>
          <option value="none">Nenhum</option>
          <option v-for="o in WEATHER_OPTIONS" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
      <template v-if="weatherPreview">
        <label class="mf">
          <span class="mf-label">Cor (paleta)</span>
          <select :value="card.weather_color ?? ''" :disabled="!!card.weather_tint" @change="setWeatherColor(($event.target as HTMLSelectElement).value)">
            <option value="">{{ weatherColorNull }}</option>
            <option v-for="o in OPTIONS.effectColor" :key="o.value" :value="o.value">{{ o.label }}</option>
          </select>
        </label>
        <TintField :value="card.weather_tint" @update="setWeatherTint" />
      </template>
      <PixelFxPreview v-if="weatherPreview" :id="weatherPreview.id" :color="weatherPreview.color" :tint="weatherPreview.tint" :size="140" />
    </div>
  </section>

  <section class="mst-box">
    <h3><Mountain :size="18" /> Ambiente · Objetos <small>tokens que não agem, ocupam o terreno, podem ser atacados e têm pontos de vida; surgem em casas vazias ao acaso</small>
      <button class="cb-btn" @click="addObject"><Plus :size="14" /> Objeto</button>
    </h3>
    <p v-if="!env?.objects.length" class="ms-note">Sem objetos.</p>
    <div v-for="(o, i) in env?.objects ?? []" :key="'o' + i" class="me-fx">
      <header>
        <b>{{ o.name || 'Objeto' }}</b><small>{{ o.count }}× · {{ o.size }}x{{ o.size }} · {{ o.hp }} PV</small>
        <span class="me-tools"><button title="Remover" @click="removeObject(i)"><Trash2 :size="14" /></button></span>
      </header>
      <div class="mgrid">
        <label class="mf"><span class="mf-label">Nome</span><input type="text" :value="o.name" @input="o.name = ($event.target as HTMLInputElement).value" /></label>
        <label class="mf"><span class="mf-label">Quantidade</span><input type="number" min="0" max="20" :value="o.count" @change="o.count = num(($event.target as HTMLInputElement).value)" /></label>
        <label class="mf"><span class="mf-label">Tamanho</span>
          <select :value="o.size" @change="o.size = Number(($event.target as HTMLSelectElement).value)"><option :value="1">1x1</option><option :value="2">2x2</option></select>
        </label>
        <label class="mf"><span class="mf-label">Pontos de vida</span><input type="number" min="1" max="99" :value="o.hp" @change="o.hp = num(($event.target as HTMLInputElement).value, 1)" /></label>
        <label class="mf"><span class="mf-label">Aparência</span>
          <select :value="lookOf(o)" @change="setLook(o, ($event.target as HTMLSelectElement).value)">
            <option value="color">Cor (bloco)</option>
            <option value="icon">Ícone do jogo</option>
            <optgroup label="Sprite de uma carta">
              <option v-for="s in SPRITES" :key="s.res" :value="s.res">{{ s.label }}</option>
            </optgroup>
          </select>
        </label>
        <div v-if="!o.sprite" class="mf sc-color">
          <span class="mf-label">{{ o.icon ? 'Cor do ícone' : 'Cor' }}</span>
          <span class="sc-swatches">
            <input type="color" title="Escolher qualquer cor" :value="o.color || '#7a7f8a'" @input="o.color = ($event.target as HTMLInputElement).value" />
            <button v-for="e in ELEMENT_COLORS" :key="e.label" type="button" :class="{ on: (o.color || '').toLowerCase() === e.hex }" :title="e.label" @click="o.color = e.hex"><GameIcon :name="e.label" :size="14" :style="{ color: e.hex }" /></button>
          </span>
        </div>
        <div v-if="o.icon && !o.sprite" class="mf sc-icon">
          <span class="mf-label">Ícone <small>{{ iconLabel(o) }}</small></span>
          <span class="mchips small sc-tabs">
            <button type="button" :class="{ on: (iconTab[i] ?? 'jogo') === 'jogo' }" @click="iconTab[i] = 'jogo'">Ícones do jogo</button>
            <button type="button" :class="{ on: iconTab[i] === 'mdi' }" @click="openMdi(i)">Material Design</button>
          </span>
          <input type="search" :placeholder="iconTab[i] === 'mdi' ? 'Buscar em inglês: tree, rock, chest…' : 'Buscar ícone…'" :value="iconQuery[i] ?? ''" @input="iconQuery[i] = ($event.target as HTMLInputElement).value" />
          <span v-if="(iconTab[i] ?? 'jogo') === 'jogo'" class="sc-icons">
            <button v-for="n in iconsFor(i)" :key="n" type="button" :class="{ on: o.icon === n }" :title="n" @click="pickGameIcon(o, n)">
              <GameIcon :name="n" :size="20" :style="o.color ? { color: o.color } : undefined" />
            </button>
          </span>
          <span v-else class="sc-icons">
            <small v-if="mdiLoading" class="ms-note">Carregando ícones…</small>
            <button v-for="n in mdiFor(i)" :key="n" type="button" :class="{ on: o.icon === 'mdi:' + n }" :title="mdiLabel(n)" @click="pickMdi(o, n)">
              <svg viewBox="0 0 24 24" width="20" height="20" :style="{ color: o.color || '#d9d9e0' }"><path fill="currentColor" :d="mdiIcons![n]" /></svg>
            </button>
          </span>
        </div>
      </div>
    </div>
  </section>

  <section class="mst-box">
    <h3><Shapes :size="18" /> Ambiente · Regiões <small>áreas postas ao acaso onde couberem; atributos e efeitos de classe valem enquanto a criatura está dentro; dano, cura e condições ao entrar e no começo de cada turno do dono</small>
      <button class="cb-btn" @click="addRegion"><Plus :size="14" /> Região</button>
    </h3>
    <p v-if="!env?.regions.length" class="ms-note">Sem regiões.</p>
    <div v-for="(r, i) in env?.regions ?? []" :key="'r' + i" class="me-fx">
      <header>
        <GameIcon :name="TARGET_SHAPE_LABELS[r.shape]" :size="18" />
        <b>{{ TARGET_SHAPE_LABELS[r.shape] }}</b><small>{{ r.count }}× · raio {{ r.min_radius }}–{{ r.max_radius }} · {{ r.effects.length }} efeito(s)</small>
        <span class="me-tools"><button title="Remover" @click="removeRegion(i)"><Trash2 :size="14" /></button></span>
      </header>
      <div class="mgrid">
        <label class="mf"><span class="mf-label">Quantidade</span><input type="number" min="0" max="10" :value="r.count" @change="r.count = num(($event.target as HTMLInputElement).value)" /></label>
        <label class="mf"><span class="mf-label">Formato</span>
          <select :value="r.shape" @change="r.shape = Number(($event.target as HTMLSelectElement).value)">
            <option v-for="s in REGION_SHAPES" :key="s.value" :value="s.value">{{ s.label }}</option>
          </select>
        </label>
        <label class="mf"><span class="mf-label">Raio mínimo</span><input type="number" min="0" max="8" :value="r.min_radius" @change="r.min_radius = num(($event.target as HTMLInputElement).value)" /></label>
        <label class="mf"><span class="mf-label">Raio máximo</span><input type="number" min="0" max="8" :value="r.max_radius" @change="r.max_radius = num(($event.target as HTMLInputElement).value)" /></label>
        <div class="mf sc-color">
          <span class="mf-label">Cor</span>
          <span class="sc-swatches">
            <input type="color" title="Escolher qualquer cor" :value="r.color || '#3b6cff'" @input="r.color = ($event.target as HTMLInputElement).value" />
            <button v-for="e in ELEMENT_COLORS" :key="e.label" type="button" :class="{ on: (r.color || '').toLowerCase() === e.hex }" :title="e.label" @click="r.color = e.hex"><GameIcon :name="e.label" :size="14" :style="{ color: e.hex }" /></button>
          </span>
        </div>
      </div>
      <h4>Efeitos na região</h4>
      <EffectList :effects="r.effects" />
    </div>
  </section>
</template>

<style scoped>
.sc-color { grid-column: span 2; }
.sc-icon { grid-column: 1 / -1; }
.sc-icon small { opacity: 0.7; margin-left: 4px; }
.sc-tabs { margin: 4px 0 6px; }
.sc-icons { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; max-height: 150px; overflow-y: auto; }
.sc-icons button { display: inline-flex; align-items: center; justify-content: center; width: 32px; height: 32px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; background: rgba(255, 255, 255, 0.04); cursor: pointer; }
.sc-icons button:hover { border-color: rgba(255, 255, 255, 0.45); }
.sc-icons button.on { border-color: #fff; background: rgba(255, 255, 255, 0.14); }
.sc-swatches { display: flex; flex-wrap: wrap; align-items: center; gap: 4px; }
.sc-swatches input[type='color'] { width: 34px; height: 26px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.2); background: none; cursor: pointer; }
.sc-swatches button { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 26px; padding: 0; border: 1px solid rgba(255, 255, 255, 0.15); border-radius: 4px; background: rgba(255, 255, 255, 0.04); cursor: pointer; }
.sc-swatches button:hover { border-color: rgba(255, 255, 255, 0.45); }
.sc-swatches button.on { border-color: #fff; background: rgba(255, 255, 255, 0.14); }
</style>
