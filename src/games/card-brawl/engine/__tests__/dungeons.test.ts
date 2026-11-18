// Modo Masmorra, etapa 1 (docs/MASMORRA.md): os dados de data/dungeons.json, a validação dos
// registros, o Mestre (criar, salvar, voltar, remover) e o patch.
import { afterEach, describe, expect, it } from 'vitest'
import dungeonsJson from '../../data/dungeons.json'
import { BASE_DUNGEON, DUNGEON, DUNGEON_KINDS, ITEM_EFFECTS, type DungeonDef, type ItemDef, type RoomDef } from '../../dungeon/data'
import {
  createRecord, currentRecord, dungeonContext, isRecordChanged, recordDraft, recordIds, recordUsers, removeRecord, revertRecord, saveRecord, validateRecord,
} from '../../master/dungeonStore'
import { master, patchMarkdown } from '../../master/store'
import { applyPatch, emptyPatch, parsePatch, type GameFiles } from '../../patch/applyPatch'
import { PICKUP_IDS } from '../../play/pixelfx'
import { TargetShape } from '../enums'

const clone = <T>(v: T): T => JSON.parse(JSON.stringify(v))
afterEach(() => {
  for (const k of DUNGEON_KINDS) {
    for (const id of Object.keys(master.dungeons[k])) {
      if (id in BASE_DUNGEON[k]) revertRecord(k, id)
      else { delete master.dungeons[k][id]; delete (DUNGEON[k] as Record<string, unknown>)[id] }
    }
  }
})

describe('dados da Masmorra', () => {
  it('todos os registros do arquivo são válidos (sem erros)', () => {
    for (const k of DUNGEON_KINDS) for (const id of recordIds(k)) {
      const errors = validateRecord(k, currentRecord(k, id)!).filter(i => i.level === 'erro')
      expect(errors, `${k}/${id}`).toEqual([])
    }
  })
  it('o id de cada registro é a chave dele', () => {
    for (const k of DUNGEON_KINDS) for (const [id, rec] of Object.entries((dungeonsJson as any)[k])) expect((rec as any).id).toBe(id)
  })
  it('os pickups sugeridos existem no pixelfx', () => {
    for (const e of Object.values(ITEM_EFFECTS)) expect(PICKUP_IDS).toContain(e.pickup)
  })
})

describe('validação', () => {
  const room = (): RoomDef => recordDraft<RoomDef>('rooms', 'camara_quadrada')!
  const dungeon = (): DungeonDef => recordDraft<DungeonDef>('dungeons', 'masmorra_exemplo')!
  const errs = (k: Parameters<typeof validateRecord>[0], r: any) => validateRecord(k, r).filter(i => i.level === 'erro').map(i => i.text)

  it('o raio da sala respeita a faixa da forma', () => {
    const r = room(); r.shape = TargetShape.CROSS; r.radius_max = 7
    expect(errs('rooms', r).join()).toMatch(/Raio de Cruz: de 2 a 6/)
    r.radius_max = 6; r.radius_min = 2
    expect(errs('rooms', r)).toEqual([])
  })
  it('uma sala precisa de algum conteúdo com peso', () => {
    const r = room(); r.contents = { empty: 0, item: 0, group: 0, summoner: 0 }
    expect(errs('rooms', r).join()).toMatch(/Pelo menos um conteúdo/)
  })
  it('a Masmorra não aceita referências desconhecidas', () => {
    const m = dungeon(); m.rooms = [{ id: 'nao_existe', weight: 1 }]; m.locks = { ferro: 1 }
    const out = errs('dungeons', m).join(' | ')
    expect(out).toMatch(/Sala desconhecida/)
    expect(out).toMatch(/Tipo de chave desconhecido: ferro/)
  })
  it('mínimos não passam dos máximos', () => {
    const m = dungeon(); m.rooms_min = 10; m.rooms_max = 5; m.corridor_min = 6; m.corridor_max = 2
    const out = errs('dungeons', m).join(' | ')
    expect(out).toMatch(/mínimo de salas/)
    expect(out).toMatch(/corredor mínimo/)
  })
  it('o cenário precisa ser uma carta de cenário', () => {
    const m = dungeon(); m.scenario = 'goblin_archer'
    expect(errs('dungeons', m).join()).toMatch(/não é uma carta de cenário/)
  })
  it('o baralho fixo do grupo tem no máximo 10 cartas', () => {
    const g = recordDraft<any>('groups', 'bando_goblin')!
    g.cards = Array(11).fill('goblin_archer')
    expect(errs('groups', g).join()).toMatch(/no máximo 10 cartas/)
  })
  it('a chave pede um tipo de chave; o pickup precisa existir', () => {
    const it2 = recordDraft<ItemDef>('items', 'chave_bronze')!
    it2.key = null; it2.pickup = 'fire/fireball'
    const out = errs('items', it2).join(' | ')
    expect(out).toMatch(/tipo de chave/)
    expect(out).toMatch(/pickups do pixelfx/)
  })
  it('avisa quando falta o item da chave de uma porta', () => {
    const m = dungeon(); m.items = [{ id: 'moedas', weight: 1 }]; m.locks = { bronze: 1 }
    expect(validateRecord('dungeons', m).some(i => i.level === 'aviso' && /Chave de|chave de Bronze/i.test(i.text))).toBe(true)
  })
})

describe('Mestre', () => {
  it('criar já salva e coloca no registro em uso', () => {
    const r = createRecord('rooms', 'Sala Nova')!
    expect(r.id).toBe('sala_nova')
    expect(isRecordChanged('rooms', 'sala_nova')).toBe(true)
    expect(DUNGEON.rooms.sala_nova).toBeTruthy()
    expect(recordIds('rooms')).toContain('sala_nova')
    expect(validateRecord('rooms', r).filter(i => i.level === 'erro')).toEqual([])
  })
  it('salvar igual ao arquivo volta ao original', () => {
    const r = recordDraft<RoomDef>('rooms', 'cripta_cruz')!
    r.radius_max = 3
    saveRecord('rooms', r)
    expect(isRecordChanged('rooms', 'cripta_cruz')).toBe(true)
    expect(DUNGEON.rooms.cripta_cruz.radius_max).toBe(3)
    r.radius_max = (BASE_DUNGEON.rooms.cripta_cruz as RoomDef).radius_max
    saveRecord('rooms', r)
    expect(isRecordChanged('rooms', 'cripta_cruz')).toBe(false)
  })
  it('salvar limpa os campos que o efeito do item não usa', () => {
    const it2 = recordDraft<ItemDef>('items', 'chave_ouro')!
    it2.effect = 'coins'; it2.value = 7.6
    const saved = saveRecord('items', it2)
    expect(saved.key).toBeNull()
    expect(saved.value).toBe(8)
  })
  it('remover um registro do arquivo marca para sair no patch; quem usa é avisado', () => {
    const m = recordDraft<DungeonDef>('dungeons', 'masmorra_exemplo')!
    m.rooms = [{ id: 'galeria_cone', weight: 1 }]
    saveRecord('dungeons', m)
    expect(recordUsers('rooms', 'galeria_cone')).toContain('Masmorra de Exemplo')
    removeRecord('rooms', 'galeria_cone')
    expect(recordIds('rooms')).not.toContain('galeria_cone')
    expect(master.dungeons.rooms.galeria_cone).toBeNull()
    expect(dungeonContext().data.rooms.galeria_cone).toBeUndefined()
  })
  it('o patch traz os registros e o bloco de dados', () => {
    createRecord('items', 'Elixir')
    removeRecord('keys', 'ouro')
    const md = patchMarkdown()
    expect(md).toMatch(/# Masmorra/)
    expect(md).toMatch(/Item: Elixir \(`elixir`, novo\)/)
    expect(md).toMatch(/Tipo de chave: Ouro \(`ouro`, removido\)/)
    const data = parsePatch(md)
    expect(data.dungeons?.items?.elixir).toMatchObject({ name: 'Elixir', effect: 'coins' })
    expect(data.dungeons?.keys?.ouro).toBeNull()
  })
})

describe('patch em data/dungeons.json', () => {
  const files = (): GameFiles => ({
    cards: {}, wiki: { cards: [], glossary: {} }, ai: { personalities: {}, profiles: {} }, shop: { packs: [] },
    constants: { GameEnums: { COLLECTION_LABELS: {} } } as any, collectionIcons: {}, configText: '', dungeons: clone(dungeonsJson) as any,
  })
  it('grava, troca e remove registros', () => {
    const f = files()
    const room = { ...clone((dungeonsJson as any).rooms.cripta_cruz), radius_max: 3 }
    const r = applyPatch(f, { ...emptyPatch(), dungeons: { rooms: { cripta_cruz: room, nova: { ...room, id: 'nova', name: 'Nova' } }, keys: { ouro: null } } })
    expect(r.changed.dungeons).toBe(true)
    expect((f.dungeons as any).rooms.cripta_cruz.radius_max).toBe(3)
    expect((f.dungeons as any).rooms.nova.name).toBe('Nova')
    expect((f.dungeons as any).keys.ouro).toBeUndefined()
    expect(r.report.join()).toMatch(/novo Nova/)
  })
  it('patch sem registros da Masmorra não mexe no arquivo', () => {
    const f = files()
    const r = applyPatch(f, { ...emptyPatch(), dungeons: { rooms: {}, items: {} } })
    expect(r.changed.dungeons).toBeFalsy()
  })
})
