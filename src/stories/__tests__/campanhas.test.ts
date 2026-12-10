// Campanhas, fase 1: hierarquia, vínculos, exclusão, validação, arquivo e armazenamento.
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ALLOWED_PARENTS, PAGE_TYPES, canBeChildOf, canLink } from '../types'
import {
  addLink, ancestorsOf, backlinksOf, childrenOf, createPage, deletePage, freeId, fromFile, newCampaign,
  parentOptions, removeLink, setClock, setParent, setType, slugify, timeline, toFile, updatePage, validateCampaign,
} from '../model'
import { INDEX_KEY, campaignKey, createStore, migrateLegacyKeys, type StorageLike } from '../store'
import type { Campaign } from '../types'
import { autoRenown, renownOf } from '../sheet'

const memory = (): StorageLike & { m: Map<string, string> } => {
  const m = new Map<string, string>()
  return { m, getItem: k => m.get(k) ?? null, setItem: (k, v) => void m.set(k, v), removeItem: k => void m.delete(k) }
}
const add = (c: Campaign, type: string, title: string, parent: string | null = null) => {
  const r = createPage(c, { type, title, parent })
  expect(r.issues).toEqual([])
  return r.page!.id
}

/** Plano Material › Toril › Faerûn › Costa da Espada › Vale › Águas Profundas › Doca › Javali */
function world() {
  const c = newCampaign('Teste')
  const plano = add(c, 'plano_material', 'Plano Material')
  const mundo = add(c, 'mundo', 'Toril', plano)
  const cont = add(c, 'continente', 'Faerûn', mundo)
  const terr = add(c, 'territorio', 'Costa da Espada', cont)
  const reg = add(c, 'regiao', 'Vale', terr)
  const cid = add(c, 'cidade', 'Águas Profundas', reg)
  const dis = add(c, 'distrito', 'Doca', cid)
  const tav = add(c, 'taverna', 'Javali', dis)
  return { c, plano, mundo, cont, terr, reg, cid, dis, tav }
}

beforeEach(() => { let t = 1000; setClock(() => ++t) })
afterEach(() => setClock(null))

describe('tipos e hierarquia', () => {
  it('todo pai citado na tabela é um tipo existente', () => {
    const ids = new Set(PAGE_TYPES.map(t => t.id))
    for (const t of PAGE_TYPES) for (const p of t.parents) expect(ids.has(p), `${t.id} → ${p}`).toBe(true)
  })
  it('Segredo não existe mais', () => {
    expect(PAGE_TYPES.some(t => t.id === 'segredo')).toBe(false)
  })
  it('pode pular níveis: Cidade direto em Continente ou Plano', () => {
    expect(canBeChildOf('cidade', 'regiao')).toBe(true)
    expect(canBeChildOf('cidade', 'continente')).toBe(true)
    expect(canBeChildOf('cidade', 'plano_sombrio')).toBe(true)
  })
  it('não aceita de baixo para cima nem fora da árvore', () => {
    expect(canBeChildOf('regiao', 'cidade')).toBe(false)
    expect(canBeChildOf('mundo', 'mundo')).toBe(false)
    expect(canBeChildOf('personagem', 'cidade')).toBe(false)
    expect(canBeChildOf('cidade', 'faccao')).toBe(false)
  })
  it('Esgoto (masmorra) cabe em Cidade e Distrito; Taverna em Cidade', () => {
    expect(canBeChildOf('esgoto', 'cidade')).toBe(true)
    expect(canBeChildOf('esgoto', 'distrito')).toBe(true)
    expect(canBeChildOf('taverna', 'cidade')).toBe(true)
    expect(canBeChildOf('taverna', 'caverna')).toBe(false)
  })
  it('planos são raiz', () => {
    expect(ALLOWED_PARENTS.plano_astral.size).toBe(0)
  })
  it('vínculos: História, Personagem e Item com qualquer um; Organização com lugar; lugar com lugar não', () => {
    expect(canLink('evento', 'taverna')).toBe(true)
    expect(canLink('caverna', 'personagem')).toBe(true)
    expect(canLink('artefato', 'mito')).toBe(true)
    expect(canLink('faccao', 'cidade')).toBe(true)
    expect(canLink('nacao', 'grupo')).toBe(true)
    expect(canLink('cidade', 'caverna')).toBe(false)
  })
})

describe('páginas', () => {
  it('ids a partir do título, sem acento e sem repetir', () => {
    expect(slugify('Águas Profundas!')).toBe('aguas-profundas')
    expect(freeId('Javali', id => id === 'javali')).toBe('javali-2')
    const c = newCampaign('X')
    expect(add(c, 'personagem', 'Elminster')).toBe('elminster')
    expect(add(c, 'personagem', 'Elminster')).toBe('elminster-2')
  })
  it('campos do tipo nascem com o padrão', () => {
    const c = newCampaign('X')
    expect(c.pages[add(c, 'personagem', 'A')].role).toBe('npc')
    expect(c.pages[add(c, 'evento', 'B')].when).toEqual({ label: '', sort: 0 })
    expect(c.pages[add(c, 'cidade', 'C')].capital).toBe(false)
    expect(c.pages[add(c, 'rota', 'D')]).toMatchObject({ from: null, to: null })
    expect('role' in c.pages[add(c, 'mito', 'E')]).toBe(false)
  })
  it('recusa tipo desconhecido e pai não permitido', () => {
    const { c, tav } = world()
    expect(createPage(c, { type: 'segredo', title: 'x' }).issues[0]).toMatch(/desconhecido/)
    expect(createPage(c, { type: 'cidade', title: 'x', parent: tav }).issues[0]).toMatch(/não pode ficar dentro de Taverna/)
  })
  it('ancestrais e filhos', () => {
    const { c, tav, plano, dis, cid } = world()
    expect(ancestorsOf(c, tav).map(p => p.title)).toEqual(['Doca', 'Águas Profundas', 'Vale', 'Costa da Espada', 'Faerûn', 'Toril', 'Plano Material'])
    expect(childrenOf(c, null).map(p => p.id)).toEqual([plano])
    expect(childrenOf(c, cid).map(p => p.id)).toEqual([dis])
  })
  it('personagens não aparecem na raiz da árvore de lugares', () => {
    const { c, plano } = world()
    add(c, 'personagem', 'Volo')
    expect(childrenOf(c, null).map(p => p.id)).toEqual([plano])
  })
})

describe('mover', () => {
  it('pular níveis ao mover', () => {
    const { c, dis, cont } = world()
    const nova = add(c, 'cidade', 'Nova')
    expect(setParent(c, nova, cont)).toEqual([])
    expect(setParent(c, nova, dis)).toEqual(['Cidade não pode ficar dentro de Distrito'])
  })
  it('não deixa formar ciclo', () => {
    const { c, cid, dis } = world()
    const esgoto = add(c, 'esgoto', 'Esgoto', cid)
    const caverna = add(c, 'caverna', 'Caverna', dis)
    expect(setParent(c, cid, cid)[0]).toMatch(/dentro de/)
    // masmorras não aceitam masmorra como pai, então a regra de tipo já barra
    expect(setParent(c, esgoto, caverna)[0]).toMatch(/não pode ficar dentro/)
  })
  it('opções de pai: só tipos permitidos e sem a própria subárvore', () => {
    const { c, cid, reg, terr, cont, mundo, plano } = world()
    const opts = parentOptions(c, 'cidade', cid).map(p => p.id)
    expect(opts.sort()).toEqual([reg, terr, cont, mundo, plano].sort())
    const forDistrict = parentOptions(c, 'distrito').map(p => p.type)
    expect(forDistrict).toContain('cidade')
    expect(forDistrict).not.toContain('distrito')
    expect(forDistrict).not.toContain('taverna')
  })
  it('trocar o tipo respeita o pai', () => {
    const { c, cid } = world()
    expect(setType(c, cid, 'continente')[0]).toMatch(/Continente não pode ficar dentro de Região/)
  })
  it('trocar o tipo recusa quando a filha ficaria em pai inválido', () => {
    const { c, dis } = world()
    expect(setType(c, dis, 'mina')[0]).toMatch(/Javali \(Taverna\) não pode ficar dentro de Mina/)
  })
  it('trocar o tipo troca os campos próprios', () => {
    const c = newCampaign('X')
    const p = add(c, 'personagem', 'Drizzt')
    expect(setType(c, p, 'inimigo')).toEqual([])
    expect('role' in c.pages[p]).toBe(false)
    const ev = add(c, 'mito', 'Queda')
    expect(setType(c, ev, 'evento')).toEqual([])
    expect(c.pages[ev].when).toEqual({ label: '', sort: 0 })
  })
})

describe('vínculos', () => {
  it('liga, mostra no destino e não duplica', () => {
    const { c, tav } = world()
    const p = add(c, 'personagem', 'Durnan')
    expect(addLink(c, p, tav, 'dono de')).toEqual([])
    expect(addLink(c, p, tav, 'dono de')).toEqual(['Esse vínculo já existe'])
    expect(backlinksOf(c, tav)).toEqual([{ page: c.pages[p], label: 'dono de' }])
  })
  it('rótulo vazio vira "relacionado a"', () => {
    const { c, tav } = world()
    const e = add(c, 'evento', 'Briga')
    addLink(c, e, tav, '  ')
    expect(c.pages[e].links).toEqual([{ to: tav, label: 'relacionado a' }])
  })
  it('lugar com lugar não liga; consigo mesmo não liga', () => {
    const { c, tav, cid } = world()
    expect(addLink(c, tav, cid, 'perto de')[0]).toMatch(/não se vinculam/)
    expect(addLink(c, tav, tav, 'x')[0]).toMatch(/si mesma/)
  })
  it('remove pelo índice', () => {
    const { c, tav } = world()
    const p = add(c, 'personagem', 'A')
    addLink(c, p, tav, 'x')
    expect(removeLink(c, p, 0)).toEqual([])
    expect(c.pages[p].links).toEqual([])
    expect(removeLink(c, p, 0)).toEqual(['Vínculo inexistente'])
  })
  it('Rota liga dois lugares e aparece nos backlinks', () => {
    const { c, terr, cid } = world()
    const outra = add(c, 'cidade', 'Neverwinter', terr)
    const rota = add(c, 'rota', 'Estrada Alta', terr)
    expect(updatePage(c, rota, { from: cid, to: outra })).toEqual([])
    expect(backlinksOf(c, outra)).toEqual([{ page: c.pages[rota], label: 'rota para' }])
    const p = add(c, 'personagem', 'X')
    expect(updatePage(c, rota, { to: p })[0]).toMatch(/precisa ser um lugar/)
  })
})

describe('campos', () => {
  it('cada campo só no seu tipo', () => {
    const { c, cid, tav } = world()
    expect(updatePage(c, cid, { capital: true })).toEqual([])
    expect(c.pages[cid].capital).toBe(true)
    expect(updatePage(c, tav, { capital: true })).toEqual(['Só Cidade pode ser capital'])
    expect(updatePage(c, tav, { role: 'npc' })).toEqual(['Só Personagem tem papel'])
    expect(updatePage(c, tav, { when: { label: 'x', sort: 1 } })).toEqual(['Só Evento tem data'])
  })
  it('título vazio mantém o anterior; tags sem repetição', () => {
    const { c, tav } = world()
    updatePage(c, tav, { title: '  ', tags: ['a', ' a ', '', 'b'] })
    expect(c.pages[tav].title).toBe('Javali')
    expect(c.pages[tav].tags).toEqual(['a', 'b'])
  })
  it('linha do tempo em ordem de data', () => {
    const c = newCampaign('X')
    const a = add(c, 'evento', 'Depois'), b = add(c, 'evento', 'Antes')
    add(c, 'mito', 'Sem data')
    updatePage(c, a, { when: { label: 'Ano 10', sort: 10 } })
    updatePage(c, b, { when: { label: 'Ano 2', sort: 2 } })
    expect(timeline(c).map(p => p.title)).toEqual(['Antes', 'Depois'])
  })
  it('a página guarda quando foi alterada', () => {
    const { c, tav } = world()
    const before = c.pages[tav].updated
    updatePage(c, tav, { body: 'texto' })
    expect(c.pages[tav].updated).toBeGreaterThan(before)
    expect(c.updated).toBe(c.pages[tav].updated)
  })
})

describe('excluir', () => {
  it('filhas sobem para o avô', () => {
    const { c, cid, dis, tav } = world()
    expect(deletePage(c, dis)).toEqual([])
    expect(c.pages[tav].parent).toBe(cid)
    expect(validateCampaign(c)).toEqual([])
  })
  it('na raiz, as filhas ficam na raiz', () => {
    const { c, plano, mundo } = world()
    deletePage(c, plano)
    expect(c.pages[mundo].parent).toBeNull()
  })
  it('vínculos e rotas para a página somem', () => {
    const { c, terr, cid, tav } = world()
    const p = add(c, 'personagem', 'A')
    addLink(c, p, tav, 'x'); addLink(c, p, cid, 'y')
    const rota = add(c, 'rota', 'R', terr)
    updatePage(c, rota, { from: cid })
    deletePage(c, cid)
    expect(c.pages[p].links.map(l => l.to)).toEqual([tav])
    expect(c.pages[rota].from).toBeNull()
    expect(validateCampaign(c)).toEqual([])
  })
})

describe('arquivo', () => {
  it('exporta e importa igual', () => {
    const { c, tav } = world()
    const p = add(c, 'personagem', 'Durnan')
    addLink(c, p, tav, 'dono de')
    updatePage(c, p, { role: 'protagonista', body: '# Durnan\nTaverneiro.' })
    const back = fromFile(JSON.stringify(toFile(c)))
    expect(back.issues).toEqual([])
    expect(back.campaign).toEqual(c)
  })
  it('recusa o que não é campanha e versão nova', () => {
    expect(fromFile('{oops').campaign).toBeNull()
    expect(fromFile({ format: 'outro' }).issues[0]).toMatch(/não é uma campanha/)
    expect(fromFile({ format: 'historias', version: 9, campaign: {} }).issues[0]).toMatch(/mais nova/)
  })
  it('corrige referências quebradas em vez de recusar', () => {
    const { c, cid, tav } = world()
    const p = add(c, 'personagem', 'A')
    addLink(c, p, tav, 'x')
    const file = toFile(c) as any
    file.campaign.pages[cid].parent = c.pages[tav].id        // Cidade dentro de Taverna: inválido
    file.campaign.pages[p].links.push({ to: 'sumiu', label: 'x' })
    file.campaign.pages.estranha = { id: 'estranha', type: 'segredo', title: 'Velho' }
    const { campaign, issues } = fromFile(file)
    expect(campaign!.pages[cid].parent).toBeNull()
    expect(campaign!.pages[p].links).toEqual([{ to: tav, label: 'x' }])
    expect(campaign!.pages.estranha).toBeUndefined()
    expect(issues.length).toBe(3)
    expect(validateCampaign(campaign!)).toEqual([])
  })
  it('validação aponta problemas de dados editados à mão', () => {
    const { c, cid, tav } = world()
    c.pages[cid].parent = tav
    expect(validateCampaign(c)[0]).toMatch(/Cidade não pode ficar dentro de Taverna/)
  })
})

describe('seções de lugar', async () => {
  const pl = await import('../place')
  it('Localização vem da árvore, na ordem Região, Território, Continente', () => {
    const { c, terr, reg, cid } = world()
    expect(pl.locationOf(c, c.pages[terr]).map(p => p.title)).toEqual(['Faerûn'])
    expect(pl.locationOf(c, c.pages[reg]).map(p => p.title)).toEqual(['Costa da Espada', 'Faerûn'])
    expect(pl.locationOf(c, c.pages[cid]).map(p => p.title)).toEqual(['Vale', 'Costa da Espada', 'Faerûn'])
  })
  it('só Região e Cidade guardam as seções; o Território só mostra a Localização', () => {
    const { c, terr, reg, cid } = world()
    expect(c.pages[terr].place).toBeUndefined()
    expect(c.pages[reg].place?.races).toEqual([])
    expect(c.pages[cid].place?.leaders).toEqual([])
    expect(updatePage(c, terr, { place: pl.blankPlace() })).not.toEqual([])
  })
  it('a Cidade sem Raças/Religiões herda as da Região', () => {
    const { c, reg, cid } = world()
    expect(updatePage(c, reg, { place: { ...pl.blankPlace(), races: ['dnd/races/Race_Elf.png'] } })).toEqual([])
    expect(pl.effectiveList(c, c.pages[cid], 'races')).toEqual({ keys: ['dnd/races/Race_Elf.png'], from: c.pages[reg] })
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), races: ['dnd/races/Race_Human.png'] } })).toEqual([])
    expect(pl.effectiveList(c, c.pages[cid], 'races')).toEqual({ keys: ['dnd/races/Race_Human.png'], from: null })
  })
  it('Política: Liderança (uma: personagem ou organização), Conselho, Segurança, Alianças e Guerras', () => {
    const { c, cid } = world()
    const nac = add(c, 'nacao', 'Reino'), npc = add(c, 'personagem', 'Fulano'), guarda = add(c, 'faccao', 'Guarda')
    const outra = add(c, 'cidade', 'Neverwinter')
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), leaders: [npc] } })).toEqual([])
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), leaders: [npc, nac] } })).not.toEqual([])
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), council: [npc, nac], security: [npc, guarda], wars: [outra] } })).toEqual([])
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), security: [nac] } })).not.toEqual([])
    expect(backlinksOf(c, outra).map(b => b.label)).toEqual(['em guerra com'])
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), leaders: [nac], allies: [outra] } })).toEqual([])
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), leaders: [outra] } })).not.toEqual([])
    expect(updatePage(c, cid, { place: { ...pl.blankPlace(), allies: [cid] } })).not.toEqual([])
    expect(backlinksOf(c, nac).map(b => b.label)).toEqual(['liderada por'])
    expect(setType(c, nac, 'item')).not.toEqual([])
    deletePage(c, nac)
    expect(c.pages[cid].place?.leaders).toEqual([])
    expect(c.pages[cid].place?.allies).toEqual([outra])
  })
  it('o arquivo limpa tamanho desconhecido e relações inválidas', () => {
    const { c, cid } = world()
    const npc = add(c, 'personagem', 'Fulano')
    const file = toFile(c) as any
    const outra = add(c, 'cidade', 'Outra')
    file.campaign.pages[outra] = toFile(c).campaign.pages[outra]
    // Liderança antiga com vários: o primeiro fica, o resto vai para o Conselho (e o inválido sai)
    file.campaign.pages[cid].place = { size: 'gigante', leaders: [outra, npc, 'sumiu'], races: ['dnd/races/Race_Elf.png', 3] }
    const r = fromFile(file)
    expect(r.campaign!.pages[cid].place).toMatchObject({ size: '', leaders: [], council: [npc], races: ['elfo'] })
    // a imagem antiga virou a página da raça (criada, porque não existia)
    expect(r.campaign!.pages.elfo).toMatchObject({ type: 'raca', title: 'Elfo', image: 'dnd/races/Race_Elf.png' })
    expect(r.issues.some(i => i.includes('liderança'))).toBe(true)
  })
  it('Região → Cidade mantém as seções', () => {
    const { c, terr } = world()
    const r2 = add(c, 'regiao', 'Outra', terr)
    updatePage(c, r2, { place: { ...pl.blankPlace(), aliases: 'Velha' } })
    expect(setType(c, r2, 'cidade')).toEqual([])
    expect(c.pages[r2].place?.aliases).toBe('Velha')
  })
})

describe('ficha do equipamento', async () => {
  const sh = await import('../sheet')
  const ix = await import('../items')
  const img = await import('../images')
  const slot = (id: string) => sh.EQUIP_SLOTS.find(x => x.id === id)!
  const hero = () => {
    const s = sh.blankSheet()
    s.scores = { str: 16, dex: 14, con: 12, int: 10, wis: 10, cha: 8 }
    s.proficiencies = ['Martial_Weapon_Prof']
    s.ac = 12
    return s
  }
  it('arma: ataque e dano pelo atributo, proficiência e encantamento', () => {
    const s = hero()
    const sword = { ...sh.blankItem(slot('main1'), 'Longswords'), enchant: 1, extras: [{ die: '1d6', type: 'fire' as const }] }
    const w = ix.weaponStats(s, sword)
    expect(w).toMatchObject({ ability: 'str', proficient: true, toHit: 3 + 2 + 1, damage: '1d8 + 4', versatile: '1d10 + 4', extras: [{ die: '1d6', type: 'fire' }] })
    const rapier = sh.blankItem(slot('main1'), 'Rapiers')
    s.scores.dex = 18
    expect(ix.weaponStats(s, rapier).ability).toBe('dex')
    expect(ix.weaponStats(s, sh.blankItem(slot('main1'), 'Daggers')).proficient).toBe(false)
    const f = ix.attackFeature(s, sword)!
    expect(f.name).toBe('Espadas Longas {{ui icon|Rarity}}+1')
    expect(f.text).toContain('+6 para acertar')
    expect(f.text).toContain('{{ui icon|Melee_Range}} *Ataque Corpo a Corpo com Arma:* {{ui icon|Attack_Roll}} +6 para acertar, {{ui icon|Extra_Reach}} alcance 1,5 m')
    expect(f.text).toContain('*Acerto:* {{damage roll|1d8 + 4|slashing}}')
    expect(f.text).toContain('com as duas mãos, mais {{damage roll|1d6|fire}}')
  })
  it('ataque em partes: tipos (dois para arremesso), alcance, ataque e acertos', () => {
    const s = hero()
    const spear = { ...sh.blankItem(slot('main1'), 'Spears'), enchant: 1, extras: [{ die: '1d4', type: 'cold' as const }, { die: '', type: '' as const }, { die: '1', type: 'fire' as const }] }
    s.proficiencies.push('Simple_Weapon_Prof')
    const a = ix.attackInfo(s, spear)!
    expect(a.kinds.map(k => k.icon)).toEqual(['Melee_Range', 'Range'])
    expect(a.reach).toEqual({ label: 'Alcance', icon: 'Extra_Reach', value: '1,5 m ou 6/18 m' })
    expect(a.toHit).toBe(3 + 2 + 1)
    expect(a.hits).toEqual([
      { label: '', value: '1d6+4', type: 'piercing' },
      { label: 'Duas mãos', value: '1d8+4', type: 'piercing' },
      { label: 'Adicional', value: '1d4', type: 'cold' },
      { label: 'Adicional', value: '1', type: 'fire' },
    ])
    const bow = ix.attackInfo(s, sh.blankItem(slot('main2'), 'Longbows'))!
    expect(bow.kinds.map(k => k.label)).toEqual(['À Distância'])
    expect(bow.reach!.label).toBe('Distância')
  })
  it('armadura e escudo: CA base, atributo limitado e encantamento', () => {
    const s = hero()
    const medium = { ...sh.blankItem(slot('armor'), 'Medium_Armour'), enchant: 1 }
    expect(ix.armorAc(s, medium)).toBe(14 + 2 + 1)
    expect(ix.armorFormula(medium)).toBe('14 + Destreza (máx. 2) + 1')
    expect(ix.armorAc(s, sh.blankItem(slot('armor'), 'Heavy_Armour'))).toBe(16)
    expect(ix.armorAc(s, sh.blankItem(slot('off1'), 'Shields'))).toBe(2)
  })
  it('ficha efetiva: os itens somam na ficha sem mudar a gravada', () => {
    const s = hero()
    s.equipment.armor = { ...sh.blankItem(slot('armor'), 'Light_Armour'), name: 'Couro Batido', acBase: 12 }
    s.equipment.off1 = sh.blankItem(slot('off1'), 'Shields')
    s.equipment.ring1 = { ...sh.blankItem(slot('ring1')), name: 'Anel de Proteção', acBonus: 1, saveBonus: { dex: 1 }, abilityBonus: { str: 2 },
      skillBonus: { furtividade: 2 }, resist: ['fire'], conditions: ['amedrontado'], proficiencies: ['Daggers'],
      feats: [{ image: '', name: 'Sorte', text: 'x' }], spells: [{ ...sh.blankSpell(), image: 'dnd/spells/Aid_Unfaded_Icon.webp', name: 'Ajuda', level: 2 }],
      resources: [{ image: '', name: 'Carga', qty: 3, recharge: 'longo' }] }
    s.equipment.main1 = sh.blankItem(slot('main1'), 'Longswords')
    s.resources = [{ image: '', name: 'Fúria', qty: 2, recharge: 'longo' }]
    const before = JSON.stringify(s)
    const d = ix.effectiveSheet(s)
    expect(JSON.stringify(s)).toBe(before)
    expect(d.sheet.scores.str).toBe(18)
    expect(d.sheet.ac).toBe(12 + 2 + 2 + 1)
    expect(d.sheet.acNote).toBe('couro batido, escudo')
    // "Origem da CA" preenchida tem prioridade sobre os nomes dos itens
    expect(ix.effectiveSheet({ ...s, acNote: 'armadura natural' }).sheet.acNote).toBe('armadura natural')
    expect(sh.saveBonus(d.sheet, 'dex')).toBe(2 + 1)
    expect(sh.skillBonus(d.sheet, 'furtividade')).toBe(2 + 2)
    expect(d.sheet.damage.resistant).toContain('fire')
    expect(d.sheet.conditionImmunities).toBe('amedrontado')
    expect(d.sheet.proficiencies).toEqual(['Martial_Weapon_Prof', 'Daggers'])
    expect(d.sheet.actions[0].name).toBe('Espadas Longas')
    expect(d.sheet.actions[0].text).toContain('+6 para acertar')
    expect(d.sheet.traits.map(f => [f.name, f.source])).toEqual([['Sorte', 'Anel de Proteção']])
    expect(d.spells.map(x => x.item)).toEqual(['Anel de Proteção'])
    expect(d.resources.map(r => r.name)).toEqual(['Fúria', 'Carga'])
    expect(ix.resourceText(d.resources[1])).toBe('3 · descanso longo')
  })
  it('ações dos itens: tipo (ação, bônus, reação, movimento) decide a lista; padrão é Ação', () => {
    const s = hero()
    const ring = { ...sh.blankItem(slot('ring1')), name: 'Anel', actions: [
      { image: '', name: 'Golpe', text: '', actionType: 'acao' as const },
      { image: '', name: 'Passo', text: '', actionType: 'bonus' as const },
      { image: '', name: 'Aparar', text: '', actionType: 'reacao' as const },
      { image: '', name: 'Salto', text: '', actionType: 'movimento' as const },
    ] }
    s.equipment.ring1 = ring
    const d = ix.effectiveSheet(s).sheet
    expect(d.actions.map(f => f.name)).toEqual(['Golpe', 'Salto'])
    expect(d.bonusActions.map(f => [f.name, f.actionType])).toEqual([['Passo', 'bonus']])
    expect(d.reactions.map(f => f.name)).toEqual(['Aparar'])
    const r = sh.sanitizeSheet({ equipment: { ring1: { type: 'ring', actions: [{ name: 'A' }, { name: 'B', actionType: 'reacao' }, { name: 'C', actionType: 'xyz' }] } } })
    expect(r.equipment.ring1!.actions.map(f => f.actionType)).toEqual(['acao', 'reacao', 'acao'])
  })
  it('sem armadura vale a CA da ficha; recursos e itens inválidos são limpos no arquivo', () => {
    const s = hero()
    expect(ix.effectiveSheet(s).sheet.ac).toBe(12)
    const r = sh.sanitizeSheet({ resources: [{ name: 'Ki', qty: 4.7, recharge: 'curto' }, { name: 'X', recharge: 'nunca' }, 3],
      equipment: { ring1: { type: 'ring', abilityBonus: { str: 2, luck: 9, dex: 0 }, resist: ['fire', 'sono'], conditions: ['cego', 'zumbi'] } } })
    expect(r.resources).toEqual([{ image: '', name: 'Ki', qty: 4, recharge: 'curto', charges: null, text: '' }, { image: '', name: 'X', qty: null, recharge: '', charges: null, text: '' }])
    expect(r.equipment.ring1).toMatchObject({ abilityBonus: { str: 2 }, resist: ['fire'], conditions: ['cego'] })
  })
  it('grades de ícones das habilidades e da interface', () => {
    expect(img.imagesOf('feat').length).toBeGreaterThan(300)
    expect(img.imagesOf('action').length).toBeGreaterThan(400)
    expect(img.imagesOf('spell').length).toBeGreaterThan(300)
    expect(img.imagesOf('resource').map(o => o.label)).toContain('Lay on Hands')
    expect(img.describe('action', 'dnd/actions/Divine_Smite_Unfaded_Icon.webp').label).toBe('Divine Smite')
    for (const n of ['Attack_Roll_Icon', 'Armour_Class_Icon', 'Saving_Throw_Icon', 'Proficiency_Icon', 'Recharge_Icons', 'Spellbook_Icon', 'Range_Icon', 'Melee_Range_Icon', 'Condition_Type_Icon.webp', 'Abilities_Icon', 'Info_Icon', 'Handedness_Icon'])
      expect(img.uiIcon(n), n).not.toBe('')
    for (const c of sh.CONDITIONS.filter(x => x.en)) expect(img.conditionIcon(c.en), c.id).not.toBe('')
    for (const d of sh.DAMAGE_TYPES.filter(x => x.id !== 'magic')) expect(img.damageTypeIcon(d.id), d.id).not.toBe('')
  })
})

describe('habilidades e conjuração', async () => {
  const sh = await import('../sheet')
  it('habilidades guardam ícone, origem e nível; valores inválidos são limpos', () => {
    const r = sh.sanitizeSheet({ traits: [{ name: 'Visão no Escuro', text: '', image: 'dnd/feats/x.webp', origin: 'racial', level: 1, recharge: '', charges: null }, { name: 'X', origin: 'deus', level: 'a' }] })
    expect(r.traits).toEqual([
      { name: 'Visão no Escuro', text: '', image: 'dnd/feats/x.webp', origin: 'racial', level: 1, recharge: '', charges: null },
      { name: 'X', text: '', image: '', origin: '', level: null, recharge: '', charges: null },
    ])
  })
  it('recarga: descanso curto/longo ou Cargas com número, em habilidades, magias e recursos', () => {
    expect(sh.rechargeText({ recharge: 'cargas', charges: 3 })).toBe('3 cargas')
    expect(sh.rechargeText({ recharge: 'cargas', charges: 1 })).toBe('1 carga')
    expect(sh.rechargeText({ recharge: 'longo' })).toBe('descanso longo')
    expect(sh.rechargeText({})).toBe('')
    expect(sh.rechargeText({ recharge: 'turno' })).toBe('a cada turno')
    expect(sh.sanitizeSheet({ actions: [{ name: 'X', recharge: 'turno' }] }).actions[0].recharge).toBe('turno')
    const r = sh.sanitizeSheet({ actions: [{ name: 'Sopro', recharge: 'cargas', charges: 2 }], spells: [{ name: 'Ajuda', recharge: 'curto' }],
      resources: [{ name: 'Varinha', qty: 1, recharge: 'cargas', charges: 7 }, { name: 'Y', recharge: 'sempre' }],
      equipment: { ring1: { type: 'ring', feats: [{ name: 'Sorte', recharge: 'longo' }], spells: [{ name: 'Escudo', recharge: 'cargas', charges: 3 }] } } })
    expect(r.actions[0]).toMatchObject({ recharge: 'cargas', charges: 2 })
    expect(r.spells[0]).toMatchObject({ recharge: 'curto', charges: null })
    expect(r.resources.map(x => [x.recharge, x.charges])).toEqual([['cargas', 7], ['', null]])
    expect(r.equipment.ring1!.feats[0]).toMatchObject({ recharge: 'longo' })
    expect(r.equipment.ring1!.spells[0]).toMatchObject({ recharge: 'cargas', charges: 3 })
  })
  it('CD e ataque de magia: calculados pela habilidade ou escritos pelo Mestre', () => {
    const s = sh.blankSheet()
    s.scores.wis = 18
    s.spellcasting = { ...sh.blankSpellcasting(), enabled: true, ability: 'wis' }
    expect(sh.spellDc(s)).toBe(8 + 2 + 4)
    expect(sh.spellAttack(s)).toBe(2 + 4)
    s.spellcasting.dc = 17
    expect(sh.spellDc(s)).toBe(17)
    s.spellcasting.ability = ''
    expect(sh.spellAttack(s)).toBe(null)
  })
  it('magias e espaços lidos de arquivo', () => {
    const r = sh.sanitizeSheet({ spellcasting: { enabled: true, ability: 'int', cantrips: 3, slots: [4, 3, -1, 'x'] },
      spells: [{ name: 'Bola de Fogo', level: 3, school: 'evocacao', range: '45 m' }, { name: 'Y', level: 12, school: 'caos' }] })
    expect(r.spellcasting).toEqual({ enabled: true, ability: 'int', dc: null, attack: null, cantrips: 3, slots: [4, 3, 0, 0, 0, 0, 0, 0, 0] })
    expect(r.spells[0]).toMatchObject({ name: 'Bola de Fogo', level: 3, school: 'evocacao', range: '45 m', description: '' })
    expect(r.spells[1]).toMatchObject({ level: 9, school: '' })
    expect(sh.spellTypeLabel(r.spells[0])).toBe('Evocação de 3º nível')
    // tempo de conjuração antigo em texto vira o tipo de ação; o novo campo é escolhido entre as opções
    const old = sh.sanitizeSheet({ spells: [{ name: 'A', castingTime: '1 ação bônus' }, { name: 'B', castingTime: '1 reação' }, { name: 'C', castingTime: '1 minuto' }, { name: 'D', actionType: 'movimento' }] })
    expect(old.spells.map(x => x.actionType)).toEqual(['bonus', 'reacao', 'acao', 'movimento'])
    expect(sh.blankSpell().actionType).toBe('acao')
    expect(sh.spellTypeLabel({ level: 0, school: 'ilusao' })).toBe('Truque de Ilusão')
    expect(sh.hasStats(sh.sanitizeSheet({}))).toBe(false)
  })
})

describe('marcações de dano e cura (bg3.wiki)', async () => {
  const di = await import('../damageinfo')
  const md = await import('../markdown')
  it('valor: dados com bônus, fixo e proficiência', () => {
    expect(di.parseValue('1d4+1')).toEqual({ count: 1, die: 4, plus: 1, flat: '' })
    expect(di.parseValue('2d6 - 1')).toEqual({ count: 2, die: 6, plus: -1, flat: '' })
    expect(di.parseValue('+2').flat).toBe('+2')
    expect(di.parseValue('prof').flat).toBe('Bônus de Proficiência')
  })
  it('tipo pelo nome do wiki, rótulo em português ou id', () => {
    expect(di.damageKey('Fire')).toBe('fire')
    expect(di.damageKey('Fogo')).toBe('fire')
    expect(di.damageKey('cortante')).toBe('slashing')
    expect(di.damageKey('Hit Points')).toBe('healing')
    expect(di.damageKey('xyz')).toBe('')
  })
  it('damage info: dado, intervalo, modificador, tipo, por e teste', () => {
    const h = di.damageInfoHtml('2d10+2', 'Fire', { modifier: 'finesse', per: 'raio', save: 'Destreza', saveDc: '15', saveEffect: 'half' })
    expect(h).toContain('D10_Fire.png')
    expect(h).toContain('2d10 + 2 (4~22) + modificador de Força ou Destreza')
    expect(h).toContain('hs-dmg-fire')
    expect(h).toContain('Fire_Damage_Icon.png')
    expect(h).toContain('por raio')
    expect(h).toContain('(CD 15 teste de Destreza para reduzir à metade)')
    expect(di.damageInfoHtml('1d8', 'Slashing')).toContain('D8_Physical.png')
    expect(di.damageInfoHtml('weapon', '')).toContain('Dano normal da arma')
  })
  it('dados roláveis: a expressão vai para a bandeja, com o modificador da ficha', () => {
    // fora de uma ficha: só o dado e o bônus fixo
    expect(di.damageInfoHtml('1d6', 'Piercing', { modifier: 'melee' })).toContain('data-roll="1d6"')
    expect(di.damageInfoHtml('1d6', 'Piercing')).toContain('data-kind="Dano Perfurante"')
    const ctx = { mods: { str: 3, dex: 1, con: 0, int: 0, wis: 2, cha: -1 }, spell: 2 }
    di.withDice(ctx, () => {
      expect(di.damageInfoHtml('1d6', 'Piercing', { modifier: 'melee' })).toContain('data-roll="1d6+3"')
      expect(di.damageInfoHtml('2d8+1', 'Fire', { modifier: 'finesse' })).toContain('data-roll="2d8+4"')
      expect(di.healingInfoHtml('1d8', { modifier: 'spell' })).toContain('data-roll="1d8+2"')
      expect(di.damageInfoHtml('1d4', 'Cold', { modifier: 'Carisma' })).toContain('data-roll="1d4-1"')
    })
    expect(di.damageRollHtml('1d8 + 4', 'slashing')).toContain('data-roll="1d8+4"')
    expect(di.dieIconHtml('D20', '')).toContain('data-roll="1d20"')
    expect(di.dieIconHtml(20, '', '1d20+5', 'Ataque')).toContain('data-kind="Ataque"')
    expect(di.dieIconHtml('D3', 'Fire')).toBe('')
    // o tipo do dado vai junto (cor do ícone na bandeja); o rótulo do dano também
    expect(di.damageInfoHtml('1d8', 'Fire')).toContain('data-type="Fire"')
    expect(di.damageInfoHtml('1d8', 'Slashing', { label: 'Duas mãos' })).toContain('data-kind="Dano Cortante (Duas mãos)"')
    // alternativa (versátil): marcada para o ataque não rolar junto
    expect(di.damageInfoHtml('1d10', 'Slashing', { alt: true })).toContain('data-alt="1"')
    expect(di.renderTemplate('damage info', '| 1d10 | Slashing | ou')).toContain('data-alt="1"')
    expect(di.damageInfoHtml('1d8', 'Slashing')).not.toContain('data-alt')
  })
  it('attack roll: D20 com o bônus de ataque da ficha, marcado como ataque', () => {
    const ctx = { mods: { str: 3, dex: 1, con: 0, int: 0, wis: 2, cha: 4 }, spell: 4, attack: { melee: 5, ranged: 3, spell: 7 } }
    di.withDice(ctx, () => {
      const h = di.renderTemplate('attack roll', '| spell')!
      expect(h).toContain('data-roll="1d20+7"')
      expect(h).toContain('data-attack="1"')
      expect(h).toContain('<b>+7</b> para acertar')
      expect(di.attackRollHtml('finesse')).toContain('data-roll="1d20+5"')
    })
    expect(di.attackRollHtml('+4')).toContain('data-roll="1d20+4"')
    expect(di.attackRollHtml('spell')).toContain('Jogada de ataque')
  })
  it('crítico dobra os dados do dano', async () => {
    const { critExpr } = await import('../../core/dice.js')
    expect(critExpr('1d8+4')).toBe('2d8+4')
    expect(critExpr('2d6+1d4+3')).toBe('4d6+2d4+3')
  })
  it('damage roll (ataques): dado, valor e média em letra pequena; ui icon', () => {
    const h = di.damageRollHtml('1d8 + 4', 'slashing')
    expect(h).toContain('D8_Physical.png')
    expect(h).toContain('Slashing_Damage_Icon.png')
    expect(h).toContain('<small class="hs-dmg-avg">(média 8)</small>')
    expect(di.damageRollHtml('2d6', '')).toContain('2d6 de dano')
    expect(di.uiIconHtml('Attack_Roll')).toContain('Attack_Roll_Icon.png')
    expect(di.uiIconHtml('Recharge_Icons')).toContain('Recharge_Icons.png')
    expect(di.uiIconHtml('Nao_Existe')).toBe('')
  })
  it('healing info e damage text de cura', () => {
    const h = di.healingInfoHtml('2d4+2', { modifier: 'spell' })
    expect(h).toContain('D4_Healing.png')
    expect(h).toContain('2d4 + 2 (4~10) + modificador de conjuração')
    expect(h).toContain('Healing_Icon.png')
    expect(h).toContain('Pontos de Vida')
    expect(di.damageTextHtml('1', 'Healing')).toContain('Ponto de Vida')
  })
  it('marcação damage info vira frase: "de Dano <Tipo>." com ponto final', () => {
    const text = (h: string) => h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    const h = di.renderTemplate('damage info', '| 1d12+4 | Piercing')!
    expect(text(h)).toBe('1d12 + 4 (5~16) de Dano Perfurante.')
    expect(h).toContain('Piercing_Damage_Icon.png')
    expect(h).toContain('hs-dmg-physical')
    expect(h).toContain('data-kind="Dano Perfurante"')
    expect(h).toContain('data-roll="1d12+4"')
    for (const [en, pt] of [['Fire', 'Fogo'], ['Cold', 'Frio'], ['Acid', 'Ácido'], ['necrotic', 'Necrótico']])
      expect(text(di.renderTemplate('damage info', `| 2d6 | ${en}`)!)).toBe(`2d6 (2~12) de Dano ${pt}.`)
    expect(text(di.renderTemplate('damage info', '| 1d6')!)).toBe('1d6 (1~6) de Dano.')
    expect(text(di.renderTemplate('damage info', '| 5 | Fogo')!)).toBe('5 de Dano Fogo.')
    // teste de resistência: o ponto fecha a frase depois dele
    expect(text(di.renderTemplate('damage info', '| 8d6 | Fire | save = Destreza | save dc = 15 | save effect = half')!))
      .toBe('8d6 (8~48) de Dano Fogo (CD 15 teste de Destreza para reduzir à metade).')
    expect(text(di.renderTemplate('damage info', '| 1d8 | Fire | per = turno')!)).toBe('1d8 (1~8) de Dano Fogo por turno.')
    expect(text(di.renderTemplate('damage info', '| weapon')!)).toBe('Dano normal da arma.')
    expect(text(di.renderTemplate('damage info', '| unarmed')!)).toBe('Dano desarmado Concussão.')
    // cura: Pontos de Vida, sem "de Dano"
    const cura = text(di.renderTemplate('healing info', '| 1d10')!)
    expect(cura).toBe('1d10 (1~10) Pontos de Vida.')
    // as caixas de dano dos ataques da ficha e dos itens (chamada direta) usam a mesma frase
    const atk = di.damageInfoHtml('1d8+4', 'Piercing', { label: 'Uma mão' })
    expect(text(atk)).toBe('1d8 + 4 (5~12) de Dano Perfurante.')
    expect(atk).toContain('data-kind="Dano Perfurante (Uma mão)"')
    expect(atk).toContain('Piercing_Damage_Icon.png')
    expect(text(di.damageInfoHtml('1d10', 'Slashing', { alt: true }))).toBe('1d10 (1~10) de Dano Cortante.')
    expect(text(di.damageInfoHtml('1d6', 'physical'))).toBe('1d6 (1~6) de Dano Físico.')
    // formato curto antigo só se pedido
    expect(text(di.damageInfoHtml('1d12+4', 'Piercing', { sentence: false }))).toBe('1d12 + 4 (5~16) Perfurante')
  })
  it('marcação damage info no texto: sem ponto duplo, sem ponto no meio da frase', () => {
    const c = { id: 'c', name: 'c', summary: '', sheetStyle: 'hub', pages: {}, created: 0, updated: 0 } as any
    const text = (s: string) => md.renderInline(s, c, () => '').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    expect(text('O alvo sofre {{damage info|1d8|fire}}')).toBe('O alvo sofre 1d8 (1~8) de Dano Fogo.')
    expect(text('O alvo sofre {{damage info|1d8|fire}}.')).toBe('O alvo sofre 1d8 (1~8) de Dano Fogo.')
    expect(text('Sofre **{{damage info|1d8|fire}}**.')).toBe('Sofre 1d8 (1~8) de Dano Fogo.')
    expect(text('Sofre {{damage info|1d8|fire}}, ou metade.')).toBe('Sofre 1d8 (1~8) de Dano Fogo, ou metade.')
    expect(text('Causa {{damage info|1d8|radiant}} extra ao alvo.')).toBe('Causa 1d8 (1~8) de Dano Radiante extra ao alvo.')
    expect(text('Sofre {{damage info|4d4|acid}} agora e {{damage info|2d4|acid}} depois.'))
      .toBe('Sofre 4d4 (4~16) de Dano Ácido agora e 2d4 (2~8) de Dano Ácido depois.')
    expect(text('Sofre {{damage info|1d6|fire}} e {{damage info|1d6|cold}}'))
      .toBe('Sofre 1d6 (1~6) de Dano Fogo e 1d6 (1~6) de Dano Frio.')
    expect(text('Sofre {{damage info|1d6|fire}} Depois cai.')).toBe('Sofre 1d6 (1~6) de Dano Fogo. Depois cai.')
    expect(text('Recupera {{healing info|1d10}} + seu nível.')).toBe('Recupera 1d10 (1~10) Pontos de Vida + seu nível.')
  })
  it('no markdown: marcação conhecida vira HTML, desconhecida fica, texto do usuário é escapado', () => {
    const c = { id: 'c', name: 'c', summary: '', sheetStyle: 'hub', pages: {}, created: 0, updated: 0 } as any
    const html = md.renderInline('Causa {{damage text | 2d6 | Fogo}} e {{coisa|x}} <b>', c, () => '')
    expect(html).toContain('hs-dmg-fire')
    expect(html).toContain('{{coisa|x}}')
    expect(html).toContain('&lt;b&gt;')
    expect(di.renderTemplatesOnly('{{damage text|<img src=x>|Fire}}')).not.toContain('<img src=x>')
  })
})

describe('ficha em branco', async () => {
  const sh = await import('../sheet')
  it('identidade não conta como estatística; vazio de arquivo também é vazio', () => {
    expect(sh.hasStats(sh.blankSheet())).toBe(false)
    expect(sh.hasStats(sh.sanitizeSheet({ race: { image: '', name: 'Tortle' }, classes: [{ image: '', name: 'Artífice', level: null }] }))).toBe(false)
    expect(sh.hasStats({ ...sh.blankSheet(), ac: 16 })).toBe(true)
  })
})

describe('ícone da página', async () => {
  const pi = await import('../pageIcons')
  it('todo tipo tem um ícone padrão', () => {
    expect(PAGE_TYPES.filter(t => !pi.TYPE_ICONS[t.id]).map(t => t.id)).toEqual([])
  })
  it('ordem: token, brasão, ícone escolhido, padrão do tipo', () => {
    const { c, cid } = world()
    const city = c.pages[cid]
    expect(pi.pageVisual(city)).toEqual({ kind: 'mdi', path: pi.TYPE_ICONS.cidade })
    expect(updatePage(c, cid, { icon: { name: 'crown', path: 'M5 16L3 5l5.5 5L12 4z' } })).toEqual([])
    expect(pi.pageVisual(c.pages[cid])).toEqual({ kind: 'mdi', path: 'M5 16L3 5l5.5 5L12 4z' })
    updatePage(c, cid, { icon: null })
    expect(c.pages[cid].icon).toBeUndefined()
    const nac = add(c, 'nacao', 'Reino')
    updatePage(c, nac, { image: 'nations/estel.png', icon: { name: 'flag', path: 'M1 1z' } })
    expect(pi.pageVisual(c.pages[nac]).kind).toBe('img')
  })
  it('desenho inválido não entra (nem pelo arquivo)', () => {
    const { c, cid } = world()
    expect(pi.sanitizeIcon({ name: 'x', path: '<script>' })).toBe(null)
    const file = toFile(c) as any
    file.campaign.pages[cid].icon = { name: 'x', path: 'M0 0" onload="x' }
    expect(fromFile(file).campaign!.pages[cid].icon).toBeUndefined()
    file.campaign.pages[cid].icon = { name: 'crown', path: 'M5 16L3 5z' }
    expect(fromFile(file).campaign!.pages[cid].icon).toEqual({ name: 'crown', path: 'M5 16L3 5z' })
  })
  it('nome do MDI em kebab-case', () => {
    expect(pi.mdiName('mdiCrownOutline')).toBe('crown-outline')
    expect(pi.mdiName('mdiDiceD20')).toBe('dice-d-20')
  })
})

describe('armazenamento', () => {
  it('cria, salva e recarrega', () => {
    const mem = memory()
    const s = createStore(mem)
    const { campaign } = s.create('Terra Devastada', 'terra-devastada')
    s.mutate(campaign!.id, c => createPage(c, { type: 'mito', title: 'O Fim' }).issues)
    expect(JSON.parse(mem.m.get(INDEX_KEY)!)).toEqual(['terra-devastada'])
    const again = createStore(mem)
    expect(again.get('terra-devastada')!.pages['o-fim'].title).toBe('O Fim')
    expect(again.state.loadIssues).toEqual([])
  })
  it('id da História já usado é recusado; sem id, gera um livre', () => {
    const s = createStore(memory())
    s.create('A', 'digitais')
    expect(s.create('B', 'digitais').issues[0]).toMatch(/Já existe/)
    expect(s.create('Digitais').campaign!.id).toBe('digitais-2')
  })
  it('operação com problema não salva', () => {
    const mem = memory()
    const s = createStore(mem)
    s.create('X', 'x')
    const saved = mem.m.get(campaignKey('x'))
    expect(s.mutate('x', c => createPage(c, { type: 'nada', title: 'y' }).issues)[0]).toMatch(/desconhecido/)
    expect(mem.m.get(campaignKey('x'))).toBe(saved)
  })
  it('remover apaga a chave e o índice', () => {
    const mem = memory()
    const s = createStore(mem)
    s.create('X', 'x')
    s.remove('x')
    expect(mem.m.has(campaignKey('x'))).toBe(false)
    expect(JSON.parse(mem.m.get(INDEX_KEY)!)).toEqual([])
  })
  it('importar: conflito pergunta, substituir troca, cópia ganha id novo', () => {
    const a = createStore(memory())
    a.create('Jade', 'o-imperio-de-jade')
    a.mutate('o-imperio-de-jade', c => createPage(c, { type: 'nacao', title: 'Império' }).issues)
    const text = a.exportText('o-imperio-de-jade')!
    const b = createStore(memory())
    b.create('Jade velho', 'o-imperio-de-jade')
    const r = b.importText(text)
    expect(r.ok).toBe(false)
    expect(!r.ok && r.conflict?.name).toBe('Jade velho')
    expect(b.importText(text, 'copy')).toMatchObject({ ok: true, campaign: { id: 'o-imperio-de-jade-2', name: 'Jade (cópia)' } })
    expect(b.importText(text, 'replace')).toMatchObject({ ok: true, campaign: { id: 'o-imperio-de-jade', name: 'Jade' } })
    expect(Object.keys(b.get('o-imperio-de-jade')!.pages)).toEqual(['imperio'])
  })
  it('armazenamento cheio: avisa e não quebra', () => {
    const full: StorageLike = { getItem: () => null, setItem: () => { throw new Error('QuotaExceeded') }, removeItem: () => {} }
    const s = createStore(full)
    expect(s.create('X').campaign).not.toBeNull()
    expect(s.state.error).toMatch(/Exporte o JSON/)
  })
  it('sem armazenamento: funciona em memória e avisa', () => {
    const s = createStore(null)
    s.create('X')
    expect(s.list().length).toBe(1)
    expect(s.state.error).toMatch(/indisponível/)
  })
  it('dados corrompidos no navegador são ignorados com aviso', () => {
    const mem = memory()
    mem.setItem(INDEX_KEY, JSON.stringify(['boa', 'ruim', 'sumida']))
    mem.setItem(campaignKey('boa'), JSON.stringify({ id: 'boa', name: 'Boa', pages: {} }))
    mem.setItem(campaignKey('ruim'), '{quebrado')
    const s = createStore(mem)
    expect(s.list().map(c => c.id)).toEqual(['boa'])
    expect(s.state.loadIssues).toEqual(['Campanha ruim corrompida', 'Campanha sumida não encontrada no navegador'])
  })
})

describe('markdown', async () => {
  const { renderMarkdown, mentionsOf, findRef } = await import('../markdown')
  const href = (p: { id: string }) => `#/p/${p.id}`
  it('escapa HTML do usuário', () => {
    const c = newCampaign('X')
    expect(renderMarkdown('<script>alert(1)</script> **a**', c, href)).toBe('<p>&lt;script&gt;alert(1)&lt;/script&gt; <strong>a</strong></p>')
  })
  it('referências por id, por título e com texto; quebrada fica marcada', () => {
    const { c, tav } = world()
    expect(findRef(c, 'águas profundas')?.id).toBe('aguas-profundas')
    const html = renderMarkdown(`[[${tav}]] e [[Águas Profundas|a cidade]] e [[Nada]]`, c, href)
    expect(html).toContain(`<a class="hs-ref" href="#/p/${tav}">Javali</a>`)
    expect(html).toContain('<a class="hs-ref" href="#/p/aguas-profundas">a cidade</a>')
    expect(html).toContain('hs-missing')
  })
  it('link com texto dentro de tabela não quebra a coluna', () => {
    const { c } = world()
    const html = renderMarkdown('| Lugar | Nota |\n| --- | --- |\n| [[Águas Profundas|a cidade]] | ok |', c, href)
    expect(html).toContain('<td><a class="hs-ref" href="#/p/aguas-profundas">a cidade</a></td><td>ok</td>')
  })
  it('só aceita links http(s)', () => {
    const c = newCampaign('X')
    expect(renderMarkdown('[x](javascript:alert(1))', c, href)).not.toContain('<a')
    expect(renderMarkdown('[x](https://a.b)', c, href)).toContain('href="https://a.b"')
  })
  it('listas, títulos e citação', () => {
    const c = newCampaign('X')
    expect(renderMarkdown('# T\n- a\n- b\n\n> q', c, href)).toBe('<h2>T</h2>\n<ul><li>a</li><li>b</li></ul>\n<blockquote><p>q</p></blockquote>')
  })
  it('menções no texto', () => {
    const { c, tav } = world()
    const p = add(c, 'personagem', 'Durnan')
    updatePage(c, p, { body: 'Dono do [[Javali]].' })
    expect(mentionsOf(c, tav).map(x => x.id)).toEqual([p])
  })
})

describe('ficha', async () => {
  const sh = await import('../sheet')
  it('Personagem e Inimigo nascem com ficha; outros não', () => {
    const c = newCampaign('X')
    expect(c.pages[add(c, 'personagem', 'A')].sheet).toEqual(sh.blankSheet())
    expect(c.pages[add(c, 'inimigo', 'B')].sheet).toBeDefined()
    expect(c.pages[add(c, 'mito', 'C')].sheet).toBeUndefined()
  })
  it('modificadores, proficiência pelo ND e XP', () => {
    expect([1, 8, 10, 11, 20, 30].map(sh.mod)).toEqual([-5, -1, 0, 0, 5, 10])
    expect(['', '1/4', '4', '5', '8', '9', '13', '17', '21', '25', '29', '30'].map(cr => sh.pbFor({ cr, pb: null }))).toEqual([2, 2, 2, 3, 3, 4, 5, 6, 7, 8, 9, 9])
    expect(sh.pbFor({ cr: '1', pb: 4 })).toBe(4)
    expect(sh.xpFor('1/2')).toBe(100)
    expect(sh.xpFor('xx')).toBeNull()
  })
  it('média dos dados de vida', () => {
    expect(sh.averageHp('6d8 + 18')).toBe(45)
    expect(sh.averageHp('2d6-1')).toBe(6)
    expect(sh.averageHp('1d4 − 5')).toBe(1)
    expect(sh.averageHp('muito')).toBeNull()
  })
  it('linhas do bloco: testes, perícias com especialista, Percepção passiva', () => {
    const s = sh.blankSheet()
    Object.assign(s, { kind: 'humanoide (elfo)', alignment: 'caótico e bom', cr: '5', acNote: 'couro batido', ac: 14, hp: 45, hpDice: '6d8 + 18', senses: 'visão no escuro 18 m' })
    s.scores.dex = 18; s.scores.wis = 14
    s.saves = ['dex', 'wis']
    s.skills = { percepcao: 1, furtividade: 2 }
    const l = sh.sheetLines(s)
    expect(l.subtitle).toBe('Médio humanoide (elfo), caótico e bom')
    expect(l.ac).toBe('14 (couro batido)')
    expect(l.hp).toBe('45 (6d8 + 18)')
    expect(l.saves).toBe('Des +7, Sab +5')
    expect(l.skills).toBe('Furtividade +10, Percepção +5')
    expect(l.senses).toBe('visão no escuro 18 m, Percepção passiva 15')
    expect(l.cr).toBe('5 (1.800 XP)')
    expect(l.pb).toBe('+3')
    expect(sh.signed(-2)).toBe('−2')
  })
  it('Personagem → Inimigo mantém a ficha; → Mito perde', () => {
    const c = newCampaign('X')
    const p = add(c, 'personagem', 'A')
    const sheet = { ...sh.blankSheet(), cr: '3', actions: [{ name: 'Espada', text: '+5 para atingir' }] }
    expect(updatePage(c, p, { sheet })).toEqual([])
    setType(c, p, 'inimigo')
    expect(c.pages[p].sheet!.actions).toEqual([{ name: 'Espada', text: '+5 para atingir', image: '', origin: '', level: null, recharge: '', charges: null }])
    setType(c, p, 'mito')
    expect(c.pages[p].sheet).toBeUndefined()
  })
  it('ficha só em Personagem/Inimigo; arquivo com ficha incompleta é completado', () => {
    const { c, tav } = world()
    expect(updatePage(c, tav, { sheet: sh.blankSheet() })).toEqual(['Só Personagem e Inimigo têm ficha'])
    const p = add(c, 'inimigo', 'Ogro')
    const file = toFile(c) as any
    file.campaign.pages[p].sheet = { ac: 11, scores: { str: 19 }, skills: { percepcao: 3, voar: 1 }, actions: [{ name: 'Clava' }] }
    const s = fromFile(file).campaign!.pages[p].sheet!
    expect(s.ac).toBe(11)
    expect(s.scores).toEqual({ str: 19, dex: 10, con: 10, int: 10, wis: 10, cha: 10 })
    expect(s.skills).toEqual({})
    expect(s.actions).toEqual([{ name: 'Clava', text: '', image: '', origin: '', level: null, recharge: '', charges: null }])
  })
  it('citação dentro de uma ação conta em "Mencionado em"', async () => {
    const { mentionsOf } = await import('../markdown')
    const { c, tav } = world()
    const p = add(c, 'inimigo', 'Bandido')
    updatePage(c, p, { sheet: { ...sh.blankSheet(), actions: [{ name: 'Fuga', text: 'Corre para o [[Javali]].' }] } })
    expect(mentionsOf(c, tav).map(x => x.id)).toEqual([p])
  })
})

describe('origem e imagens', async () => {
  const sh = await import('../sheet')
  const img = await import('../images')
  it('ficha nova sem imagens; ficha antiga (uma classe, uma divindade) vira lista', () => {
    const b = sh.blankSheet()
    expect([b.token, b.splash, b.classes, b.race, b.deities]).toEqual(['', '', [], null, []])
    const s = sh.sanitizeSheet({ token: 'characters/token/a.png', cls: { image: 'x.png', name: 'Guerreiro' }, level: 5, race: 'Elfo', deity: { name: 'Tempus' } })
    expect(s.token).toBe('characters/token/a.png')
    expect(s.classes).toEqual([{ image: 'x.png', name: 'Guerreiro', level: 5 }])
    expect(s.race).toBeNull()
    expect(s.deities).toEqual([{ image: '', name: 'Tempus' }])
  })
  it('várias classes e divindades; nível inválido vira null', () => {
    const s = sh.sanitizeSheet({ classes: [{ image: 'a', name: 'Guerreiro', level: 5 }, { name: 'Mago', level: '2' }, 'lixo'], deities: [{ name: 'Tempus' }, { name: 'Tymora' }] })
    expect(s.classes).toEqual([{ image: 'a', name: 'Guerreiro', level: 5 }, { image: '', name: 'Mago', level: null }])
    expect(s.deities.map(d => d.name)).toEqual(['Tempus', 'Tymora'])
  })
  it('linha de origem e de classes', () => {
    const s = sh.blankSheet()
    expect(sh.originLine(s)).toBe('')
    Object.assign(s, { classes: [{ image: '', name: 'Guerreiro', level: 5 }, { image: '', name: 'Mago', level: 2 }], race: { image: '', name: 'Alto Elfo' }, deities: [{ image: '', name: 'Tempus' }, { image: '', name: 'Tymora' }] })
    expect(sh.classLine(s)).toBe('Guerreiro 5 / Mago 2')
    expect(sh.originLine(s)).toBe('Guerreiro 5 / Mago 2 · Alto Elfo · Tempus, Tymora')
  })
  it('danos: tipos escolhidos + observação; tipo desconhecido é descartado', () => {
    const s = sh.sanitizeSheet({ damage: { resistant: ['fire', 'cold', 'laser'], immune: 'fire' }, resistances: 'de ataques não mágicos' })
    expect(s.damage).toEqual({ vulnerable: [], resistant: ['cold', 'fire'], immune: [] })
    expect(sh.damageText(s, 'resistant')).toBe('frio, fogo; de ataques não mágicos')
    expect(sh.damageText(s, 'immune')).toBe('')
  })
  it('campanha guarda o estilo da ficha; arquivo antigo fica Clássico', () => {
    const c = newCampaign('X')
    expect(c.sheetStyle).toBe('classico')
    c.sheetStyle = 'hub'
    expect(fromFile(toFile(c)).campaign!.sheetStyle).toBe('hub')
    const old = toFile(c) as any
    delete old.campaign.sheetStyle
    expect(fromFile(old).campaign!.sheetStyle).toBe('classico')
  })
  it('nomes traduzidos e agrupados a partir do arquivo', () => {
    expect(img.describe('cls', 'dnd/classes/badge/Class_Fighter_Battle_Master_Badge_Icon.png')).toEqual({ label: 'Guerreiro · Mestre de Batalha', group: 'Guerreiro' })
    expect(img.describe('cls', 'dnd/classes/badge/Class_Wizard_Badge_Icon.png')).toEqual({ label: 'Mago', group: 'Mago' })
    expect(img.describe('race', 'dnd/races/Race_Wood_Half-Elf.png')).toEqual({ label: 'Meio-Elfo da Floresta', group: 'Meio-Elfo' })
    expect(img.describe('race', 'dnd/races/Race_Owlin.png')).toEqual({ label: 'Corujano', group: 'Corujano' })
    expect(img.describe('race', 'dnd/races/Race_Nada.png')).toEqual({ label: 'Nada', group: 'Outras' })
    expect(img.describe('background', 'dnd/backgrounds/Background_Folk_Hero_Icon.png').label).toBe('Herói do Povo')
    expect(img.describe('deity', 'dnd/deities/Bane_Deity_Icon_Original.png').label).toBe('Bane')
    expect(img.describe('deity', 'dnd/deities/Selûne_Icon_Original.png').label).toBe('Selûne')
  })
  it('lista as imagens das pastas, com a classe base antes das subclasses', () => {
    const cls = img.imagesOf('cls')
    expect(cls.length).toBeGreaterThanOrEqual(69)
    expect(cls.filter(o => o.group === 'Bruxo').map(o => o.label)).toEqual(['Bruxo', 'Bruxo · Arquifada', 'Bruxo · Corruptor', 'Bruxo · Grande Antigo', 'Bruxo · Lâmina Maldita'])
    const fighters = cls.filter(o => o.group === 'Guerreiro').map(o => o.label)
    expect(fighters[0]).toBe('Guerreiro')
    expect(img.imagesOf('race').length).toBeGreaterThanOrEqual(40)
    expect(img.imagesOf('deity').length).toBeGreaterThanOrEqual(29)
    expect(img.imagesOf('background').length).toBeGreaterThanOrEqual(14)
    expect(img.imageUrl(cls[0].key)).toBe(cls[0].url)
    expect(img.imageUrl('nao/existe.png')).toBe('')
  })
  it('brasões de organização: facções e grupos em factions, nações em nations', () => {
    expect(img.emblemSetOf('faccao')).toBe('faction')
    expect(img.emblemSetOf('grupo')).toBe('faction')
    expect(img.emblemSetOf('nacao')).toBe('nation')
    expect(img.emblemSetOf('personagem')).toBe(null)
    expect(img.imagesOf('faction').length).toBe(14)
    expect(img.imagesOf('nation').length).toBe(10)
    expect(img.imagesOf('faction').map(o => o.label)).toContain('Ironhammer')
    const key = img.imagesOf('nation')[0].key
    expect(img.isEmblem(key)).toBe(true)
    expect(img.pageIcon({ image: key, sheet: null })).toBe(img.imageUrl(key))
    expect(img.pageIcon({ image: 'https://exemplo.com/a.png', sheet: null })).toBe('')
  })
})

describe('ícones de atributo, perícia e dano', async () => {
  const img = await import('../images')
  const sh = await import('../sheet')
  it('todo atributo e toda perícia têm ícone', () => {
    for (const a of sh.ABILITIES) expect(img.abilityIcon(a.id), a.id).not.toBe('')
    for (const k of sh.SKILLS) expect(img.skillIcon(k.id), k.id).not.toBe('')
    expect(img.skillIcon('voar')).toBe('')
    for (const d of sh.DAMAGE_TYPES) for (const l of sh.DAMAGE_LISTS) expect(img.damageIcon(l.id, d.id), `${l.id} ${d.id}`).not.toBe('')
  })
  it('os ícones não aparecem nos seletores de classe e raça', () => {
    expect(img.imagesOf('cls').some(o => o.key.includes('skills'))).toBe(false)
  })
})

describe('proficiências e passivas', async () => {
  const sh = await import('../sheet')
  const img = await import('../images')
  it('toda proficiência tem ícone; ids desconhecidos são descartados', () => {
    for (const p of sh.PROFICIENCIES) expect(img.proficiencyIcon(p.id), p.id).not.toBe('')
    const s = sh.sanitizeSheet({ proficiencies: ['Longswords', 'Light_Armour', 'Lasers'], toolsNote: 'ferramentas de ladrão' })
    expect(s.proficiencies).toEqual(['Light_Armour', 'Longswords'])
    expect(s.toolsNote).toBe('ferramentas de ladrão')
    expect(sh.blankSheet().proficiencies).toEqual([])
  })
  it('armas divididas em simples e marciais', () => {
    const of = (id: string) => sh.PROFICIENCIES.find(p => p.id === id)!.group
    expect(sh.PROFICIENCY_GROUPS.map(g => g.label)).toEqual(['Armaduras', 'Armas Simples', 'Armas Marciais', 'Ferramentas'])
    expect([of('Daggers'), of('Shortbows'), of('Simple_Weapon_Prof')]).toEqual(['simple', 'simple', 'simple'])
    expect([of('Longswords'), of('Hand_Crossbows'), of('Martial_Weapon_Prof')]).toEqual(['martial', 'martial', 'martial'])
    expect(sh.WEAPON_TYPES.length).toBe(34)
    expect(sh.WEAPON_TYPES.at(-1)).toMatchObject({ id: 'Wands', label: 'Varinhas', dir: 'weapons/Wands' })
  })
  it('passivas: 10 + perícia', () => {
    const s = sh.blankSheet()
    s.scores.wis = 14; s.scores.int = 8; s.skills = { intuicao: 1 }
    expect(sh.PASSIVES.map(p => sh.passiveOf(s, p.skill))).toEqual([14, 9, 12])
  })
})

describe('equipamento', async () => {
  const sh = await import('../sheet')
  const img = await import('../images')
  it('14 espaços em 7×2: 8 de proteção, 4 de armas, 2 extras', () => {
    expect(sh.EQUIP_SLOTS.length).toBe(14)
    expect(sh.EQUIP_SLOTS.filter(s => s.section === 'protection').length).toBe(8)
    expect(sh.EQUIP_SLOTS.filter(s => s.section === 'weapons').length).toBe(4)
    expect(sh.EQUIP_SLOTS.filter(s => s.section === 'extra').map(s => s.label)).toEqual(['Iluminação', 'Instrumento Musical'])
    expect(sh.EQUIP_SLOTS.find(s => s.id === 'off1')!.types).toContain('Shields')
    expect(sh.EQUIP_SLOTS.find(s => s.id === 'main1')!.types).not.toContain('Shields')
  })
  it('todo espaço e todo tipo têm ícone', () => {
    for (const s of sh.EQUIP_SLOTS) expect(img.imageUrl(s.empty), s.id).not.toBe('')
    for (const t of Object.values(sh.EQUIP_TYPE)) expect(img.imageUrl(t.icon), t.id).not.toBe('')
  })
  it('ficha nova com os espaços vazios; arquivo inválido é corrigido', () => {
    expect(Object.values(sh.blankSheet().equipment).every(v => v === null)).toBe(true)
    const s = sh.sanitizeSheet({ equipment: {
      main1: { name: 'Lâmina', type: 'Longswords', rarity: 'raro', image: 'x.png' },
      off1: { name: 'Égide', type: 'Shields', rarity: 'xyz' },
      head: { name: 'Elmo', type: 'Longswords' },
      cauda: { name: 'Nada' },
    } })
    // dano adicional antigo (extraDie + extraType) vira o primeiro da lista; item novo vem sem nenhum
    expect(sh.sanitizeSheet({ equipment: { main1: { type: 'Daggers', extraDie: '1d6', extraType: 'fire' } } }).equipment.main1!.extras).toEqual([{ die: '1d6', type: 'fire' }])
    expect(sh.blankItem(sh.EQUIP_SLOTS.find(x => x.id === 'main1')!).extras).toEqual([])
    // item antigo (só nome, tipo, raridade e imagem): ganha os dados do tipo
    expect(s.equipment.main1).toMatchObject({ name: 'Lâmina', type: 'Longswords', rarity: 'raro', image: 'x.png', die: '1d8', damageType: 'slashing', versatile: '1d10', range: '1,5 m', enchant: 0 })
    expect(s.equipment.off1).toMatchObject({ acBase: 2, acAbility: '' })
    expect(s.equipment.off1).toMatchObject({ type: 'Shields', rarity: 'comum' })
    expect(s.equipment.head!.type).toBe('helmet')
    expect('cauda' in s.equipment).toBe(false)
  })
  it('armas e armaduras leem a subpasta do próprio tipo', () => {
    expect(sh.EQUIP_TYPE.Longswords.dir).toBe('weapons/Longswords')
    expect(sh.EQUIP_TYPE.Light_Armour.dir).toBe('armour/Light_Armour')
    expect(sh.EQUIP_TYPE.gloves.dir).toBe('handwear')
    expect(sh.EQUIP_SLOTS.find(s => s.id === 'main1')!.types).toContain('Wands')
    expect(img.imagesOf('equip:weapons/Wands').length).toBe(20)
    expect(img.setOf('equip:weapons/Longswords').label).toBe('Espadas Longas')
    expect(img.imagesOf('equip:weapons/Longswords').length).toBeGreaterThan(0)
    expect(img.imagesOf('equip:weapons/Longswords').every(o => o.key.startsWith('dnd/equipment/weapons/Longswords/'))).toBe(true)
  })
  it('raridades com as cores pedidas', () => {
    expect(sh.RARITIES.map(r => r.color)).toEqual(['', '#01bd39', '#01bfff', '#d1017b', '#ccaa00'])
  })
})

describe('reputação com organizações', () => {
  it('limita o rank a −5…+5, descarta duplicadas e só aceita Nação, Facção ou Grupo existentes', () => {
    const c = newCampaign('Rep')
    const pc = add(c, 'personagem', 'Herói')
    const n = add(c, 'nacao', 'Reino')
    const f = add(c, 'faccao', 'Guilda')
    const outro = add(c, 'personagem', 'Outro')
    c.pages[pc].sheet!.reputations = [
      { org: n, level: 9, renown: 70 }, { org: n, level: 2 }, { org: f, level: -8, renown: '' }, { org: outro, level: 3 }, { org: 'sumiu', level: 3 },
    ] as any
    const r = fromFile(JSON.parse(JSON.stringify(toFile(c))))
    expect(r.campaign!.pages[pc].sheet!.reputations).toEqual([{ org: n, level: 5, renown: 70 }, { org: f, level: -5, renown: null }])
  })
  it('renome automático pelo rank, negativos espelhados', () => {
    expect([5, 3, 1, 0, -2].map(autoRenown)).toEqual([50, 10, 0, 0, -3])
    expect(renownOf({ org: 'x', level: 4, renown: null })).toBe(25)
    expect(renownOf({ org: 'x', level: 4, renown: 31 })).toBe(31)
  })
  it('excluir a organização remove a reputação', () => {
    const c = newCampaign('Rep')
    const pc = add(c, 'personagem', 'Herói')
    const g = add(c, 'grupo', 'Bando')
    c.pages[pc].sheet!.reputations = [{ org: g, level: 4, renown: null }]
    deletePage(c, g)
    expect(c.pages[pc].sheet!.reputations).toEqual([])
  })
})

describe('hierarquia das organizações', () => {
  it('Facção pertence a Nação; Grupo a Facção ou Nação; nunca o contrário', async () => {
    const c = newCampaign('Org')
    const n = add(c, 'nacao', 'Reino')
    const f = add(c, 'faccao', 'Guilda', n)
    const g = add(c, 'grupo', 'Bando', f)
    expect(add(c, 'grupo', 'Patrulha', n)).toBeTruthy()
    expect(createPage(c, { type: 'nacao', title: 'X', parent: f }).issues.length).toBe(1)
    expect(createPage(c, { type: 'faccao', title: 'Y', parent: g }).issues.length).toBe(1)
    expect(setParent(c, n, g).length).toBe(1)
    const { childrenOf: kids } = await import('../model')
    expect(kids(c, null, 'organizacao').map(p => p.id)).toEqual([n])
    expect(kids(c, n).map(p => p.title)).toEqual(['Guilda', 'Patrulha'])
  })
  it('organização sem ícone próprio herda o da organização pai', async () => {
    const { pageVisual } = await import('../pageIcons')
    const c = newCampaign('Org')
    const n = add(c, 'nacao', 'Reino')
    const f = add(c, 'faccao', 'Guilda', n)
    const g = add(c, 'grupo', 'Bando', f)
    c.pages[n].icon = { name: 'crown', path: 'M1 1L2 2Z' }
    expect(pageVisual(c.pages[g], c.pages)).toEqual({ kind: 'mdi', path: 'M1 1L2 2Z' })
    c.pages[f].icon = { name: 'sword', path: 'M3 3Z' }
    expect(pageVisual(c.pages[g], c.pages)).toEqual({ kind: 'mdi', path: 'M3 3Z' })
    c.pages[g].icon = { name: 'own', path: 'M9 9Z' }
    expect(pageVisual(c.pages[g], c.pages)).toEqual({ kind: 'mdi', path: 'M9 9Z' })
    // sem a campanha, o padrão do tipo
    expect(pageVisual({ ...c.pages[f], icon: undefined }).kind).toBe('mdi')
  })
})

describe('Nação (lugar), troca de id e herança da Cidade', () => {
  const world = () => {
    const c = newCampaign('Mundo')
    const terr = add(c, 'territorio', 'Terras')
    const reg = add(c, 'regiao', 'Vale', terr)
    const pais = add(c, 'pais', 'Aurélia', reg)
    const cid = add(c, 'cidade', 'Porto', pais)
    const org = add(c, 'nacao', 'Reino de Aurel')
    const guilda = add(c, 'faccao', 'Guilda', org)
    return { c, terr, reg, pais, cid, org, guilda }
  }
  it('Nação fica entre Região e Cidade e se liga só a uma organização Nação, herdando o ícone', async () => {
    const { c, reg, pais, cid, org, guilda } = world()
    expect(add(c, 'cidade', 'Direto na região', reg)).toBeTruthy()
    expect(createPage(c, { type: 'pais', title: 'X', parent: cid }).issues.length).toBe(1)
    expect(updatePage(c, pais, { nation: guilda }).length).toBe(1)
    expect(updatePage(c, cid, { nation: org }).length).toBe(1)
    expect(updatePage(c, pais, { nation: org })).toEqual([])
    const { pageVisual } = await import('../pageIcons')
    c.pages[org].icon = { name: 'crown', path: 'M1 1Z' }
    expect(pageVisual(c.pages[pais], c.pages)).toEqual({ kind: 'mdi', path: 'M1 1Z' })
    const back = fromFile(JSON.parse(JSON.stringify(toFile(c)))).campaign!
    expect(back.pages[pais].nation).toBe(org)
    deletePage(c, org)
    expect(c.pages[pais].nation).toBeNull()
  })
  it('Cidade herda Raças, Religiões, Liderança e Alianças da Nação (e raças da Região)', async () => {
    const { effectiveList } = await import('../place')
    const { c, reg, pais, cid, org, guilda } = world()
    c.pages[reg].place!.races = ['dnd/races/elfo.png']
    c.pages[pais].place!.leaders = [org]
    c.pages[pais].place!.allies = [guilda]
    c.pages[pais].place!.religions = ['dnd/deities/tempus.png']
    const city = c.pages[cid]
    expect(effectiveList(c, city, 'races')).toEqual({ keys: ['dnd/races/elfo.png'], from: c.pages[reg] })
    expect(effectiveList(c, city, 'religions').from?.id).toBe(pais)
    expect(effectiveList(c, city, 'leaders')).toEqual({ keys: [org], from: c.pages[pais] })
    expect(effectiveList(c, city, 'allies').keys).toEqual([guilda])
    city.place!.leaders = [guilda]
    expect(effectiveList(c, city, 'leaders')).toEqual({ keys: [guilda], from: null })
  })
  it('trocar o id atualiza pai, vínculos, relações, reputação, Nação e [[id]] nos textos', async () => {
    const { renamePage } = await import('../model')
    const { c, pais, cid, org } = world()
    const pc = add(c, 'personagem', 'Herói')
    c.pages[pais].nation = org
    c.pages[pais].place!.leaders = [org]
    c.pages[pc].sheet!.reputations = [{ org, level: 2, renown: null }]
    c.pages[pc].sheet!.traits = [{ name: 'Leal', text: 'Serve [[reino-de-aurel|ao reino]] e [[Reino de Aurel]].' } as any]
    c.pages[pc].body = 'Veja [[reino-de-aurel]] e [[outra]].'
    expect(addLink(c, pc, org, 'membro de')).toEqual([])
    expect(renamePage(c, org, 'Aurel Coroa').issues).toEqual([])
    expect(c.pages['reino-de-aurel']).toBeUndefined()
    const n = 'aurel-coroa'
    expect(c.pages[n].id).toBe(n)
    expect(c.pages[pais].nation).toBe(n)
    expect(c.pages[pais].place!.leaders).toEqual([n])
    expect(c.pages[pc].sheet!.reputations[0].org).toBe(n)
    expect(c.pages[pc].links[0].to).toBe(n)
    expect(c.pages[pc].body).toBe('Veja [[aurel-coroa]] e [[outra]].')
    expect(c.pages[pc].sheet!.traits[0].text).toBe('Serve [[aurel-coroa|ao reino]] e [[Reino de Aurel]].')
    expect(c.pages[cid].parent).toBe(pais)
    expect(renamePage(c, n, pais).issues.length).toBe(1)
    expect(renamePage(c, n, '   ').issues.length).toBe(1)
    expect(validateCampaign(c)).toEqual([])
  })
})

describe('herança Região › Nação › Cidade › Distrito e linha do tempo', () => {
  it('Nação herda Sociedade da Região; Cidade herda Sociedade e Política da Nação; Distrito, da Cidade', async () => {
    const { effectiveList, effectiveText } = await import('../place')
    const c = newCampaign('H')
    const reg = add(c, 'regiao', 'Vale')
    const pais = add(c, 'pais', 'Aurélia', reg)
    const cid = add(c, 'cidade', 'Porto', pais)
    const dis = add(c, 'distrito', 'Docas', cid)
    const rei = add(c, 'personagem', 'Rei')
    c.pages[reg].place!.races = ['r/elfo']
    c.pages[pais].place!.demonym = 'aureliano'
    c.pages[pais].place!.government = 'Monarquia'
    c.pages[pais].place!.leaders = [rei]
    expect(effectiveList(c, c.pages[pais], 'races').from?.id).toBe(reg)
    expect(effectiveText(c, c.pages[dis], 'demonym')).toEqual({ text: 'aureliano', from: c.pages[pais] })
    expect(effectiveText(c, c.pages[dis], 'government').text).toBe('Monarquia')
    expect(effectiveList(c, c.pages[dis], 'leaders')).toEqual({ keys: [rei], from: c.pages[pais] })
    expect(effectiveList(c, c.pages[dis], 'races').keys).toEqual(['r/elfo'])
    c.pages[cid].place!.government = 'Conselho de mercadores'
    expect(effectiveText(c, c.pages[dis], 'government')).toEqual({ text: 'Conselho de mercadores', from: c.pages[cid] })
  })
  it('Cidade usa o ícone da Nação (lugar) e Distrito o da Cidade', async () => {
    const { pageVisual } = await import('../pageIcons')
    const c = newCampaign('I')
    const reg = add(c, 'regiao', 'Vale')
    const pais = add(c, 'pais', 'Aurélia', reg)
    const cid = add(c, 'cidade', 'Porto', pais)
    const dis = add(c, 'distrito', 'Docas', cid)
    const org = add(c, 'nacao', 'Reino')
    c.pages[org].icon = { name: 'crown', path: 'M1 1Z' }
    c.pages[pais].nation = org
    expect(pageVisual(c.pages[dis], c.pages)).toEqual({ kind: 'mdi', path: 'M1 1Z' })
    c.pages[cid].icon = { name: 'castle', path: 'M2 2Z' }
    expect(pageVisual(c.pages[dis], c.pages)).toEqual({ kind: 'mdi', path: 'M2 2Z' })
  })
})

describe('Religiões: Panteão › Religião › Divindade', () => {
  it('hierarquia, dados da divindade e adoradores herdados pela Religião', async () => {
    const { worshippersOf, deitiesOf } = await import('../deity')
    const c = newCampaign('Fé')
    const pan = add(c, 'panteao', 'Deuses')
    const rel = add(c, 'religiao', 'Os Três Mortos', pan)
    const bane = add(c, 'divindade', 'Bane', rel)
    const bhaal = add(c, 'divindade', 'Bhaal', rel)
    const solta = add(c, 'divindade', 'Tymora', pan)
    expect(createPage(c, { type: 'religiao', title: 'X', parent: bane }).issues.length).toBe(1)
    expect(createPage(c, { type: 'panteao', title: 'Y', parent: rel }).issues.length).toBe(1)
    expect(c.pages[bane].deity).toEqual({ domains: [], alignment: '', worshippers: [] })
    expect(updatePage(c, bane, { deity: { domains: ['guerra', 'inventado'], alignment: 'lm', worshippers: ['dnd/races/Race_Human.png'] } })).toEqual([])
    expect(c.pages[bane].deity).toEqual({ domains: ['guerra'], alignment: 'lm', worshippers: ['dnd/races/Race_Human.png'] })
    expect(updatePage(c, rel, { deity: { domains: [], alignment: '', worshippers: [] } }).length).toBe(1)
    c.pages[bhaal].deity!.worshippers = ['dnd/races/Race_Human.png', 'dnd/races/Race_Half-Orc.png']
    c.pages[solta].deity!.worshippers = ['dnd/races/Race_Halfling.png']
    expect(worshippersOf(c, c.pages[rel])).toEqual(['dnd/races/Race_Human.png', 'dnd/races/Race_Half-Orc.png'])
    expect(deitiesOf(c, pan).map(p => p.title)).toEqual(['Bane', 'Bhaal', 'Tymora'])
    expect(worshippersOf(c, c.pages[pan]).length).toBe(3)
    const back = fromFile(JSON.parse(JSON.stringify(toFile(c)))).campaign!
    expect(back.pages[bane].deity!.alignment).toBe('lm')
  })
  it('Os Céus de Etéria carrega o panteão de Faerûn sem problemas', async () => {
    const raw = (await import('@lore/campaigns/os-ceus-de-eteria.json')).default
    // Etéria usa o sistema D&D 5E: as raças do SRD vêm do modelo
    const dnd = fromFile((await import('../systems/dnd5e.json')).default).campaign!
    const r = fromFile(JSON.parse(JSON.stringify(raw)), id => (id === 'dnd5e' ? dnd : null))
    expect(r.campaign!.system).toBe('dnd5e')
    expect(Object.keys(toFile(r.campaign!).campaign.pages).length).toBeGreaterThanOrEqual(231)
    expect(r.issues).toEqual([])
    const c = r.campaign!
    const deuses = Object.values(c.pages).filter(p => p.type === 'divindade')
    expect(deuses.length).toBe(50)
    expect(deuses.filter(d => d.image.startsWith('dnd/deities/')).length).toBe(29)
    expect(deuses.every(d => d.deity!.domains.length && d.deity!.alignment && d.deity!.worshippers.every(w => ['raca', 'subraca'].includes(c.pages[w]?.type)))).toBe(true)
    expect(c.pages.torm.parent).toBe('a-triade')
    // raças: Raça › Sub-raça; fichas e lugares apontam para páginas
    expect(c.pages['anao-da-montanha']).toMatchObject({ type: 'subraca', parent: 'anao' })
    expect(c.pages['vinyx-jattak'].sheet!.race!.page).toBe('homem-rato')
    expect(c.pages['rieta-dracomonte'].sheet!.deities.map(d => d.page)).toEqual(['tempus', 'rainha-dos-corvos', 'bane', 'asmodeus'])
    expect(c.pages['os-tres-mortos'].parent).toBe('deuses-de-faerun')
    expect(c.pages['bane'].parent).toBe('os-tres-mortos')
  })
})

describe('Raças e referências por página', () => {
  it('imagens e nomes antigos viram páginas (Raça › Sub-raça), sem duplicar as que existem', () => {
    const c = newCampaign('R')
    const pan = add(c, 'panteao', 'Deuses')
    const tempus = add(c, 'divindade', 'Tempus', pan)
    c.pages[tempus].image = 'dnd/deities/Tempus_Icon_Original.png'
    const cid = add(c, 'cidade', 'Porto')
    const pc = add(c, 'personagem', 'Herói')
    const file = toFile(c) as any
    file.campaign.pages[cid].place.races = ['dnd/races/Race_Mountain_Dwarf.png', 'dnd/races/Race_Dwarf.png']
    file.campaign.pages[cid].place.religions = ['dnd/deities/Tempus_Icon_Original.png', 'dnd/deities/Bane_Deity_Icon_Original.png']
    file.campaign.pages[pc].sheet.race = { image: '', name: 'Homem-Rato' }
    file.campaign.pages[pc].sheet.deities = [{ image: 'dnd/deities/Tempus_Icon_Original.png', name: 'Tempus' }, { image: '', name: 'Sune' }]
    const r = fromFile(file)
    const k = r.campaign!
    expect(k.pages[cid].place!.races).toEqual(['anao-da-montanha', 'anao'])
    expect(k.pages['anao-da-montanha']).toMatchObject({ type: 'subraca', parent: 'anao', image: 'dnd/races/Race_Mountain_Dwarf.png' })
    expect(k.pages.anao).toMatchObject({ type: 'raca', image: '' })
    expect(k.pages[cid].place!.religions).toEqual([tempus, 'bane'])
    expect(k.pages.bane).toMatchObject({ type: 'divindade', parent: pan })
    expect(k.pages[pc].sheet!.race).toEqual({ page: 'homem-rato', image: '', name: 'Homem-Rato' })
    expect(k.pages[pc].sheet!.deities.map(d => d.page)).toEqual([tempus, 'sune'])
    // carregar de novo não cria nada (já são páginas)
    const again = fromFile(JSON.parse(JSON.stringify(toFile(k))))
    expect(again.issues).toEqual([])
    expect(Object.keys(again.campaign!.pages).length).toBe(Object.keys(k.pages).length)
  })
  it('renomear e excluir acompanham raça, religiões, adoradores e a ficha', async () => {
    const { renamePage } = await import('../model')
    const c = newCampaign('R2')
    const elfo = add(c, 'raca', 'Elfo')
    const deus = add(c, 'divindade', 'Corellon')
    const cid = add(c, 'cidade', 'Porto')
    const pc = add(c, 'personagem', 'Herói')
    c.pages[cid].place!.races = [elfo]
    c.pages[cid].place!.religions = [deus]
    c.pages[deus].deity!.worshippers = [elfo]
    c.pages[pc].sheet!.race = { page: elfo, image: '', name: 'Elfo' }
    c.pages[pc].sheet!.deities = [{ page: deus, image: '', name: 'Corellon' }]
    renamePage(c, elfo, 'elfos')
    expect([c.pages[cid].place!.races, c.pages[deus].deity!.worshippers, c.pages[pc].sheet!.race!.page]).toEqual([['elfos'], ['elfos'], 'elfos'])
    deletePage(c, deus)
    expect([c.pages[cid].place!.religions, c.pages[pc].sheet!.deities]).toEqual([[], []])
    deletePage(c, 'elfos')
    expect(c.pages[pc].sheet!.race).toBeNull()
  })
})

describe('Histórias → Campanhas', () => {
  it('copia as chaves antigas do navegador uma vez e aceita o formato antigo', () => {
    const mem = memory()
    const c = newCampaign('Velha', 'velha')
    mem.setItem('historias/indice', JSON.stringify(['velha']))
    mem.setItem('historias/campanha/velha', JSON.stringify(c))
    const store = createStore(mem)
    expect(store.list().map(x => x.id)).toEqual(['velha'])
    expect(mem.m.get(INDEX_KEY)).toBe(JSON.stringify(['velha']))
    expect(mem.m.has('historias/campanha/velha')).toBe(true)
    expect(migrateLegacyKeys(mem)).toBe(0)
    expect(fromFile({ format: 'historias', version: 1, campaign: c }).campaign?.id).toBe('velha')
    expect(toFile(c).format).toBe('campanhas')
  })
})

describe('Sistema como modelo da campanha', () => {
  const template = () => {
    const t = newCampaign('D&D', 'dnd-teste')
    add(t, 'raca', 'Humano')
    add(t, 'raca', 'Elfo')
    t.pages.humano.body = 'Texto do sistema.'
    return t
  }
  const withSystem = (raw: unknown, t: Campaign) => fromFile(JSON.parse(JSON.stringify(raw)), id => (id === 'dnd-teste' ? t : null))
  it('a campanha mostra as páginas do sistema, grava só o que muda e oculta em vez de excluir', async () => {
    const { pageOrigin, restoreFromSystem, unhidePage } = await import('../model')
    const t = fromFile(toFile(template())).campaign!
    const own = newCampaign('Etéria', 'eteria')
    own.system = 'dnd-teste'
    const pc = add(own, 'personagem', 'Herói')
    own.pages[pc].sheet!.race = { page: 'humano', image: '', name: 'Humano' }
    const c = withSystem(toFile(own), t).campaign!
    expect(Object.keys(c.pages).sort()).toEqual(['elfo', 'heroi', 'humano'])
    expect(c.pages.heroi.sheet!.race!.page).toBe('humano')
    expect(pageOrigin(c, 'humano')).toBe('sistema')
    expect(Object.keys(toFile(c).campaign.pages)).toEqual(['heroi'])
    // editar: a cópia da campanha vale e é gravada
    updatePage(c, 'humano', { body: 'Humanos de Etéria.' })
    expect(pageOrigin(c, 'humano')).toBe('editada')
    expect(toFile(c).campaign.pages.humano.body).toBe('Humanos de Etéria.')
    const again = withSystem(toFile(c), t).campaign!
    expect(again.pages.humano.body).toBe('Humanos de Etéria.')
    restoreFromSystem(again, 'humano')
    expect(again.pages.humano.body).toBe('Texto do sistema.')
    // excluir página do sistema: fica oculta só nesta campanha
    deletePage(again, 'elfo')
    expect(again.pages.elfo).toBeUndefined()
    expect(toFile(again).campaign.hidden).toEqual(['elfo'])
    const hidden = withSystem(toFile(again), t).campaign!
    expect(hidden.pages.elfo).toBeUndefined()
    unhidePage(hidden, 'elfo')
    expect(hidden.pages.elfo.title).toBe('Elfo')
    expect(t.pages.elfo).toBeDefined()
  })
  it('referência a página que só existe no sistema não cria cópia na campanha', () => {
    const t = fromFile(toFile(template())).campaign!
    const own = newCampaign('X', 'x')
    own.system = 'dnd-teste'
    const cid = add(own, 'cidade', 'Porto')
    own.pages[cid].place!.races = ['humano']
    const r = withSystem(toFile(own), t)
    expect(r.issues).toEqual([])
    expect(Object.keys(toFile(r.campaign!).campaign.pages)).toEqual(['porto'])
  })
  it('trocar de sistema tira as páginas não mudadas do antigo', async () => {
    const { setSystem } = await import('../model')
    const t = fromFile(toFile(template())).campaign!
    const own = newCampaign('Y', 'y')
    own.system = 'dnd-teste'
    const c = withSystem(toFile(own), t).campaign!
    updatePage(c, 'elfo', { body: 'nosso' })
    setSystem(c, '', null)
    expect(Object.keys(c.pages)).toEqual(['elfo'])
  })
})

describe('Sistema que não carregou', () => {
  it('não cria páginas no lugar das que são do sistema', () => {
    const own = newCampaign('Z', 'z')
    own.system = 'dnd5e'
    const cid = add(own, 'cidade', 'Porto')
    own.pages[cid].place!.races = ['humano']
    const r = fromFile(JSON.parse(JSON.stringify(toFile(own))), () => null)
    expect(r.issues.some(i => i.includes('não encontrado'))).toBe(true)
    expect(Object.keys(r.campaign!.pages)).toEqual(['porto'])
    expect(r.campaign!.pages.porto.place!.races).toEqual(['humano'])
  })
})

describe('traços herdados das páginas', async () => {
  const sh = await import('../sheet')
  const gr = await import('../grants')
  const ru = await import('../rules')
  const g = (p: Partial<import('../rules').Grant>) => ({ ...ru.blankGrant(), ...p })
  function setup() {
    const c = newCampaign('X')
    const elfo = add(c, 'raca', 'Elfo'), alto = add(c, 'subraca', 'Alto Elfo', elfo)
    const guer = add(c, 'classe', 'Guerreiro'), camp = add(c, 'subclasse', 'Campeão', guer)
    const tal = add(c, 'talento', 'Atleta'), mag = add(c, 'magia', 'Bola de Fogo')
    c.pages[elfo].grants = [g({ name: 'Visão no Escuro', text: 'Enxerga no escuro.' })]
    c.pages[alto].grants = [g({ name: 'Truque', text: 'Um truque.' })]
    c.pages[guer].grants = [
      g({ name: 'Estilo de Luta', level: 1 }), g({ name: 'Defesa', option: 'Estilo de Luta', level: 1 }),
      g({ name: 'Retomar o Fôlego', list: 'bonusActions', level: 1, recharge: 'curto' }), g({ name: 'Surto de Ação', list: 'actions', level: 2 }),
    ]
    c.pages[camp].grants = [g({ name: 'Crítico Aprimorado', level: 3 })]
    c.pages[mag].spell = { ...ru.blankSpellInfo(), level: 3, castingTime: '1 ação' }
    c.pages[mag].body = 'Explode.'
    const s = sh.blankSheet()
    s.race = { page: alto, image: '', name: '' }
    s.classes = [{ page: guer, subclass: camp, image: '', name: '', level: 1 }]
    s.feats = [{ page: tal, image: '', name: '' }]
    return { c, s, ids: { guer, mag } }
  }
  it('herda da raça-mãe, da sub-raça, da classe até o nível e do talento sem traços', () => {
    const { c, s } = setup()
    const h = gr.inheritedFeatures(s, c)
    expect(h.traits.map(f => f.name)).toEqual(['Visão no Escuro', 'Truque', 'Estilo de Luta', 'Atleta'])
    expect(h.bonusActions[0]).toMatchObject({ name: 'Retomar o Fôlego', origin: 'classe', recharge: 'curto', source: 'Guerreiro' })
    expect(h.actions).toEqual([])
    s.classes[0].level = 3
    const h3 = gr.inheritedFeatures(s, c)
    expect(h3.actions.map(f => f.name)).toEqual(['Surto de Ação'])
    expect(h3.traits.map(f => f.name)).toContain('Crítico Aprimorado')
  })
  it('o traço escrito na ficha substitui o herdado; opções só quando escolhidas', () => {
    const { c, s } = setup()
    s.traits.push({ name: 'Visao no escuro', text: 'outro', image: '', origin: 'racial', level: null })
    expect(gr.inheritedFeatures(s, c).traits.map(f => f.name)).not.toContain('Visão no Escuro')
    const opts = gr.optionsFor(s, c)
    expect(opts.map(o => [o.choice, o.grants.map(x => x.name)])).toEqual([['Estilo de Luta', ['Defesa']]])
    expect(gr.featureFromOption(opts[0].grants[0], opts[0].source)).toMatchObject({ name: 'Defesa', origin: 'classe' })
  })
  it('magia ligada à página usa os dados atuais dela', () => {
    const { c, ids } = setup()
    const sp = { ...ru.spellFromPage(c.pages[ids.mag]), recharge: 'longo' as const, charges: null }
    c.pages[ids.mag].body = 'Explode muito.'
    expect(gr.syncSpell(sp, c)).toMatchObject({ description: 'Explode muito.', level: 3, recharge: 'longo', page: ids.mag })
  })
  it('sanitizeGrants corrige lista, nível e recarga', () => {
    expect(ru.sanitizeGrants([{ name: 'A', list: 'x', level: '2', recharge: 'nope' }, null])).toEqual([{ ...ru.blankGrant(), name: 'A', level: 2 }])
  })
})

describe('edição do sistema (conteúdo base)', async () => {
  const sys = await import('../systems')
  const model = await import('../model')
  it('as campanhas herdam a edição; o que a campanha mudou continua dela; grava só a diferença', async () => {
    // o gerado: duas raças
    const base = newCampaign('Base', 'tst')
    const elfo = add(base, 'raca', 'Elfo'), anao = add(base, 'raca', 'Anão')
    // a edição do sistema: o gerado como modelo
    const ed = fromFile({ format: 'campanhas', version: 1, campaign: { id: 'tst', name: 'Tst', system: 'tst' } }, () => base).campaign!
    ed.id = sys.systemCampaignId('tst')
    sys.setSystemCampaign('tst', ed)
    const writes: [string, string][] = []
    const st = createStore(memory(), sys.templateOf, () => [ed], async (id, text) => { writes.push([id, text]); return '' })
    const camp = st.create('Mesa', 'mesa').campaign!
    st.mutate(camp.id, c => model.setSystem(c, 'tst', sys.templateOf('tst')))
    st.mutate(camp.id, c => updatePage(c, anao, { body: 'da mesa' }))
    expect(st.list().map(c => c.id)).toEqual(['mesa'])
    // o Mestre edita o sistema
    st.mutate(ed.id, c => updatePage(c, elfo, { body: 'editado no sistema' }))
    st.mutate(ed.id, c => updatePage(c, anao, { body: 'também no sistema' }))
    st.mutate(ed.id, c => { add(c, 'raca', 'Tortle'); return [] })
    const c = st.get('mesa')!
    expect(c.pages[elfo].body).toBe('editado no sistema')
    expect(c.pages[anao].body).toBe('da mesa')
    expect(c.pages.tortle).toBeTruthy()
    expect(model.pageOrigin(c, elfo)).toBe('sistema')
    await new Promise(r => setTimeout(r, 900))
    expect(writes.length).toBe(1)
    const saved = JSON.parse(writes[0][1]).campaign
    expect(Object.keys(saved.pages).sort()).toEqual([anao, elfo, 'tortle'].sort())
  })
})

describe('colar texto dos traços', async () => {
  const ru = await import('../rules')
  it('um traço por parágrafo, com ou sem negrito; parágrafo sem nome continua o anterior', () => {
    const t = '**Garras.** Você tem garras.\n\nElas causam 1d4.\n\n***Escalar.*** Deslocamento de escalada.\n\nTalento Felino. Dobra o deslocamento.'
    expect(ru.parsePastedGrants(t)).toEqual([
      { name: 'Garras', text: 'Você tem garras.\n\nElas causam 1d4.' },
      { name: 'Escalar', text: 'Deslocamento de escalada.' },
      { name: 'Talento Felino', text: 'Dobra o deslocamento.' },
    ])
  })
})

describe('efeitos dos traços e novos efeitos', async () => {
  const sh = await import('../sheet')
  const it_ = await import('../items')
  const ru = await import('../rules')
  const g = (p: Partial<import('../rules').Grant>) => ({ ...ru.blankGrant(), ...p })
  function setup() {
    const c = newCampaign('X')
    const raca = add(c, 'raca', 'Tritão'), cls = add(c, 'classe', 'Monge')
    c.pages[raca].grants = [g({ name: 'Anfíbio', abilityBonus: { con: 2 }, speeds: { swim: 0 }, resist: ['cold'], rolls: { 'save:wis': 'adv' } })]
    c.pages[cls].grants = [
      g({ name: 'Defesa sem Armadura', level: 1, acBase: 10, acAbilities: ['dex', 'wis'] }),
      g({ name: 'Movimento sem Armadura', level: 2, speeds: { walk: 3 } }),
      g({ name: 'Arquearia', option: 'Estilo de Luta', attackBonus: { ranged: 2 }, damageBonus: { melee: 1 } }),
    ]
    const s = sh.blankSheet()
    s.scores = { str: 10, dex: 16, con: 12, int: 10, wis: 14, cha: 8 }
    s.race = { page: raca, image: '', name: '' }
    s.classes = [{ page: cls, subclass: '', image: '', name: '', level: 1 }]
    return { c, s }
  }
  it('o traço aplica atributo, deslocamento, resistência, vantagem e CA sem armadura', () => {
    const { c, s } = setup()
    const d = it_.effectiveSheet(s, c).sheet
    expect(d.scores.con).toBe(14)
    expect(d.speed).toBe('9 m, natação 9 m')
    expect(d.damage.resistant).toContain('cold')
    expect(d.bonus?.adv).toEqual(['save:wis'])
    expect(d.ac).toBe(15)
    expect(d.acNote).toBe('defesa sem armadura')
    s.classes[0].level = 2
    expect(it_.effectiveSheet(s, c).sheet.speed).toBe('12 m, natação 12 m')
  })
  it('opção só vale quando escolhida; bônus de ataque e dano por alcance', () => {
    const { c, s } = setup()
    expect(it_.effectiveSheet(s, c).sheet.bonus?.attack).toEqual({})
    s.traits.push({ name: 'Arquearia', text: '', image: '', origin: 'classe', level: null })
    const d = it_.effectiveSheet(s, c).sheet
    expect(d.bonus?.attack).toEqual({ ranged: 2 })
    const bow = sh.blankItem(sh.EQUIP_SLOTS.find(x => x.types.includes('Longbows'))!, 'Longbows')
    const d0 = it_.effectiveSheet({ ...s, traits: [] }, c).sheet
    expect(it_.weaponStats(d, bow).toHit - it_.weaponStats(d0, bow).toHit).toBe(2)
    const club = sh.blankItem(sh.EQUIP_SLOTS.find(x => x.types.includes('Clubs'))!, 'Clubs')
    expect(it_.weaponStats(d, club).damageBonus - it_.weaponStats(d0, club).damageBonus).toBe(1)
    expect(it_.weaponStats(d, club).toHit).toBe(it_.weaponStats(d0, club).toHit)
  })
  it('equipamento também tem os novos efeitos e o arquivo os guarda', () => {
    const grants = ru.sanitizeGrants([{ name: 'A', speeds: { fly: 9, nope: 3 }, rolls: { 'skill:furtividade': 'dis', 'x:y': 'adv' }, acBase: '13', acAbilities: ['dex', 'zz'] }])
    expect(grants[0]).toMatchObject({ speeds: { fly: 9 }, rolls: { 'skill:furtividade': 'dis' }, acBase: 13, acAbilities: ['dex'] })
    expect(sh.rollLabel('skill:furtividade')).toBe('Furtividade')
    expect(sh.rollLabel('save:wis')).toBe('Resistência de Sabedoria')
  })
})

describe('várias fichas e visão do jogador', async () => {
  const sh = await import('../sheet')
  const ru = await import('../rules')
  it('as outras fichas passam pelo arquivo, sem reputação', () => {
    const c = newCampaign('X')
    const id = add(c, 'personagem', 'Ana')
    const extra = { ...sh.blankSheet(), label: 'Furtiva', reputations: [{ org: 'x', level: 1, renown: null }] }
    updatePage(c, id, { sheets: [extra] })
    expect(c.pages[id].sheets?.[0]).toMatchObject({ label: 'Furtiva', reputations: [] })
    const back = fromFile(JSON.stringify(toFile(c))).campaign!
    expect(back.pages[id].sheets?.map(s => s.label)).toEqual(['Furtiva'])
    updatePage(c, id, { sheets: [] })
    expect(c.pages[id].sheets).toBeUndefined()
    expect(sh.sheetLabel(sh.blankSheet(), 0)).toBe('Principal')
    expect(sh.sheetLabel(sh.blankSheet(), 2)).toBe('Ficha 3')
  })
  it('o jogador não navega por raças, classes, antecedentes, talentos e magias', () => {
    const c = newCampaign('X')
    const r = add(c, 'raca', 'Elfo'), m = add(c, 'magia', 'Luz'), p = add(c, 'personagem', 'Ana')
    const v = ru.playerView(c)
    expect(Object.keys(v.pages)).toEqual([p])
    expect(c.pages[r] && c.pages[m]).toBeTruthy()
  })
})

describe('ícones de ações, magias e genéricos (bg3.wiki)', async () => {
  const img = await import('../images')
  it('chaves antigas acham o arquivo renomeado', () => {
    expect(img.resolveImage('dnd/actions/Divine_Smite_Unfaded_Icon.webp')).toBe('dnd/actions/Divine_Smite.webp')
    expect(img.resolveImage('dnd/spells/Aid_Unfaded_Icon.webp')).toBe('dnd/spells/Aid_Icon.webp')
    expect(img.resolveImage('dnd/actions/Gather_Your_Allies_class_action_Unfaded_Icon.webp')).toBe('dnd/actions/Gather_Your_Allies.webp')
    expect(img.imageUrl('dnd/actions/Divine_Smite_Unfaded_Icon.webp')).not.toBe('')
    expect(img.resolveImage('dnd/actions/Nada_Disso.webp')).toBe('')
  })
  it('as quatro abas do seletor têm imagens', () => {
    expect(img.ICON_TABS.map(t => t.id)).toEqual(['feat', 'action', 'spell', 'generic'])
    for (const t of img.ICON_TABS) expect(img.imagesOf(t.id).length).toBeGreaterThan(0)
    expect(img.describe('generic', 'dnd/generic/Generic_Acid_Icon.webp').label).toBe('Acid')
  })
})

describe('Publicar', () => {
  it('grava o sistema na hora e as campanhas pedidas, e junta os erros', async () => {
    const sys = newCampaign('D&D'); sys.id = '@dnd5e'
    const written: string[] = [], published: string[] = []
    const s = createStore(memory(), () => null, () => [sys],
      async id => { written.push(id); return '' },
      async (id, text) => { published.push(id); return id === 'ruim' ? { error: 'falhou', file: '', backup: '' } : { error: '', file: `dragons_breath_lore/campaigns/${id}.json`, backup: JSON.parse(text).campaign.id === id ? 'b' : '' } })
    s.addSystems()
    s.create('Terra Devastada', 'terra-devastada'); s.create('Ruim', 'ruim'); s.create('Avulsa', 'avulsa')
    const r = await s.publish(['terra-devastada', 'ruim', 'nao-existe'])
    expect(written).toEqual(['dnd5e'])
    expect(published).toEqual(['terra-devastada', 'ruim'])
    expect(r.done.some(l => l.includes('dragons_breath_lore/campaigns/terra-devastada.json (anterior em b)'))).toBe(true)
    expect(r.errors).toEqual(['Ruim: falhou'])
    expect(s.state.error).toMatch(/falhou/)
  })
  it('publica uma campanha só, ou um sistema só', async () => {
    const sys = newCampaign('D&D'); sys.id = '@dnd5e'
    const written: string[] = [], published: string[] = []
    const s = createStore(memory(), () => null, () => [sys],
      async id => { written.push(id); return '' },
      async id => { published.push(id); return { error: '', file: `dragons_breath_lore/campaigns/${id}.json`, backup: '' } })
    s.addSystems()
    s.create('Avulsa', 'avulsa')
    await s.publish(['avulsa'], [])
    expect(written).toEqual([])
    expect(published).toEqual(['avulsa'])
    await s.publish([], ['dnd5e'])
    expect(written).toEqual(['dnd5e'])
    expect(published).toEqual(['avulsa'])
  })
})
