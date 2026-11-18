// Patch do Mestre → dados do jogo (scripts/card-brawl-patch.mjs usa estas funções).
import { describe, expect, it } from 'vitest'
import cardsJson from '../../data/cards.json'
import aiJson from '../../data/ai.json'
import shopJson from '../../data/shop.json'
import constantsJson from '../../data/constants.json'
import animationsJson from '../../data/animations.json'
import effectAnimationsJson from '../../data/effect_animations.json'
import soundsJson from '../../data/sounds.json'
import { applyPatch, parsePatch, patchBlock, setConfigDefaults, emptyPatch, type GameFiles } from '../../patch/applyPatch'

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))
import wikiJson from '../../../../../public/wiki/card-brawl/cards.json'
import configText from '../config.ts?raw'
const files = (): GameFiles => ({
  cards: clone(cardsJson) as any, wiki: clone(wikiJson) as any, ai: clone(aiJson) as any, shop: clone(shopJson) as any,
  constants: clone(constantsJson) as any, collectionIcons: {}, configText,
})

/** Um patch no formato antigo (sem o bloco de dados), como o primeiro que o Mestre gerou. */
function legacyPatch(): string {
  const card = clone((cardsJson as any).halfling_hero)
  card.atk = 7
  card.lvl = 7
  card.rarity = 4
  card.special_effect = {
    $class: 'EffectDefinition', display_name: 'Maçãs Mágicas', trigger: 12,
    pattern: { $class: 'TargetPattern', shape: 7, side: 1, filter: 0, max_targets: -1, radius: 1, can_target_summoner: false },
    effects: [{ $class: 'HealEffect', amount: 3, use_source_lvl: false, kind: 1 }], continuous: true,
  }
  return [
    '# Patch de cartas, oponentes, coleções e configurações — Card Brawl Tactics', '',
    '## Herói Halfling (`halfling_hero`)', '', '| Campo | Antes | Depois |', '|---|---|---|', '| `atk` | `4` | `5` |', '',
    '```json', JSON.stringify(card, null, 2), '```', '',
    '# Configurações do motor', '', '```json', JSON.stringify({ starting_coins: 1234 }, null, 2), '```', '',
  ].join('\n')
}

describe('leitura do patch', () => {
  it('formato antigo: cartas e configurações pelos blocos de cada seção', () => {
    const p = parsePatch(legacyPatch())
    expect(Object.keys(p.cards)).toEqual(['halfling_hero'])
    expect(p.config).toEqual({ starting_coins: 1234 })
  })
  it('formato novo: o bloco de dados tem prioridade', () => {
    const data = { ...emptyPatch(), config: { starting_hp: 25 }, newCollections: { 42: 'Piratas' } }
    const p = parsePatch('# Patch\n\n```json\n{"starting_coins": 1}\n```\n\n' + patchBlock(data))
    expect(p.config).toEqual({ starting_hp: 25 })
    expect(p.newCollections).toEqual({ 42: 'Piratas' })
  })
})

describe('aplicação', () => {
  it('troca a carta, refaz a entrada da Wiki e muda o padrão da configuração', () => {
    const f = files()
    const r = applyPatch(f, parsePatch(legacyPatch()))
    expect(r.changed).toMatchObject({ cards: true, wiki: true, config: true })
    expect((f.cards as any).halfling_hero.atk).toBe(7)
    const w = f.wiki.cards.find((c: any) => c.id === 'halfling_hero')
    expect(w).toMatchObject({ atk: 7, lvl: 7, headerCost: 7, rarity: 'Lendária', rarityRank: 4 })
    expect(w.effect).toMatchObject({ text: 'Maçãs Mágicas', continuous: true, parts: ['Restaura 3 de vida'] })
    // linhas da Wiki: efeitos de classe, ativador, forma e o efeito, com os ícones que a Wiki já usa
    expect(w.entries.map((e: any) => e.name)).toEqual([...w.classEffects, 'Redenção', 'Alvo: Todo o tabuleiro', ''])
    expect(w.entries.every((e: any) => e.icon)).toBe(true)
    // imagens e campos que o patch não mexe ficam
    expect(w.sprite).toEqual((wikiJson as any).cards.find((c: any) => c.id === 'halfling_hero').sprite)
    expect(f.configText).toContain('  starting_coins: 1234,')
    expect(f.configText.match(/starting_coins/g)).toHaveLength(2)
  })
  it('configuração desconhecida vira aviso', () => {
    expect(setConfigDefaults(configText, { nao_existe: 1 }).unknown).toEqual(['nao_existe'])
  })
  it('coleção: renomeia, guarda o ícone antigo, cria e tira pacote; oponente entra em ai.json', () => {
    const f = files()
    const r = applyPatch(f, {
      ...emptyPatch(),
      newCollections: { 42: 'Piratas' },
      collections: {
        26: { id: 26, label: 'Goblins Malvados', icon: '', description: 'Teste', pack: { id: 'pack_goblins', display_name: 'Goblins', required_account_level: 1, price: 75, card_count: 5 } },
        42: { id: 42, label: 'Piratas', icon: 'mdi:mdiPirate', iconPath: 'M0 0', description: 'Yarr', pack: { id: 'pack_piratas', display_name: 'Piratas', required_account_level: 2, price: 60, card_count: 5 } },
      },
      opponents: { ignar_the_forge: { display_name: 'Ignar', personality: 'aggro', collections: [11], collections_current: true, overrides: { race_threshold: 1.5 } } },
    })
    expect(r.changed).toMatchObject({ constants: true, shop: true, collectionIcons: true, ai: true })
    expect(f.constants.GameEnums.COLLECTION_LABELS['26']).toBe('Goblins Malvados')
    expect(f.constants.GameEnums.COLLECTION_LABELS['42']).toBe('Piratas')
    expect(f.collectionIcons['26']).toEqual({ icon: 'Goblins' })
    expect(f.collectionIcons['42']).toEqual({ icon: 'mdi:mdiPirate', path: 'M0 0' })
    expect(f.shop.packs.find(p => p.collection === 26)).toMatchObject({ price: 75, description: 'Teste' })
    expect(f.shop.packs.find(p => p.collection === 42)).toMatchObject({ id: 'pack_piratas', price: 60 })
    // o perfil guarda o que o Mestre não edita (retrato, $class)
    expect(f.ai.profiles.ignar_the_forge).toMatchObject({ $class: 'OpponentProfile', display_name: 'Ignar', overrides: { race_threshold: 1.5 } })
  })
})

describe('animações padrão no patch', () => {
  it('o bloco de dados leva os sons dos eventos para data/sounds.json', () => {
    const f = { ...files(), sounds: { ...(soundsJson as Record<string, string | null>) } }
    const r = applyPatch(f, { ...emptyPatch(), sounds: { cursor: null, card: 'sfx/system/select.wav' } })
    expect(r.changed.sounds).toBe(true)
    expect(f.sounds).toMatchObject({ cursor: null, card: 'sfx/system/select.wav', splash: 'sfx/system/splash_art.mp3' })
  })
  it('o bloco de dados leva as animações de efeitos de classe e condições para data/effect_animations.json', () => {
    const f = { ...files(), effectAnimations: JSON.parse(JSON.stringify(effectAnimationsJson)) }
    const shield = { animation: 'pixelfx:holy/halo', color: null, fps: 15, tint: '#ff00aa' }
    const r = applyPatch(f, { ...emptyPatch(), effectAnimations: { classEffects: { 16: shield }, statuses: {} } })
    expect(r.changed.effectAnimations).toBe(true)
    expect(f.effectAnimations.classEffects['16']).toEqual(shield)
    expect(f.effectAnimations.statuses['15']).toEqual((effectAnimationsJson as any).statuses['15'])
  })
  it('o bloco de dados leva as animações do elemento para data/animations.json', () => {
    const f = { ...files(), animations: JSON.parse(JSON.stringify(animationsJson)) }
    const fire = { ...(animationsJson as any)['1'], summon: { animation: 'res://assets/animations/effects/24.png', color: 3, fps: 12 } }
    const r = applyPatch(f, { ...emptyPatch(), animations: { 1: fire } })
    expect(r.changed.animations).toBe(true)
    expect((f.animations as any)['1'].summon).toEqual({ animation: 'res://assets/animations/effects/24.png', color: 3, fps: 12 })
    expect((f.animations as any)['2']).toEqual((animationsJson as any)['2'])
  })
})

describe('textos padrão no patch', () => {
  it('a descrição de um efeito de classe vai para constants.json, o glossário e as linhas das cartas da Wiki', () => {
    const f = files()
    const before = (f.constants as any).ClassEffectRegistry.TABLE['1'].description
    const r = applyPatch(f, { ...emptyPatch(), texts: { classEffects: { 1: 'Texto novo do Defensor.' } } })
    expect(r.changed.constants).toBe(true)
    expect((f.constants as any).ClassEffectRegistry.TABLE['1'].description).toBe('Texto novo do Defensor.')
    expect(f.wiki.glossary.classEffects.find((g: any) => g.name === 'Defensor').description).toBe('Texto novo do Defensor.')
    const lines = f.wiki.cards.flatMap((c: any) => c.entries ?? []).filter((e: any) => e.name === 'Defensor')
    expect(lines.length).toBeGreaterThan(0)
    expect(lines.every((e: any) => e.description === 'Texto novo do Defensor.')).toBe(true)
    expect(before).not.toBe('Texto novo do Defensor.')
  })
  it('chave desconhecida vira aviso', () => {
    const r = applyPatch(files(), { ...emptyPatch(), texts: { statuses: { 999: 'x' } } })
    expect(r.warnings.some(w => w.includes('999'))).toBe(true)
  })
})

describe('ícones dos termos no patch', () => {
  it('grava a escolha em data/term_icons.json e null tira a troca', () => {
    const f = { ...files(), termIcons: { Defensor: { icon: 'Atacar' } } as Record<string, { icon: string; path?: string }> }
    const r = applyPatch(f, { ...emptyPatch(), icons: { Fogo: { icon: 'mdi:mdiCrown', path: 'M1 1' }, Defensor: null } })
    expect(r.changed.termIcons).toBe(true)
    expect(f.termIcons).toEqual({ Fogo: { icon: 'mdi:mdiCrown', path: 'M1 1' } })
  })
})

describe('registros novos no patch', () => {
  it('carta nova com arte já usada: entra em cards.json e ganha a entrada da Wiki com o mesmo sprite', () => {
    const f = files()
    const card = clone((cardsJson as any).halfling_rogue)
    Object.assign(card, { id: 'test_new_rogue', display_name: 'Ladino de Teste', file: 'creatures/test_new_rogue.tres', collections: [] })
    const r = applyPatch(f, { ...emptyPatch(), cards: { test_new_rogue: card } })
    expect(f.cards.test_new_rogue.display_name).toBe('Ladino de Teste')
    expect(r.changed.wiki).toBe(true)
    expect(r.warnings).toEqual([])
    const w = f.wiki.cards.find((x: any) => x.id === 'test_new_rogue')
    const same = f.wiki.cards.find((x: any) => x.id === 'halfling_rogue')
    expect(w).toMatchObject({ name: 'Ladino de Teste', kind: 'Criatura', artPath: card.art, art: same.art, sprite: same.sprite, creatureClass: 'Especialista' })
  })
  it('carta nova com arte própria: o nome das imagens segue a exportação da Wiki, com aviso', () => {
    const f = files()
    const card = clone((cardsJson as any).halfling_rogue)
    Object.assign(card, { id: 'test_new_art', display_name: 'Arte Nova', art: 'res://assets/characters/humanoids/test hero/TestHero.png' })
    const r = applyPatch(f, { ...emptyPatch(), cards: { test_new_art: card } })
    const w = f.wiki.cards.find((x: any) => x.id === 'test_new_art')
    expect(w.art).toBe('assets_characters_humanoids_test-hero_testhero_0_0_16_16.png')
    expect(w.sprite).toEqual({ src: 'assets_characters_humanoids_test-hero_testhero.png', frames: 4, w: 16, h: 16 })
    expect(w.group).toBe('humanoids')
    expect(r.warnings.join(' ')).toContain('test_new_art')
  })
  it('oponente novo ganha $class e retrato padrão', () => {
    const f = files()
    applyPatch(f, { ...emptyPatch(), opponents: { test_new_opp: { display_name: 'Novo', personality: 'midrange', collections: [7], collections_current: true } as any } })
    expect(f.ai.profiles.test_new_opp).toMatchObject({ $class: 'OpponentProfile', display_name: 'Novo', personality: 'midrange', collections: [7] })
    expect(typeof f.ai.profiles.test_new_opp.portrait).toBe('string')
  })
})

describe('telas no patch', () => {
  it('a transição vai para data/screens.json', () => {
    const f = { ...files(), screens: { transition: 'transitions/diamond-wipe' } as Record<string, string | null> }
    const r = applyPatch(f, { ...emptyPatch(), screens: { transition: 'transitions/iris' } })
    expect(f.screens.transition).toBe('transitions/iris')
    expect(r.changed.screens).toBe(true)
  })
})
