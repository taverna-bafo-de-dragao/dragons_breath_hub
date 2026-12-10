<script setup lang="ts">
// Linha do tempo de verdade: um eixo horizontal com marcações de ano em intervalos redondos (1, 2, 5,
// 10, 50…) e cada Evento no ponto do seu ano (when.sort), num cartão acima ou abaixo do eixo. Cartões
// alternam acima e abaixo; eventos próximos não se empilham: o eixo se estica ali (as marcações
// acompanham). Rola na horizontal quando o período é longo.
import { computed } from 'vue'
import PageIcon from './PageIcon.vue'
import type { Page } from './types'

const props = defineProps<{ events: Page[]; base: string }>()

const CARD_W = 156
const CARD_H = 74
const ROW = CARD_H + 12
const PAD = CARD_W / 2 + 8
const TICK_PX = 110
const AXIS_GAP = 16
const LABELS_H = 26

/** Passo "redondo" (1, 2, 5 × 10ⁿ) para ~`target` marcações no período. */
function niceStep(span: number, target = 8): number {
  const raw = Math.max(span, 1) / target
  const pow = 10 ** Math.floor(Math.log10(raw))
  const f = raw / pow
  return Math.max(1, (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * pow)
}

const layout = computed(() => {
  const evs = props.events.filter(e => e.when).map(e => ({ page: e, year: e.when!.sort, label: e.when!.label.trim() }))
  if (!evs.length) return null
  const min = Math.min(...evs.map(e => e.year)), max = Math.max(...evs.map(e => e.year))
  const step = niceStep(max - min)
  let lo = Math.floor(min / step) * step, hi = Math.ceil(max / step) * step
  if (hi === lo) { lo -= step; hi += step }
  const ticks: number[] = []
  for (let y = lo; y <= hi + step / 2; y += step) ticks.push(y)
  // escala proporcional ao tempo, mas sem empilhar: cada evento fica a pelo menos meio cartão do anterior
  // (eles alternam acima/abaixo do eixo, então vizinhos do mesmo lado ficam a um cartão inteiro)
  const base = Math.max(720, (ticks.length - 1) * TICK_PX + 2 * PAD)
  const bx = (y: number) => PAD + ((y - lo) / (hi - lo)) * (base - 2 * PAD)
  const MIN = (CARD_W + 10) / 2
  const xs: number[] = []
  evs.forEach((e, i) => { xs.push(i ? Math.max(bx(e.year), xs[i - 1] + MIN) : bx(e.year)) })
  // os anos seguem a mesma deformação: interpolação entre os pontos (ano, x) dos eventos
  const shift = xs[xs.length - 1] - bx(evs[evs.length - 1].year)
  const anchors: [number, number][] = [[lo, PAD]]
  evs.forEach((e, i) => { if (e.year > anchors[anchors.length - 1][0]) anchors.push([e.year, xs[i]]) })
  if (hi > anchors[anchors.length - 1][0]) anchors.push([hi, bx(hi) + shift])
  const x = (y: number) => {
    for (let k = 1; k < anchors.length; k++) {
      const [y0, x0] = anchors[k - 1], [y1, x1] = anchors[k]
      if (y <= y1) return x0 + ((y - y0) / (y1 - y0 || 1)) * (x1 - x0)
    }
    return anchors[anchors.length - 1][1]
  }
  const width = Math.max(base, anchors[anchors.length - 1][1] + PAD, xs[xs.length - 1] + PAD)

  const placed = evs.map((e, i) => {
    const cx = xs[i]
    const left = Math.min(Math.max(cx - CARD_W / 2, 0), width - CARD_W)
    return { ...e, cx, left, above: i % 2 === 0, level: 0 }
  })
  const up = Math.max(0, ...placed.filter(p => p.above).map(p => p.level + 1))
  const down = Math.max(0, ...placed.filter(p => !p.above).map(p => p.level + 1))
  const axisY = 8 + up * ROW + AXIS_GAP
  const height = axisY + LABELS_H + down * ROW + 8
  const cards = placed.map(p => {
    const top = p.above ? axisY - AXIS_GAP - (p.level + 1) * ROW + 12 : axisY + LABELS_H + p.level * ROW
    // haste do cartão até o eixo
    const stem = p.above ? { top: top + CARD_H, height: axisY - (top + CARD_H) } : { top: axisY, height: top - axisY }
    return { ...p, top, stem }
  })
  return { width, height, axisY, ticks: ticks.map(t => ({ year: t, x: x(t) })), cards }
})
</script>

<template>
  <div v-if="layout" class="hs-tl" role="list" aria-label="Linha do tempo">
    <div class="hs-tl-canvas" :style="{ width: `${layout.width}px`, height: `${layout.height}px` }">
      <div class="hs-tl-axis" :style="{ top: `${layout.axisY}px` }"></div>
      <template v-for="t in layout.ticks" :key="t.year">
        <span class="hs-tl-tick" :style="{ left: `${t.x}px`, top: `${layout.axisY - 6}px` }"></span>
        <span class="hs-tl-year" :style="{ left: `${t.x}px`, top: `${layout.axisY + 8}px` }">{{ t.year }}</span>
      </template>
      <template v-for="c in layout.cards" :key="c.page.id">
        <span class="hs-tl-stem" :style="{ left: `${c.cx}px`, top: `${c.stem.top}px`, height: `${Math.max(0, c.stem.height)}px` }"></span>
        <span class="hs-tl-dot" :style="{ left: `${c.cx}px`, top: `${layout.axisY}px` }"></span>
        <RouterLink role="listitem" class="hs-tl-card" :class="{ below: !c.above }" :to="`${base}/${c.page.id}`"
          :style="{ left: `${c.left}px`, top: `${c.top}px`, width: `${CARD_W}px`, height: `${CARD_H}px` }"
          :title="[c.label || c.year, c.page.title, c.page.summary].filter(Boolean).join(' · ')">
          <span class="hs-tl-ic"><PageIcon :page="c.page" /></span>
          <span class="hs-tl-txt">
            <small>{{ c.label || `Ano ${c.year}` }}</small>
            <b>{{ c.page.title }}</b>
          </span>
        </RouterLink>
      </template>
    </div>
  </div>
</template>
