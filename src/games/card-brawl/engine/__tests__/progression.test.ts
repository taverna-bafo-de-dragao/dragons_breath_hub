// Porte de test/economy_progression_test.gd, leveling_test.gd e deck_storage_test.gd.
import { beforeEach, describe, expect, it } from 'vitest'
import { CardType, Collection, MatchPhase, Rarity } from '../enums'
import { BASIC_COLLECTION, cardType, collectionsOf, isInCollection } from '../cards'
import { MatchManager } from '../manager'
import { Rng } from '../rng'
import { STARTING_HP } from '../player'
import { CATALOG, ODDS, PITY_PACKS, REFUSAL_TEXT, advancePity, buyPack, isStocked, openPack, packPool, poolByRarity, refusal, rollRarity, type BoosterPack } from '../economy/shop'
import { MASTERY_PER_WIN, MAX_ACCOUNT_LEVEL, SKILLS, FIRST_STEP, levelFor, levelProgress, skillById, stepCost, totalFor, unlockedFor } from '../economy/levels'
import { DECK_SIZE, MINIMUM_COLLECTION, MemoryStore, PROGRESS_KEY, PlayerProgress, SALE_VALUE, STARTER_DECK_NAME, STARTING_AVATAR, STARTING_COINS } from '../economy/progress'
import { settleMatch } from '../economy/rewards'
import { FILTER_AXES, queryCards } from '../economy/query'
import { CARDS, started, starterDeck } from './fixture'
import { CONFIG } from '../config'

let progress: PlayerProgress
const fresh = (store = new MemoryStore()) => { const p = new PlayerProgress(CARDS, starterDeck(), store); p.load(); return p }
// as contas destes testes partem do nível 1, qualquer que seja o nível inicial configurado no Mestre
beforeEach(() => { CONFIG.starting_level = 1; progress = fresh() })

const ended = (winner: number, turns = 10, hp = STARTING_HP, cards = 5) => {
  const m = started()
  m.state.phase = MatchPhase.ENDED
  m.state.winner = winner
  m.state.turnNumber = turns
  m.state.getPlayer(0).hp = hp
  m.state.getPlayer(0).cardsPlayed = cards
  return m.state
}

describe('começo de jogo', () => {
  it('o baralho inicial é exatamente um baralho legal', () => {
    expect(progress.validateDeck(starterDeck())).toEqual([])
  })
  it('um jogador novo tem o baralho inicial, a carta do avatar e 3000 moedas', () => {
    expect(progress.totalCards()).toBe(DECK_SIZE + 1)
    expect(progress.owns(STARTING_AVATAR)).toBe(true)
    for (const id of starterDeck()) expect(progress.owns(id)).toBe(true)
    expect(progress.coins).toBe(STARTING_COINS)
  })
  it('um jogador novo pode jogar com o baralho que tem, já salvo', () => {
    expect(progress.deckNames()).toContain(STARTER_DECK_NAME)
    expect(progress.validateOwned(progress.getDeck(STARTER_DECK_NAME))).toEqual([])
  })
  it('um jogador novo é o Viajante, com o Adventurous Adolescent de avatar', () => {
    expect(progress.displayName).toBe('Viajante')
    expect(progress.avatar).toBe(STARTING_AVATAR)
  })
})

describe('baralhos', () => {
  it('precisa de exatamente 20 cartas', () => {
    expect(progress.validateDeck(starterDeck().slice(1)).length).toBeGreaterThan(0)
    expect(progress.validateDeck([...starterDeck(), starterDeck()[0]]).length).toBeGreaterThan(0)
  })
  it('recusa carta desconhecida', () => {
    const ids = starterDeck(); ids[0] = 'nao_existe'
    expect(progress.validateDeck(ids).join()).toContain('desconhecida')
  })
  it('recusa carta que o jogador não tem', () => {
    const other = CARDS.all().find(c => !progress.owns(c.id))!
    const ids = starterDeck(); ids[0] = other.id
    expect(progress.validateOwned(ids).length).toBeGreaterThan(0)
  })
  it('não pede mais cópias do que foram colecionadas', () => {
    const ids = starterDeck(); ids[0] = ids[2] = ids[4] = 'halfling_bard'
    expect(progress.validateOwned(ids).join()).toContain('cópia')
  })
  it('o baralho do oponente é julgado pelas regras, não pela sua coleção', () => {
    const ids = CARDS.all().slice(0, DECK_SIZE).map(c => c.id)
    expect(progress.validateDeck(ids)).toEqual([])
  })
  it('salvar e carregar faz ida e volta; baralho ilegal nunca é gravado', () => {
    const store = new MemoryStore()
    const p = fresh(store)
    expect(p.saveDeck('Meu', starterDeck())).toEqual([])
    expect(p.saveDeck('Ruim', starterDeck().slice(3)).length).toBeGreaterThan(0)
    const again = fresh(store)
    expect(again.getDeck('Meu')).toEqual(starterDeck())
    expect(again.deckNames()).not.toContain('Ruim')
    expect(again.deleteDeck('Meu')).toBe(true)
    expect(fresh(store).deckNames()).not.toContain('Meu')
  })
  it('o motor aceita um baralho salvo', () => {
    const m = new MatchManager(CARDS, 7)
    expect(m.startMatch(progress.getDeck(STARTER_DECK_NAME), progress.getDeck(STARTER_DECK_NAME)).ok).toBe(true)
  })
})

describe('coleções', () => {
  it('toda carta está na coleção básica do seu tipo', () => {
    for (const c of CARDS.all()) expect(isInCollection(c, BASIC_COLLECTION[cardType(c)]), c.id).toBe(true)
  })
  it('as facções têm o que o nome diz, inclusive as missões', () => {
    const factions: [number, string][] = [[Collection.HALFLINGS, 'halfling'], [Collection.GOBLINS, 'goblin'], [Collection.LIZARDFOLK, 'lizardfolk']]
    for (const [col, word] of factions) for (const c of CARDS.all()) if (c.id.includes(word)) expect(isInCollection(c, col), c.id).toBe(true)
    expect(isInCollection(CARDS.get('quest_the_hunt')!, Collection.LIZARDFOLK)).toBe(true)
  })
  it('uma carta pode estar em várias coleções', () => {
    const goblin = CARDS.get('goblin_archer')!
    expect(isInCollection(goblin, Collection.CREATURE)).toBe(true)
    expect(isInCollection(goblin, Collection.GOBLINS)).toBe(true)
    expect(isInCollection(goblin, Collection.HALFLINGS)).toBe(false)
    expect(collectionsOf(goblin).size).toBeGreaterThan(2)
  })
})

describe('busca de cartas', () => {
  it('estreita pela posse', () => {
    const mine = queryCards(CARDS.all(), { ownedOnly: true }, id => progress.countOf(id))
    expect(mine.length).toBe(progress.distinctCards())
  })
  it('todo eixo de filtro estreita alguma coisa', () => {
    for (const axis of FILTER_AXES) {
      const values = Object.keys(axis.labels).map(Number)
      const hit = values.some(v => { const n = queryCards(CARDS.all(), { filters: { [axis.key]: v } }).length; return n > 0 && n < CARDS.all().length })
      expect(hit, axis.key).toBe(true)
    }
  })
  it('filtro de criatura tira o resto; filtros se combinam', () => {
    const creatures = queryCards(CARDS.all(), { filters: { type: CardType.CREATURE } })
    expect(creatures.every(c => cardType(c) === CardType.CREATURE)).toBe(true)
    const rare = queryCards(CARDS.all(), { filters: { type: CardType.CREATURE, rarity: Rarity.LEGENDARY } })
    expect(rare.length).toBeGreaterThan(0)
    expect(rare.length).toBeLessThan(creatures.length)
  })
  it('busca vazia é a coleção inteira; nome ignora acento e caixa', () => {
    expect(queryCards(CARDS.all(), {}).length).toBe(CARDS.all().length)
    expect(queryCards(CARDS.all(), { name: 'DRAGAO' }).length).toBeGreaterThan(0)
  })
})

describe('placar e recompensas', () => {
  it('derrota paga uma fração do mesmo desempenho e não leva carta', () => {
    const r = settleMatch(progress, ended(1, 10, 5), 0, starterDeck(), new Rng(1))
    expect(r.won).toBe(false)
    expect(r.spoils).toBe('')
    expect(progress.coins).toBe(STARTING_COINS + r.coins)
  })
  it('vitória paga moedas, EXP de conta e leva uma carta do baralho vencido', () => {
    const before = progress.totalCards()
    const deck = ['goblin_archer', 'goblin_fighter']
    const r = settleMatch(progress, ended(0), 0, deck, new Rng(2))
    expect(deck).toContain(r.spoils)
    expect(progress.totalCards()).toBe(before + 1)
    expect(progress.accountExp).toBe(r.total)
    expect(r.levels.length).toBeGreaterThan(0)
  })
  it('o espólio nem sempre é a mesma carta', () => {
    const deck = CARDS.all().slice(0, 20).map(c => c.id)
    const seen = new Set<string>()
    for (let i = 0; i < 20; i++) seen.add(settleMatch(fresh(), ended(0), 0, deck, new Rng(10 + i)).spoils)
    expect(seen.size).toBeGreaterThan(1)
  })
  it('vencer com uma habilidade equipada rende maestria; perder, não', () => {
    progress.accountExp = 99999
    progress.equipSkill('vitality')
    settleMatch(progress, ended(1), 0, [], new Rng(1))
    expect(progress.masteryOf('vitality')).toBe(0)
    const r = settleMatch(progress, ended(0), 0, [], new Rng(1))
    expect(progress.masteryOf('vitality')).toBe(MASTERY_PER_WIN)
    expect(r.mastery?.skill).toBe('vitality')
  })
})

describe('pacotes', () => {
  const pack = (): BoosterPack => CATALOG.find(p => p.required_account_level === 1)!
  it('as chances somam 100', () => {
    expect(ODDS.reduce((a, [n]) => a + n, 0)).toBe(100)
  })
  it('comuns são o grosso; lendárias são raras', () => {
    const rng = new Rng(3), counts: Record<number, number> = {}
    for (let i = 0; i < 5000; i++) { const r = rollRarity(rng); counts[r] = (counts[r] ?? 0) + 1 }
    expect(counts[Rarity.COMMON]).toBeGreaterThan(2500)
    expect(counts[Rarity.LEGENDARY] ?? 0).toBeLessThan(150)
  })
  it('um pacote traz o número de cartas que diz, todas da sua coleção', () => {
    // pacote de coleção ainda sem cartas não vai para a vitrine (ShopScreen) e é recusado no caixa
    for (const p of CATALOG.filter(p => isStocked(p, CARDS))) {
      const drawn = openPack(p, CARDS, new Rng(5))
      expect(drawn.length, p.id).toBe(p.card_count)
      for (const id of drawn) expect(isInCollection(CARDS.get(id)!, p.collection), `${p.id}: ${id}`).toBe(true)
    }
  })
  it('um pacote ainda entrega quando falta uma raridade', () => {
    const tiny = CATALOG.find(p => poolByRarity(p, CARDS).size < 5)!
    expect(tiny).toBeTruthy()
    expect(openPack(tiny, CARDS, new Rng(8)).length).toBe(tiny.card_count)
  })
  it('o contador de piedade garante uma Lendária', () => {
    const p = CATALOG.find(x => poolByRarity(x, CARDS).has(Rarity.LEGENDARY))!
    const drawn = openPack(p, CARDS, new Rng(11), PITY_PACKS)
    expect(CARDS.get(drawn[0])!.rarity).toBe(Rarity.LEGENDARY)
  })
  it('a piedade sobe sem Lendária e zera com uma', () => {
    const common = CARDS.all().find(c => c.rarity === Rarity.COMMON)!.id
    const legend = CARDS.all().find(c => c.rarity === Rarity.LEGENDARY)!.id
    expect(advancePity(3, [common], CARDS)).toBe(4)
    expect(advancePity(7, [common, legend], CARDS)).toBe(0)
  })
  it('pacote sem Lendária não come a piedade', () => {
    const p = CATALOG.find(x => !poolByRarity(x, CARDS).has(Rarity.LEGENDARY))
    if (!p) return
    const drawn = openPack(p, CARDS, new Rng(4), PITY_PACKS)
    expect(drawn.length).toBe(p.card_count)
  })
})

describe('loja', () => {
  it('a vitrine tem preço, estoque e está em ordem de preço', () => {
    let previous = -1
    for (const p of CATALOG.filter(p => isStocked(p, CARDS))) {
      expect(p.display_name).not.toBe('')
      expect(p.price).toBeGreaterThan(0)
      expect(isStocked(p, CARDS), p.id).toBe(true)
      expect(p.price).toBeGreaterThanOrEqual(previous)
      previous = p.price
    }
  })
  it('juntos, os pacotes cobrem todas as cartas do jogo', () => {
    const covered = new Set(CATALOG.flatMap(p => packPool(p, CARDS).map(c => c.id)))
    const missing = CARDS.all().filter(c => !covered.has(c.id)).map(c => c.id)
    expect(missing).toEqual([])
  })
  it('pacote de coleção sem cartas é recusado no caixa', () => {
    const empty = CATALOG.find(p => !isStocked(p, CARDS))
    if (empty) expect(refusal(progress, empty)).not.toBe('')
  })
  it('pacote trancado é recusado no caixa; liberado, só pelo preço', () => {
    const locked = CATALOG.find(p => p.required_account_level > 1)!
    progress.coins = 99999
    expect(refusal(progress, locked)).toBe('locked')
    expect(buyPack(progress, locked, new Rng(1)).ok).toBe(false)
    const early = CATALOG.find(p => p.required_account_level === 1)!
    progress.coins = 0
    expect(refusal(progress, early)).toBe('not_enough_coins')
    progress.coins = early.price
    expect(refusal(progress, early)).toBe('')
  })
  it('toda recusa tem texto', () => {
    for (const r of ['no_such_pack', 'pack_empty', 'locked', 'not_enough_coins'] as const) expect(REFUSAL_TEXT[r]).not.toBe('')
  })
  it('comprar tira as moedas, dá as cartas e diz quais são novas', () => {
    const p = CATALOG.find(x => x.required_account_level === 1)!
    progress.coins = p.price
    const before = progress.totalCards()
    const r = buyPack(progress, p, new Rng(4))
    expect(r.ok).toBe(true)
    expect(progress.coins).toBe(0)
    expect(progress.totalCards()).toBe(before + p.card_count)
    for (const id of r.newCards) expect(starterDeck()).not.toContain(id)
  })
  it('comprar o que não pode pagar não muda nada', () => {
    const p = CATALOG[0]
    progress.coins = p.price - 1
    const before = progress.totalCards()
    expect(buyPack(progress, p, new Rng(4)).ok).toBe(false)
    expect(progress.totalCards()).toBe(before)
    expect(progress.coins).toBe(p.price - 1)
  })
})

describe('venda', () => {
  it('paga pela raridade e tira uma cópia', () => {
    progress.addCard('goblin_archer', 2)
    const paid = progress.sellCard('goblin_archer')
    expect(paid).toBe(SALE_VALUE[CARDS.get('goblin_archer')!.rarity])
    expect(progress.countOf('goblin_archer')).toBe(1)
  })
  it('a coleção nunca fica abaixo de um baralho legal', () => {
    progress.sellCard(STARTING_AVATAR)
    expect(progress.totalCards()).toBe(MINIMUM_COLLECTION)
    expect(progress.canSell(starterDeck()[0])).toBe(false)
    progress.addCard('goblin_archer')
    expect(progress.sellCard('goblin_archer')).toBeGreaterThan(0)
    expect(progress.sellCard(starterDeck()[0])).toBe(0)
  })
  it('não vende o que não tem', () => {
    expect(progress.sellCard('goblin_archer')).toBe(0)
  })
})

describe('nível de conta e habilidades', () => {
  it('todos começam no nível 1; a curva sobe e para no teto', () => {
    expect(levelFor(0)).toBe(1)
    expect(stepCost(1)).toBe(FIRST_STEP)
    for (let l = 2; l < MAX_ACCOUNT_LEVEL; l++) expect(stepCost(l)).toBeGreaterThan(stepCost(l - 1))
    expect(levelFor(totalFor(5))).toBe(5)
    expect(levelFor(totalFor(5) - 1)).toBe(4)
    expect(levelFor(1e12)).toBe(MAX_ACCOUNT_LEVEL)
  })
  it('o progresso diz onde se está no nível', () => {
    const p = levelProgress(totalFor(3) + 10)
    expect(p.level).toBe(3)
    expect(p.intoLevel).toBe(10)
    expect(p.needed).toBe(stepCost(3))
  })
  it('ganhar EXP anuncia cada nível cruzado', () => {
    expect(progress.earnAccountExp(totalFor(4))).toEqual([2, 3, 4])
  })
  it('a loja esconde o que o nível não alcançou, e o nível 1 já compra algo', () => {
    expect(CATALOG.some(p => p.required_account_level === 1)).toBe(true)
    expect(CATALOG.some(p => p.required_account_level > 1)).toBe(true)
  })
  it('as habilidades são exatamente as que o motor sabe aplicar e chegam com o nível', () => {
    expect(SKILLS.map(s => s.id).sort()).toEqual(['agility', 'elemental_focus', 'intelligence', 'vitality'])
    expect(unlockedFor(1).length).toBeLessThan(unlockedFor(MAX_ACCOUNT_LEVEL).length)
  })
  it('a habilidade começa no primeiro grau e sobe com maestria até o último', () => {
    const v = skillById('vitality')!
    expect(progress.skillProgress('vitality').tier).toBe(0)
    progress.earnMastery('vitality', v.exp_to_next_tier[0])
    expect(progress.skillProgress('vitality').tier).toBe(1)
    expect(progress.skillProgress('vitality').modifier).toBe(v.modifiers[1])
    progress.earnMastery('vitality', 1e6)
    expect(progress.skillProgress('vitality').tier).toBe(v.modifiers.length - 1)
    expect(progress.skillProgress('vitality').maxed).toBe(true)
  })
  it('habilidade trancada não pode ser equipada', () => {
    const late = SKILLS.find(s => s.required_account_level > 1)!
    expect(progress.equipSkill(late.id)).toBe(false)
    progress.earnAccountExp(totalFor(late.required_account_level))
    expect(progress.equipSkill(late.id)).toBe(true)
    expect(progress.loadout()?.id).toBe(late.id)
  })
  it('Vitalidade sobe a vida inicial no motor, pelo loadout', () => {
    progress.equipSkill('vitality')
    const m = new MatchManager(CARDS, 3)
    m.startMatch(starterDeck(), starterDeck(), [], [progress.loadout(), null])
    expect(m.state.getPlayer(0).hp).toBe(STARTING_HP + skillById('vitality')!.modifiers[0])
  })
})

describe('gravação', () => {
  it('o progresso sobrevive a ida e volta', () => {
    const store = new MemoryStore()
    const p = fresh(store)
    p.earn(123)
    p.addCard('goblin_archer', 2)
    p.earnAccountExp(500)
    p.rename('  Zé  ')
    p.earnMastery('vitality', 40)
    p.save()
    const q = fresh(store)
    expect(q.coins).toBe(STARTING_COINS + 123)
    expect(q.countOf('goblin_archer')).toBe(2)
    expect(q.accountExp).toBe(500)
    expect(q.displayName).toBe('Zé')
    expect(q.masteryOf('vitality')).toBe(40)
  })
  it('nome em branco volta ao padrão; nome longo é cortado', () => {
    progress.rename('   ')
    expect(progress.displayName).toBe('Viajante')
    progress.rename('x'.repeat(50))
    expect(progress.displayName.length).toBe(20)
  })
  it('gravação corrompida recomeça em vez de falhar', () => {
    const store = new MemoryStore()
    store.setItem(PROGRESS_KEY, '{isto não é json')
    const p = fresh(store)
    expect(p.totalCards()).toBe(DECK_SIZE + 1)
    expect(p.coins).toBe(STARTING_COINS)
  })
  it('gravação antiga, sem progressão, carrega', () => {
    const store = new MemoryStore()
    store.setItem(PROGRESS_KEY, JSON.stringify({ coins: 10, collection: { goblin_archer: 1 } }))
    const p = fresh(store)
    expect(p.coins).toBe(10)
    expect(p.accountLevel()).toBe(1)
    expect(p.totalCards()).toBeGreaterThanOrEqual(DECK_SIZE)
  })
  it('cartas que não existem mais somem da coleção', () => {
    const store = new MemoryStore()
    store.setItem(PROGRESS_KEY, JSON.stringify({ collection: { carta_removida: 3, goblin_archer: 1 } }))
    expect(fresh(store).owns('carta_removida')).toBe(false)
  })
})
