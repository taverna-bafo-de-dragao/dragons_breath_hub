<script setup lang="ts">
// Um passo de animação para editar: a folha do jogo ou um efeito pixelfx, a linha de cor, a cor
// livre e o FPS, com a prévia ao lado. Usado nas animações padrão (elementos, efeitos de classe e
// condições). O passo é editado no lugar.
import { Film } from 'lucide-vue-next'
import { ANIM_AIMS, ANIM_MODES, animModeLabel, type AnimAim, type AnimMode, type AnimStep } from '../play/animChain'
import { PIXELFX_GROUPS, autoModeNow, isPixelFx, pixelFxId } from '../play/pixelfx'
import AnimPreview from './AnimPreview.vue'
import PixelFxPreview from './PixelFxPreview.vue'
import TintField from './TintField.vue'
import SoundField from './SoundField.vue'
import { OPTIONS } from './schema'
import { sheetFor, sheets } from './media'

const props = withDefaults(defineProps<{ step: AnimStep; size?: number; empty?: string }>(), { size: 120, empty: 'Sem animação.' })

const sheetLabel = (s: { name: string; frames: number }) => `${s.name} · ${s.frames} quadros`
const setSheet = (v: string) => { props.step.animation = v || null }
const setColor = (v: string) => { props.step.color = v === '' ? null : Number(v) }
const setTint = (v: string | null) => { if (v) props.step.tint = v; else delete props.step.tint }
const setMode = (v: string) => { if (v) props.step.mode = v as AnimMode; else delete props.step.mode }
const autoLabel = () => { const m = autoModeNow(props.step.animation); return m ? `Automático (${animModeLabel(m)})` : 'Automático' }
const modeNow = () => props.step.mode ?? autoModeNow(props.step.animation) ?? 'target'
const setSound = (v: string | null) => { if (v) props.step.sound = v; else delete props.step.sound }
const setAim = (v: string) => { if (v) props.step.aim = v as AnimAim; else delete props.step.aim }
const setFps = (v: string) => { props.step.fps = Math.max(1, Math.min(60, Number(v) || 15)) }
</script>

<template>
  <div class="ma-row">
    <div class="mst-step-form">
      <label class="mf">
        <span class="mf-label"><Film :size="13" /> Animação</span>
        <select :value="step.animation ?? ''" @change="setSheet(($event.target as HTMLSelectElement).value)">
          <option value="">— nenhuma —</option>
          <optgroup label="Folhas do jogo">
            <option v-for="o in sheets.list" :key="o.path" :value="o.path">{{ sheetLabel(o) }}</option>
          </optgroup>
          <optgroup v-for="g in PIXELFX_GROUPS" :key="g.label" :label="g.label">
            <option v-for="o in g.items" :key="o.path" :value="o.path">{{ o.label }}</option>
          </optgroup>
        </select>
      </label>
      <label class="mf">
        <span class="mf-label">Tipo</span>
        <select :value="step.mode ?? ''" :title="ANIM_MODES.find(m => m.value === modeNow())?.hint" @change="setMode(($event.target as HTMLSelectElement).value)">
          <option value="">{{ autoLabel() }}</option>
          <option v-for="m in ANIM_MODES" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
      </label>
      <label class="mf">
        <span class="mf-label">Local</span>
        <select :value="step.aim ?? ''" title="Onde a animação atinge o alvo (Padrão: como sempre, sem mirar um ponto)" @change="setAim(($event.target as HTMLSelectElement).value)">
          <option value="">Padrão</option>
          <option v-for="a in ANIM_AIMS" :key="a.value" :value="a.value">{{ a.label }}</option>
        </select>
      </label>
      <label class="mf">
        <span class="mf-label">{{ isPixelFx(step.animation) ? 'Cor (paleta)' : 'Cor (linha da folha)' }}</span>
        <select :value="step.color ?? ''" :disabled="!!step.tint" @change="setColor(($event.target as HTMLSelectElement).value)">
          <option v-if="isPixelFx(step.animation)" value="">Paleta do efeito</option>
          <option v-for="o in OPTIONS.effectColor" :key="o.value" :value="o.value">{{ o.label }}</option>
        </select>
      </label>
      <TintField :value="step.tint" @update="setTint" />
      <SoundField :value="step.sound" @update="setSound" />
      <label v-if="!isPixelFx(step.animation)" class="mf">
        <span class="mf-label">Quadros por segundo</span>
        <input type="number" min="1" max="60" :value="step.fps ?? 15" @input="setFps(($event.target as HTMLInputElement).value)" />
      </label>
    </div>
    <PixelFxPreview v-if="isPixelFx(step.animation)" :id="pixelFxId(step.animation!)" :color="step.color" :tint="step.tint" :mode="modeNow()" :size="size" />
    <AnimPreview v-else-if="sheetFor(step.animation)" :key="(step.animation ?? '') + step.color + (step.tint ?? '')" :src="sheetFor(step.animation)!.src" :frames="sheetFor(step.animation)!.frames" :row="step.color ?? 0" :fps="step.fps ?? 15" :tint="step.tint" :size="size" />
    <p v-else class="ms-note mst-anim-none">{{ empty }}</p>
  </div>
</template>
