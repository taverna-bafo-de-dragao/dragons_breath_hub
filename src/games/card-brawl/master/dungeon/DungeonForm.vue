<script setup lang="ts">
// Formulário de uma Masmorra (docs/MASMORRA.md, seção 6): texto, cenário e tema; tamanho do mapa e
// corredores; portas trancadas; totais e tabelas de sorteio; chefe; recompensa e requisito.
import { computed } from 'vue'
import { Castle, Map as MapIcon, Lock, Dices, Crown, Gift } from 'lucide-vue-next'
import { CardType, COLLECTION_LABELS, ELEMENT_LABELS } from '../../engine/enums'
import { PROFILES } from '../../engine/ai/personality'
import { LIMITS, type DungeonDef, type EnemyGroupDef, type ItemDef, type KeyTypeDef, type RoomDef } from '../../dungeon/data'
import { currentRecord, recordIds } from '../dungeonStore'
import { master } from '../store'
import GameIcon from '../../GameIcon.vue'
import CardPick from './CardPick.vue'
import { DEFAULT_WEATHER, WEATHER_OPTIONS } from '../../play/scenarioLook'
import WeightTable from './WeightTable.vue'

const props = defineProps<{ rec: DungeonDef }>()
const m = props.rec

const opts = <T extends { id: string; name: string }>(kind: 'rooms' | 'groups' | 'items' | 'keys' | 'dungeons') => computed(() => {
  void master.dungeons[kind]
  return recordIds(kind).map(id => currentRecord<any>(kind, id) as T).filter(Boolean)
})
const rooms = opts<RoomDef>('rooms')
const groups = opts<EnemyGroupDef>('groups')
const items = opts<ItemDef>('items')
const keys = computed(() => opts<KeyTypeDef>('keys').value.slice().sort((a, b) => a.order - b.order))
const dungeons = computed(() => opts<DungeonDef>('dungeons').value.filter(d => d.id !== m.id))
const elements = Object.entries(ELEMENT_LABELS).map(([v, label]) => ({ value: Number(v), label }))
const collections = computed(() => Object.entries(COLLECTION_LABELS).map(([v, label]) => ({ value: Number(v), label })))
const opponents = computed(() => PROFILES.map(p => ({ id: p.id, name: p.display_name })).sort((a, b) => a.name.localeCompare(b.name)))
const setLock = (k: string, v: string) => { m.locks[k] = v === '' ? 0 : Number(v) }
/** O nome do clima padrão do elemento escolhido, para a opção "Padrão". */
const defaultWeather = computed(() => {
  const d = DEFAULT_WEATHER[m.element]
  return d ? WEATHER_OPTIONS.find(o => o.value === 'pixelfx:' + d.fx)?.label ?? d.fx : 'nenhum'
})
</script>

<template>
  <section class="mst-box">
    <h3><Castle :size="18" /> Masmorra</h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Nome</span><input v-model="m.name" type="text" /></label>
      <label class="mf"><span class="mf-label">Elemento-tema <small>· cor do mapa e Grupos do elemento</small></span>
        <span class="mf-pick"><GameIcon :name="ELEMENT_LABELS[m.element]" :size="18" />
          <select v-model.number="m.element"><option v-for="e in elements" :key="e.value" :value="e.value">{{ e.label }}</option></select>
        </span>
      </label>
      <label class="mf"><span class="mf-label">Clima <small>· animação sobre o mapa</small></span>
        <select :value="m.weather ?? ''" @change="m.weather = ($event.target as HTMLSelectElement).value">
          <option value="">Padrão do elemento ({{ defaultWeather }})</option>
          <option value="none">Nenhum</option>
          <option v-for="w in WEATHER_OPTIONS" :key="w.value" :value="w.value">{{ w.label }}</option>
        </select>
      </label>
      <label class="mf"><span class="mf-label">Cor do clima <small>· vazio = a do padrão</small></span>
        <span class="dg-color">
          <input type="color" :value="m.weather_tint || '#ffffff'" @input="m.weather_tint = ($event.target as HTMLInputElement).value" />
          <input type="text" :value="m.weather_tint ?? ''" placeholder="Nenhuma" @change="m.weather_tint = ($event.target as HTMLInputElement).value.trim() || null" />
        </span>
      </label>
      <label class="mf"><span class="mf-label">Cenário <small>· ativo em toda batalha</small></span><CardPick v-model="m.scenario" :type="CardType.SCENARIO" placeholder="Nenhum" /></label>
      <label class="mf mf-textarea"><span class="mf-label">Texto de entrada <small>· mostrado ao entrar</small></span><textarea v-model="m.intro" rows="3"></textarea></label>
    </div>
  </section>

  <section class="mst-box">
    <h3><MapIcon :size="18" /> Mapa <small>salas e corredores (o raio de cada sala vem da própria Sala)</small></h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Salas, mínimo</span><input v-model.number="m.rooms_min" type="number" :min="LIMITS.rooms.min" :max="LIMITS.rooms.max" /></label>
      <label class="mf"><span class="mf-label">Salas, máximo</span><input v-model.number="m.rooms_max" type="number" :min="LIMITS.rooms.min" :max="LIMITS.rooms.max" /></label>
      <label class="mf"><span class="mf-label">Corredor, mínimo <small>· casas</small></span><input v-model.number="m.corridor_min" type="number" :min="LIMITS.corridor.min" :max="LIMITS.corridor.max" /></label>
      <label class="mf"><span class="mf-label">Corredor, máximo <small>· casas</small></span><input v-model.number="m.corridor_max" type="number" :min="LIMITS.corridor.min" :max="LIMITS.corridor.max" /></label>
      <label class="mf"><span class="mf-label">Curva no corredor <small>· {{ Math.round(m.corridor_bend * 100) }}%</small></span><input v-model.number="m.corridor_bend" type="range" min="0" max="1" step="0.05" /></label>
      <label class="mf"><span class="mf-label">Ligações extras <small>· {{ Math.round(m.extra_links * 100) }}%</small></span><input v-model.number="m.extra_links" type="range" min="0" max="1" step="0.05" /></label>
    </div>
    <h4>Tabela de salas</h4>
    <WeightTable :list="m.rooms" :options="rooms" empty="Vazia: sorteia entre todas as Salas, cada uma com o peso dela." />
  </section>

  <section class="mst-box">
    <h3><Lock :size="18" /> Portas trancadas <small>quantas de cada tipo; a chave fica sempre antes da porta</small></h3>
    <div class="mgrid">
      <label v-for="k in keys" :key="k.id" class="mf">
        <span class="mf-label"><i class="dg-dot" :style="{ background: k.color }"></i>{{ k.name }}</span>
        <input type="number" min="0" max="20" :value="m.locks[k.id] ?? 0" @input="setLock(k.id, ($event.target as HTMLInputElement).value)" />
      </label>
    </div>
  </section>

  <section class="mst-box">
    <h3><Dices :size="18" /> Conteúdo <small>totais e tabelas de sorteio</small></h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Grupos, máximo</span><input v-model.number="m.groups_max" type="number" min="0" max="99" /></label>
      <label class="mf"><span class="mf-label">Invocadores, máximo</span><input v-model.number="m.summoners_max" type="number" min="0" max="99" /></label>
      <label class="mf"><span class="mf-label">Itens, máximo</span><input v-model.number="m.items_max" type="number" min="0" max="99" /></label>
      <label class="mf"><span class="mf-label">Poção a cada N salas <small>· 0 = sem garantia</small></span><input v-model.number="m.potion_every" type="number" min="0" max="99" /></label>
    </div>
    <h4>Grupos de Inimigos</h4>
    <WeightTable :list="m.groups" :options="groups" empty="Vazia: sorteia entre todos os Grupos." />
    <h4>Itens</h4>
    <WeightTable :list="m.items" :options="items" empty="Vazia: sorteia entre todos os Itens, cada um com o peso dele." />
  </section>

  <section class="mst-box">
    <h3><Crown :size="18" /> Chefe <small>a sala mais distante da Entrada</small></h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Oponente</span>
        <select v-model="m.boss.opponent"><option :value="null">Nenhum</option><option v-for="o in opponents" :key="o.id" :value="o.id">{{ o.name }}</option></select>
      </label>
      <label class="mf mf-textarea"><span class="mf-label">Fala na tela de versus</span><textarea v-model="m.boss.line" rows="2"></textarea></label>
    </div>
  </section>

  <section class="mst-box">
    <h3><Gift :size="18" /> Recompensa e campanha <small>as moedas vêm a cada conclusão; a carta, só na primeira</small></h3>
    <div class="mgrid">
      <label class="mf"><span class="mf-label">Moedas</span><input v-model.number="m.reward.coins" type="number" min="0" max="99999" /></label>
      <label class="mf"><span class="mf-label">Carta fixa</span><CardPick v-model="m.reward.card" placeholder="Nenhuma" /></label>
      <label class="mf"><span class="mf-label">Ou uma carta sorteada da coleção</span>
        <select v-model="m.reward.collection"><option :value="null">Nenhuma</option><option v-for="c in collections" :key="c.value" :value="c.value">{{ c.label }}</option></select>
      </label>
      <label class="mf"><span class="mf-label">Exige concluir</span>
        <select v-model="m.requires.dungeon"><option :value="null">Nenhuma</option><option v-for="d in dungeons" :key="d.id" :value="d.id">{{ d.name }}</option></select>
      </label>
      <label class="mf"><span class="mf-label">Ordem na campanha <small>· a menor vem primeiro</small></span><input type="number" min="0" max="99" :value="m.order ?? 0" @input="m.order = Number(($event.target as HTMLInputElement).value) || 0" /></label>
      <label class="mf"><span class="mf-label">Nível de conta mínimo</span><input v-model.number="m.requires.level" type="number" min="1" :max="LIMITS.level.max" /></label>
    </div>
  </section>
</template>
