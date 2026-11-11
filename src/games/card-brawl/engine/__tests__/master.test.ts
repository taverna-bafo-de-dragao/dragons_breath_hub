// Página do Mestre: regras do motor de criação de cartas, salvar em memória e o patch.
import { afterEach, describe, expect, it } from 'vitest'
import { ClassEffect, CreatureClass, Rarity, Size } from '../enums'
import { breakdown } from '../cost'
import type { CreatureCardData } from '../types'
import { CARDS } from '../../play/setup'
import { EFFECT_TEMPLATES, newDefinition, validate } from '../../master/schema'
import {
  addCollection, diff, draftOf, isChanged, isOpponentChanged, master, opponentDraft, patchMarkdown, rawProfile, revertCard, revertOpponent, saveCard,
  saveOpponent, setArchetype, validateOpponent,
} from '../../master/store'
import { PERSONALITIES, PROFILES, profileFromRaw } from '../ai/personality'
import { newSetup } from '../../play/setup'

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
