<script setup>
// Bloco :::calculadora — monta um Poder com as regras do Cap. 8 e mostra o custo em R$ (unidades):
// Efeitos (base + itens adicionais) + Alvo + Alcance + Duração. Usa o mesmo editor da ficha.
import { reactive, computed } from 'vue'
import MdiIcon from '../../../components/MdiIcon.vue'
import PowerEditor from './PowerEditor.vue'
import { powerCost } from '../lib/powers.js'
import CostTag from './CostTag.vue'

defineProps({ node: Object })

const power = reactive({ nome: '', attr: 'com', nivel: 'exagerado', uso: 'Ação', alvo: 'rival', extras: 1, alcance: 2, dur: 'inst', efeitos: [{ id: 'dano', extra: 1 }], desc: '' })
const total = computed(() => powerCost(power).total)
</script>

<template>
  <div class="hp-calc">
    <div class="hp-calc-head"><MdiIcon name="calculator-variant" :size="22" /><b>Calculadora de Poder</b><span>Monte o Poder com a Suprema Corte e veja o custo em Orçamento. Começa com o exemplo do livro.</span></div>
    <div class="hp-calc-body">
      <PowerEditor :power="power" breakdown compact />
      <div class="hp-calc-out">
        <div class="hp-calc-total"><CostTag :units="total" :size="26" class="big" /><span>por uso</span></div>
        <p class="hp-calc-warn"><MdiIcon name="handshake" :size="16" /> Temporários e Permanentes ativos contam no Limite de Aliados.</p>
        <p class="hp-calc-warn"><MdiIcon name="stamper" :size="16" /> Inconstitucional: cada uso dá 1 Processo à Suprema Corte.</p>
      </div>
    </div>
  </div>
</template>
