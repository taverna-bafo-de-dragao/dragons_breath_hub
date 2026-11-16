// Página do Mestre: regras do motor de criação de cartas, salvar em memória e o patch.
import { afterEach, describe, expect, it } from 'vitest'
import { ClassEffect, CreatureClass, Rarity, Size } from '../enums'
import { breakdown } from '../cost'
import type { CreatureCardData } from '../types'
import { CARDS } from '../../play/setup'
import { EFFECT_TEMPLATES, newDefinition, validate } from '../../master/schema'
import {
  addCollection, diff, draftOf, isChanged, isOpponentChanged, master, opponentDraft, patchMarkdown, rawProfile, revertCard, revertOpponent, saveCard,
  saveOpponent, setArchetype, validateOpponent, collectionDraft, saveCollection, revertCollection, removeNewCollection, newPack,
  validateCollection, saveConfig, resetConfig, isConfigChanged, validateConfig,
} from '../../master/store'
import { COLLECTION_LABELS, Collection } from '../enums'
import { CATALOG } from '../economy/shop'
import { gameIcon } from '../../icons'
import { CONFIG } from '../config'
import { MatchManager } from '../manager'
import { animChain } from '../../play/animChain'
import { PERSONALITIES, PROFILES, profileFromRaw } from '../ai/personality'
import { newSetup, STARTER_DECK } from '../../play/setup'

const creature = (): CreatureCardData => draftOf('goblin_archer') as CreatureCardData
afterEach(() => {
  for (const id of Object.keys(master.saved)) revertCard(id)
  for (const id of Object.keys(master.newCollections)) delete master.newCollections[Number(id)]
})

describe('regras do motor', () => {
  it('ATK e DEF fora de 1–12 são erro', () => {
    const c = creature(); c.atk = 13
    expect(validate(c).some(i => i.level === 'erro' && i.text.includes('ATK'))).toBe(true)
  })
  it('VEL fora da regra do tamanho é aviso; Gigantesco não anda', () => {
    const c = creature(); c.size = Size.GARGANTUAN
    expect(validate(c).some(i => i.text.includes('VEL 0'))).toBe(true)
  })
  it('efeito de outra classe é erro', () => {
    const c = creature(); c.creature_class = CreatureClass.MARTIAL; c.class_effects = [ClassEffect.STEALTH]
    expect(validate(c).some(i => i.level === 'erro' && i.text.includes('outra classe'))).toBe(true)
  })
  it('Comum com efeito especial passa do permitido', () => {
    const c = creature(); c.rarity = Rarity.COMMON; c.special_effect = newDefinition()
    expect(validate(c).some(i => i.text.includes('Acima do permitido'))).toBe(true)
  })
  it('há um modelo para cada tipo de efeito', () => {
    expect(Object.keys(EFFECT_TEMPLATES).length).toBe(15)
  })
})

describe('salvar e patch', () => {
  it('salvar aplica o Nível do CardCost e troca a carta no registro do jogo', () => {
    const c = creature(); c.atk = 12; c.def = 12
    const saved = saveCard(c)
    expect(saved.lvl).toBe(breakdown(saved).level)
    expect(isChanged('goblin_archer')).toBe(true)
    expect((CARDS.get('goblin_archer') as CreatureCardData).atk).toBe(12)
  })
  it('salvar igual à original não conta como alteração; restaurar volta o registro', () => {
    saveCard(creature())
    expect(isChanged('goblin_archer')).toBe(false)
    const c = creature(); c.display_name = 'Outro'
    saveCard(c)
    revertCard('goblin_archer')
    expect(CARDS.get('goblin_archer')!.display_name).not.toBe('Outro')
  })
  it('diff lista campo a campo, inclusive dentro do efeito especial', () => {
    const before = draftOf('goblin_archer')!, after = structuredClone(before)
    after.special_effect = newDefinition()
    after.special_effect.effects.push(structuredClone(EFFECT_TEMPLATES.DamageEffect))
    const paths = diff(before, after).map(c => c.path)
    expect(paths).toContain('special_effect')
    const a2 = structuredClone(after); (a2.special_effect!.effects[0] as any).amount = 99
    expect(diff(after, a2).map(c => c.path)).toEqual(['special_effect.effects[0].amount'])
  })
  it('o patch traz a tabela de campos e o JSON da carta', () => {
    const c = creature(); c.display_name = 'Goblin Teste'; c.atk = 5
    saveCard(c)
    const md = patchMarkdown()
    expect(md).toContain('# Patch de cartas')
    expect(md).toContain('## Goblin Teste (`goblin_archer`)')
    expect(md).toContain('| `atk` |')
    expect(md).toContain('"display_name": "Goblin Teste"')
  })
  it('coleção nova ganha o próximo número, não duplica e entra no patch', () => {
    const id = addCollection('Heróis')!
    expect(id).toBeGreaterThan(41)
    expect(addCollection('heróis')).toBe(id)
    const md = patchMarkdown()
    expect(md).toContain('## Coleções novas')
    expect(md).toContain(`| ${id} | Heróis |`)
  })
})

describe('oponentes', () => {
  afterEach(() => { for (const id of Object.keys(master.opponents)) revertOpponent(id) })

  it('salvar troca o perfil no sorteio do jogo e reverter volta ao original', () => {
    const p = opponentDraft('ignar_the_forge')!
    p.display_name = 'Ignar Teste'
    p.personality.weight_enemy_hp = 7.5
    saveOpponent(p)
    expect(isOpponentChanged('ignar_the_forge')).toBe(true)
    const live = PROFILES.find(x => x.id === 'ignar_the_forge')!
    expect(live.display_name).toBe('Ignar Teste')
    expect(live.personality.weight_enemy_hp).toBe(7.5)
    // a personalidade do arquétipo, compartilhada com outros oponentes, não muda
    expect(PERSONALITIES.aggro.weight_enemy_hp).toBe(5)
    const setup = newSetup('ignar_the_forge')
    expect(setup.names[1]).toBe('Ignar Teste')
    expect(setup.personality?.weight_enemy_hp).toBe(7.5)
    revertOpponent('ignar_the_forge')
    expect(PROFILES.find(x => x.id === 'ignar_the_forge')!.display_name).toBe('Ignar, a Fornalha')
  })
  it('salvar igual ao original não conta como alteração', () => {
    saveOpponent(opponentDraft('zaruk_the_thunder')!)
    expect(isOpponentChanged('zaruk_the_thunder')).toBe(false)
  })
  it('trocar o arquétipo traz os parâmetros dele', () => {
    const p = opponentDraft('ignar_the_forge')!
    setArchetype(p, 'bulwark')
    expect(p.personality.id).toBe('bulwark')
    expect(p.personality.weight_own_hp).toBe(PERSONALITIES.bulwark.weight_own_hp)
  })
  it('regras: nome vazio e parâmetro fora da faixa são erro; sem coleção é aviso', () => {
    const p = opponentDraft('ignar_the_forge')!
    p.display_name = ' '
    p.personality.weight_board = 11
    p.collections = []
    const issues = validateOpponent(p)
    expect(issues.filter(i => i.level === 'erro')).toHaveLength(2)
    expect(issues.some(i => i.level === 'aviso')).toBe(true)
  })
  it('o patch traz o perfil no formato do ai.json, só com os parâmetros que mudaram', () => {
    const p = opponentDraft('ignar_the_forge')!
    p.personality.race_threshold = 1.25
    p.collections = [...p.collections, 9]
    saveOpponent(p)
    const raw = rawProfile(master.opponents.ignar_the_forge)
    expect(raw).toMatchObject({ personality: 'aggro', collections_current: true, overrides: { race_threshold: 1.25 } })
    expect(Object.keys(raw.overrides!)).toHaveLength(1)
    // o formato volta igual pelo carregador do jogo
    expect(profileFromRaw('ignar_the_forge', raw)).toEqual(master.opponents.ignar_the_forge)
    const md = patchMarkdown()
    expect(md).toContain('# Oponentes')
    expect(md).toContain('## Ignar, a Fornalha (`ignar_the_forge`)')
    expect(md).toContain('| `race_threshold` | `3` | `1.25` |')
    expect(md).toContain('"collections_current": true')
  })
})

describe('coleções', () => {
  afterEach(() => {
    for (const id of Object.keys(master.collections).map(Number)) revertCollection(id)
    for (const id of Object.keys(master.newCollections).map(Number)) removeNewCollection(id)
  })

  it('renomear, trocar o pacote e reverter mexe no jogo (rótulo, loja)', () => {
    const c = collectionDraft(Collection.GOBLINS)!
    // o preço que está nos dados (o Mestre pode tê-lo mudado)
    const price = CATALOG.find(p => p.collection === Collection.GOBLINS)!.price
    expect(c.pack?.price).toBe(price)
    c.label = 'Goblins Teste'
    c.pack!.price = 75
    c.description = 'Teste'
    saveCollection(c)
    expect(COLLECTION_LABELS[Collection.GOBLINS]).toBe('Goblins Teste')
    const pack = CATALOG.find(p => p.collection === Collection.GOBLINS)!
    expect(pack).toMatchObject({ price: 75, description: 'Teste' })
    // o nome novo herda o ícone do antigo
    expect(gameIcon('Goblins Teste')).toEqual(gameIcon('Goblins'))
    expect(patchMarkdown()).toContain('## Coleções alteradas')
    revertCollection(Collection.GOBLINS)
    expect(COLLECTION_LABELS[Collection.GOBLINS]).toBe('Goblins')
    expect(CATALOG.find(p => p.collection === Collection.GOBLINS)!.price).toBe(price)
  })
  it('coleção nova ganha pacote na loja e pode ser removida', () => {
    const id = addCollection('Piratas')!
    const c = collectionDraft(id)!
    c.pack = newPack(c)
    expect(c.pack.id).toBe('pack_piratas')
    saveCollection(c)
    expect(CATALOG.some(p => p.collection === id)).toBe(true)
    removeNewCollection(id)
    expect(CATALOG.some(p => p.collection === id)).toBe(false)
    expect(COLLECTION_LABELS[id]).toBeUndefined()
  })
  it('regras: nome repetido e preço negativo são erro', () => {
    const c = collectionDraft(Collection.GOBLINS)!
    c.label = 'halflings'
    c.pack!.price = -1
    expect(validateCollection(c).filter(i => i.level === 'erro')).toHaveLength(2)
  })
})

describe('configuração do motor', () => {
  afterEach(() => resetConfig())
  it('salvar aplica no motor e entra no patch; o padrão sai da lista', () => {
    saveConfig({ starting_hp: 30, anim_lunge: 260 })
    expect(CONFIG.starting_hp).toBe(30)
    expect(isConfigChanged('starting_hp')).toBe(true)
    expect(isConfigChanged('anim_lunge')).toBe(false)
    const setup = newSetup(null)
    expect(setup.config?.starting_hp).toBe(30)
    const md = patchMarkdown()
    expect(md).toContain('# Configurações do motor')
    expect(md).toContain('| `starting_hp` | Vida inicial | 20 | 30 |')
    resetConfig()
    expect(CONFIG.starting_hp).toBe(20)
  })
  it('a partida usa a vida inicial configurada', () => {
    saveConfig({ starting_hp: 33 })
    const m = new MatchManager(CARDS, 7)
    m.startMatch(STARTER_DECK, STARTER_DECK, ['A', 'B'])
    expect(m.state.players[0].hp).toBe(33)
  })
  it('valores fora da faixa são erro', () => {
    expect(validateConfig({ starting_hp: 0, anim_fps: 61 })).toHaveLength(2)
  })
})

describe('sequência de animações', () => {
  it('o 1º passo vem dos campos de sempre e os extras seguem na ordem', () => {
    const c = { attack_animation: 'res://a/1.png', attack_animation_fps: 20, attack_animation_extra: [{ animation: 'res://a/2.png', color: 3, fps: 12 }, { animation: null, color: null, fps: 15 }] }
    expect(animChain(c, 'attack')).toEqual([
      { animation: 'res://a/1.png', color: null, fps: 20, tint: null, mode: null, sound: null, aim: null },
      { animation: 'res://a/2.png', color: 3, fps: 12 },
    ])
    expect(animChain({}, 'summon')).toEqual([{ animation: null, color: null, fps: null, tint: null, mode: null, sound: null, aim: null }])
  })
  it('salvar descarta passos extras sem folha e guarda a cor do ataque', () => {
    const c = creature() as any
    c.attack_animation_color = 4
    c.summon_animation_extra = [{ animation: 'res://assets/animations/effects/10.png', color: 1, fps: 15 }, { animation: null, color: null, fps: 15 }]
    c.effect_animation_extra = [{ animation: null, color: null, fps: 15 }]
    const saved = saveCard(c) as any
    expect(saved.attack_animation_color).toBe(4)
    expect(saved.summon_animation_extra).toHaveLength(1)
    expect(saved.effect_animation_extra).toBeUndefined()
  })
})

describe('textos padrão (Mestre › Descrição)', () => {
  it('salvar troca o texto no motor e voltar ao original desfaz', async () => {
    const { saveText, revertText, isTextChanged } = await import('../../master/store')
    const { classEffectDescription } = await import('../classEffects')
    const original = classEffectDescription(1)
    saveText('classEffects', '1', 'Outro texto.')
    expect(classEffectDescription(1)).toBe('Outro texto.')
    expect(isTextChanged('classEffects', '1')).toBe(true)
    expect(patchMarkdown()).toContain('# Textos padrão')
    revertText('classEffects', '1')
    expect(classEffectDescription(1)).toBe(original)
    expect(isTextChanged('classEffects', '1')).toBe(false)
  })
})

describe('ícones dos termos (Mestre › Ícones)', () => {
  it('trocar o ícone de um elemento mantém a cor dele; voltar ao original desfaz', async () => {
    const { saveTermIcon, revertTermIcon, isIconChanged } = await import('../../master/store')
    const { gameIcon, baseGameIcon } = await import('../../icons')
    const fire = baseGameIcon('Fogo')!
    saveTermIcon('Fogo', { icon: 'mdi:mdiCrown', path: 'M1 1' })
    expect(gameIcon('Fogo')).toEqual({ path: 'M1 1', color: fire.color })
    expect(isIconChanged('Fogo')).toBe(true)
    saveTermIcon('Defensor', { icon: 'Atacar' })
    expect(gameIcon('Defensor')!.path).toBe(baseGameIcon('Atacar')!.path)
    expect(patchMarkdown()).toContain('# Ícones dos termos')
    revertTermIcon('Fogo'); revertTermIcon('Defensor')
    expect(gameIcon('Fogo')).toEqual(fire)
    expect(isIconChanged('Defensor')).toBe(false)
  })
})

describe('registros novos (botão Novo)', () => {
  it('Nova Carta: cria do tipo escolhido, entra no jogo e no patch; Remover tira de tudo', async () => {
    const { createCard, removeNewCard, isNewCard, allIds } = await import('../../master/store')
    const { parsePatch } = await import('../../patch/applyPatch')
    const c = createCard('CreatureCard', 'Golem de Teste')!
    expect(c.id).toBe('golem_de_teste')
    expect(c).toMatchObject({ $class: 'CreatureCard', display_name: 'Golem de Teste', special_effect: null, collections: [], art: null, file: 'creatures/golem_de_teste.tres' })
    expect(isNewCard(c.id)).toBe(true)
    expect(allIds()).toContain(c.id)
    expect(CARDS.get(c.id)?.display_name).toBe('Golem de Teste')
    // o mesmo nome ganha outro id
    expect(createCard('SpellCard', 'Golem de Teste')!.id).toBe('golem_de_teste_2')
    const md = patchMarkdown()
    expect(md).toContain('(`golem_de_teste`, nova)')
    expect(Object.keys(parsePatch(md).cards)).toEqual(expect.arrayContaining(['golem_de_teste', 'golem_de_teste_2']))
    for (const id of ['golem_de_teste', 'golem_de_teste_2']) removeNewCard(id)
    expect(CARDS.get('golem_de_teste')).toBeNull()
    expect(allIds()).not.toContain('golem_de_teste')
    expect(isChanged('golem_de_teste')).toBe(false)
  })
  it('Novo Oponente: entra no sorteio com o arquétipo escolhido e no patch; Remover tira', async () => {
    const { createOpponent, removeNewOpponent, opponentIds } = await import('../../master/store')
    const p = createOpponent('Rival de Teste', 'aggro')!
    expect(p.id).toBe('rival_de_teste')
    expect(p.personality.id).toBe('aggro')
    expect(PROFILES.some(x => x.id === p.id)).toBe(true)
    expect(opponentIds()).toContain(p.id)
    expect(patchMarkdown()).toContain('"rival_de_teste"')
    removeNewOpponent(p.id)
    expect(PROFILES.some(x => x.id === p.id)).toBe(false)
    expect(isOpponentChanged(p.id)).toBe(false)
  })
})

describe('Alcance no editor', () => {
  it('-1 (sem limite) fica gravado; 0 sai da carta', () => {
    const c = draftOf('spell_arcane_magic_missile')!
    c.special_effect!.pattern!.range = -1
    expect(saveCard(c).special_effect!.pattern!.range).toBe(-1)
    c.special_effect!.pattern!.range = 0
    expect('range' in saveCard(c).special_effect!.pattern!).toBe(false)
  })
})
