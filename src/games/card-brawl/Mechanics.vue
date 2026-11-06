<script setup>
// Glossário de mecânicas, lido das mesmas tabelas que o jogo usa.
import { computed } from 'vue'
import { wiki, img } from './data.js'
const g = computed(() => wiki.glossary)
const byClass = computed(() => {
  const m = {}
  for (const e of g.value.classEffects) (m[e.class] ||= []).push(e)
  return m
})
const classIcon = name => g.value.classes.find(c => c.name === name)?.icon
const lines = s => (s || '').split('\n').filter(Boolean)
</script>

<template>
  <div class="cbw-mech">
    <section class="cbw-box">
      <h2>Como funciona uma partida</h2>
      <ul class="cbw-rules">
        <li>Cada Invocador começa com <b>20 de vida</b> e compra uma mão inicial de <b>5 cartas</b> de um baralho de exatamente <b>20 cartas</b>.</li>
        <li>Rola-se um <b>d20</b> para cada jogador; o maior valor começa.</li>
        <li>O <b>Nível</b> de uma carta é o seu custo em <b>EXP</b>. Magias não gastam EXP: pedem <b>Energia Elemental</b>, ou seja, um número mínimo de criaturas aliadas do mesmo elemento em campo.</li>
        <li>Criaturas são posicionadas num tabuleiro em grade e têm <b>ATK</b> (ataque), <b>DEF</b> (defesa) e <b>VEL</b> (casas por movimento, definida pelo tamanho).</li>
        <li>Quando uma criatura morre, o seu Invocador perde vida igual ao Nível dela. A partida acaba quando um Invocador chega a 0.</li>
        <li>Todo efeito especial segue o mesmo trilho: <b>Ativador</b> (quando) → <b>Alvo</b> (onde e em quem) → <b>Efeito</b> (o quê).</li>
      </ul>
    </section>

    <section class="cbw-box">
      <h2>Efeitos de classe</h2>
      <p class="cbw-note">Cada criatura pertence a uma classe e carrega efeitos passivos dela.</p>
      <div class="cbw-classes">
        <div v-for="(list, cls) in byClass" :key="cls">
          <h3><img v-if="classIcon(cls)" :src="img(classIcon(cls))" alt="" />{{ cls }}</h3>
          <div v-for="e in list" :key="e.name" class="cbw-entry">
            <img :src="img(e.icon)" alt="" />
            <div><b>{{ e.name }}</b><p>{{ e.description }}</p></div>
          </div>
        </div>
      </div>
    </section>

    <div class="cbw-cols">
      <section class="cbw-box">
        <h2>Ativadores</h2>
        <div v-for="e in g.triggers" :key="e.name" class="cbw-entry">
          <img v-if="e.icon" :src="img(e.icon)" alt="" /><span v-else class="cbw-noicon"></span>
          <div><b>{{ e.name }}</b><p>{{ e.description }}</p></div>
        </div>
      </section>
      <section class="cbw-box">
        <h2>Formas de alvo</h2>
        <div v-for="e in g.shapes" :key="e.name" class="cbw-entry">
          <img v-if="e.icon" :src="img(e.icon)" alt="" /><span v-else class="cbw-noicon"></span>
          <div><b>{{ e.name }}</b><p v-for="l in lines(e.description)" :key="l">{{ l }}</p></div>
        </div>
      </section>
    </div>

    <section class="cbw-box">
      <h2>Condições</h2>
      <div class="cbw-grid2">
        <div v-for="e in g.statuses" :key="e.name" class="cbw-entry">
          <img v-if="e.icon" :src="img(e.icon)" alt="" /><span v-else class="cbw-noicon"></span>
          <div><b>{{ e.name }}</b><p>{{ e.description }}</p></div>
        </div>
      </div>
    </section>

    <section class="cbw-box">
      <h2>Elementos</h2>
      <div class="cbw-chips">
        <span v-for="e in g.elements" :key="e.name" class="cbw-badge"><img v-if="e.icon" :src="img(e.icon)" alt="" />{{ e.name }}</span>
      </div>
      <h2 style="margin-top:18px">Raridades</h2>
      <div class="cbw-chips"><span v-for="r in g.rarities" :key="r" class="cbw-badge">{{ r }}</span></div>
      <h2 style="margin-top:18px">Tamanhos</h2>
      <div class="cbw-chips"><span v-for="r in g.sizes" :key="r" class="cbw-badge">{{ r }}</span></div>
    </section>
  </div>
</template>
