// Campanhas: as Campanhas do Mestre, guardadas no localStorage deste navegador.
// Cada campanha fica numa chave própria (`campanhas/campanha/<id>`) e a lista de ids em
// `campanhas/indice`. Exportar gera o mesmo JSON que é publicado em dragons_breath_lore/campaigns/<id>.json.
import { reactive } from 'vue'
import { freeId, fromFile, newCampaign, slugify, stripTemplate, toFile } from './model'
import { SYSTEMS, commitSystem, systemCampaign, systemIdOf, templateOf } from './systems'
import { FILE_FORMAT, type Campaign } from './types'

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

export const INDEX_KEY = 'campanhas/indice'
export const campaignKey = (id: string) => `campanhas/campanha/${id}`
const LEGACY_PREFIX = 'historias/'

/** Copia historias/* para campanhas/* (índice, campanhas, estilo da ficha e backups). */
export function migrateLegacyKeys(storage: StorageLike & { length?: number; key?: (i: number) => string | null }): number {
  const keys: string[] = []
  if (typeof storage.length === 'number' && storage.key) {
    for (let i = 0; i < storage.length; i++) { const k = storage.key(i); if (k?.startsWith(LEGACY_PREFIX)) keys.push(k) }
  } else {
    // armazenamento sem listagem (testes): o índice diz quais campanhas existem
    keys.push(LEGACY_PREFIX + 'indice')
    try { for (const id of JSON.parse(storage.getItem(LEGACY_PREFIX + 'indice') ?? '[]')) keys.push(`${LEGACY_PREFIX}campanha/${id}`) } catch { /* índice ruim */ }
  }
  let n = 0
  for (const k of keys) {
    const v = storage.getItem(k)
    const nk = 'campanhas/' + k.slice(LEGACY_PREFIX.length)
    if (v !== null && storage.getItem(nk) === null) { storage.setItem(nk, v); n++ }
  }
  return n
}

function browserStorage(): StorageLike | null {
  try { return typeof localStorage === 'undefined' ? null : localStorage } catch { return null }
}

export type ImportResult =
  | { ok: true; campaign: Campaign; issues: string[] }
  | { ok: false; conflict?: Campaign; issues: string[] }

/** Grava as edições de um sistema (src/stories/systems/editions/<id>.json); devolve o erro ou ''. */
export type SystemWriter = (id: string, text: string) => Promise<string>
/** No servidor local, a rota /__campanhas/sistema (vite.config.js) grava o arquivo. */
const devWriter: SystemWriter = async (id, text) => {
  try {
    const res = await fetch('/__campanhas/sistema', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, text }) })
    const data = await res.json().catch(() => ({}))
    return res.ok && data.ok ? '' : data.error || `Erro ${res.status}`
  } catch (e) { return String((e as Error)?.message ?? e) }
}

/** Publica uma campanha (dragons_breath_lore/campaigns/<id>.json); devolve o erro ou '' e o backup do arquivo anterior. */
export type CampaignPublisher = (id: string, text: string) => Promise<{ error: string; file: string; backup: string }>
/** No servidor local, a rota /__campanhas/publicar (vite.config.js) grava o arquivo. */
const devPublisher: CampaignPublisher = async (id, text) => {
  try {
    const res = await fetch('/__campanhas/publicar', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id, text }) })
    const data = await res.json().catch(() => ({}))
    return res.ok && data.ok ? { error: '', file: data.file, backup: data.backup ?? '' } : { error: data.error || `Erro ${res.status}`, file: '', backup: '' }
  } catch (e) { return { error: String((e as Error)?.message ?? e), file: '', backup: '' } }
}

/**
 * `templates` dá o modelo de cada sistema (systems.ts templateOf); sem ele, só as páginas da campanha.
 * `systems` dá as edições dos sistemas (ids @<sistema>): ficam junto das campanhas, mas gravam no
 * arquivo do sistema (`writer`), e as campanhas daquele sistema passam a herdar a versão nova.
 */
export function createStore(
  storage: StorageLike | null = browserStorage(),
  templates: (system: string) => Campaign | null = templateOf,
  systems: () => Campaign[] = () => SYSTEMS.map(s => systemCampaign(s.id)).filter((c): c is Campaign => !!c),
  writer: SystemWriter = devWriter,
  publisher: CampaignPublisher = devPublisher,
) {
  const state = reactive({
    campaigns: {} as Record<string, Campaign>,
    /** Último erro de gravação (armazenamento cheio ou bloqueado); vazio quando está tudo salvo. */
    error: '',
    /** Problemas encontrados ao carregar (campanha corrompida etc.). */
    loadIssues: [] as string[],
    /** Sistemas com edição ainda não gravada no arquivo. */
    systemSaving: {} as Record<string, boolean>,
  })

  const read = (key: string): string | null => { try { return storage?.getItem(key) ?? null } catch { return null } }
  function write(key: string, value: string | null): boolean {
    if (!storage) { state.error = 'Armazenamento do navegador indisponível: nada será salvo. Exporte o JSON para não perder o trabalho.'; return false }
    try {
      if (value === null) storage.removeItem(key)
      else storage.setItem(key, value)
      state.error = ''
      return true
    } catch {
      state.error = 'Não foi possível salvar no navegador (armazenamento cheio ou bloqueado). Exporte o JSON para não perder o trabalho.'
      return false
    }
  }
  const saveIndex = () => write(INDEX_KEY, JSON.stringify(Object.keys(state.campaigns).filter(id => !systemIdOf(id))))
  // edições de sistema: o modelo novo vale na hora; o arquivo é gravado um instante depois da última mudança
  const timers: Record<string, ReturnType<typeof setTimeout>> = {}
  function saveSystem(id: string, c: Campaign): boolean {
    const sid = systemIdOf(id)!
    commitSystem(sid, Object.values(state.campaigns))
    clearTimeout(timers[sid])
    state.systemSaving[sid] = true
    timers[sid] = setTimeout(async () => {
      const err = await writer(sid, JSON.stringify(toFile(c), null, 1))
      state.systemSaving[sid] = false
      state.error = err ? `Não foi possível gravar as edições do sistema: ${err}` : ''
    }, 800)
    return true
  }
  // grava só o que é da campanha (as páginas do sistema que ela não mudou ficam de fora)
  const save = (id: string) => {
    const c = state.campaigns[id]
    if (!c) return false
    if (systemIdOf(id)) return saveSystem(id, c)
    return write(campaignKey(id), JSON.stringify(stripTemplate(c)))
  }

  // Histórias virou Campanhas: as chaves antigas (historias/…) são copiadas uma vez para as novas.
  // As antigas ficam como estavam, de reserva.
  if (storage && read(INDEX_KEY) === null && read(LEGACY_PREFIX + 'indice') !== null) migrateLegacyKeys(storage)

  // carregar
  let ids: unknown = []
  try { ids = JSON.parse(read(INDEX_KEY) ?? '[]') } catch { state.loadIssues.push('Índice das campanhas corrompido') }
  for (const id of Array.isArray(ids) ? ids : []) {
    if (typeof id !== 'string') continue
    const raw = read(campaignKey(id))
    if (raw === null) { state.loadIssues.push(`Campanha ${id} não encontrada no navegador`); continue }
    let parsed: unknown
    try { parsed = JSON.parse(raw) } catch { state.loadIssues.push(`Campanha ${id} corrompida`); continue }
    const { campaign, issues } = fromFile(toFileShape(parsed), templates)
    if (!campaign) { state.loadIssues.push(`Campanha ${id}: ${issues.join('; ')}`); continue }
    campaign.id = id
    state.campaigns[id] = campaign
    state.loadIssues.push(...issues.map(i => `${campaign.name}: ${i}`))
  }

  /** Põe as edições dos sistemas já carregados (o store pode ter sido criado antes de eles carregarem). */
  const addSystems = () => { for (const sys of systems()) if (!state.campaigns[sys.id]) state.campaigns[sys.id] = sys }
  addSystems()

  const taken = (id: string) => id in state.campaigns

  /**
   * Publicar: grava agora as edições dos sistemas (sem esperar) e cada campanha de `ids` em
   * dragons_breath_lore/campaigns/<id>.json. `systemIds`: quais sistemas ('all' = todos os carregados; [] = nenhum).
   * Devolve uma linha por arquivo e os erros.
   */
  async function publish(ids: string[], systemIds: string[] | 'all' = 'all'): Promise<{ done: string[]; errors: string[] }> {
    const done: string[] = [], errors: string[] = []
    for (const c of Object.values(state.campaigns)) {
      const sid = systemIdOf(c.id)
      if (!sid || (systemIds !== 'all' && !systemIds.includes(sid))) continue
      clearTimeout(timers[sid])
      state.systemSaving[sid] = true
      const err = await writer(sid, JSON.stringify(toFile(c), null, 1))
      state.systemSaving[sid] = false
      if (err) errors.push(`Sistema ${c.name}: ${err}`)
      else done.push(`Sistema ${c.name}: src/stories/systems/editions/${sid}.json`)
    }
    for (const id of ids) {
      const c = state.campaigns[id]
      if (!c || systemIdOf(id)) continue
      const r = await publisher(id, JSON.stringify(toFile(c), null, 2))
      if (r.error) errors.push(`${c.name}: ${r.error}`)
      else done.push(`${c.name}: ${r.file}${r.backup ? ` (anterior em ${r.backup})` : ''}`)
    }
    state.error = errors.length ? `Publicar: ${errors.join('; ')}` : ''
    return { done, errors }
  }

  return {
    publish,
    state,
    list(): Campaign[] { return Object.values(state.campaigns).filter(c => !systemIdOf(c.id)).sort((a, b) => a.name.localeCompare(b.name)) },
    get(id: string): Campaign | null { return state.campaigns[id] ?? null },
    addSystems,

    /** Nova campanha. `id` (opcional) liga à Campanha do Hub com o mesmo id. */
    create(name: string, id?: string): { campaign: Campaign | null; issues: string[] } {
      const wanted = slugify(id || name)
      if (id && taken(wanted)) return { campaign: null, issues: [`Já existe uma campanha com o id ${wanted}`] }
      const c = newCampaign(name, id ? wanted : freeId(name, taken))
      state.campaigns[c.id] = c
      save(c.id); saveIndex()
      return { campaign: state.campaigns[c.id], issues: [] }
    },

    /**
     * Aplica uma operação do model.ts e salva se ela não devolver problemas.
     * Ex.: `store.mutate(id, c => setParent(c, pagina, pai))`.
     */
    mutate(id: string, op: (c: Campaign) => string[] | void): string[] {
      const c = state.campaigns[id]
      if (!c) return [`Campanha inexistente: ${id}`]
      const issues = op(c) ?? []
      if (!issues.length) save(id)
      return issues
    },

    rename(id: string, name: string, summary?: string): void {
      const c = state.campaigns[id]
      if (!c) return
      c.name = name.trim() || c.name
      if (summary !== undefined) c.summary = summary
      c.updated = Date.now()
      save(id)
    },

    remove(id: string): void {
      if (!(id in state.campaigns) || systemIdOf(id)) return
      delete state.campaigns[id]
      write(campaignKey(id), null); saveIndex()
    },

    /** O JSON da campanha (backup e arquivo publicado). */
    exportText(id: string): string | null {
      const c = state.campaigns[id]
      return c ? JSON.stringify(toFile(c), null, 2) : null
    },

    /**
     * Importa um JSON exportado. Se já existe campanha com o mesmo id, devolve `conflict` e não
     * muda nada; chame de novo com `mode: 'replace'` (substitui) ou `'copy'` (novo id).
     */
    importText(text: string, mode: 'ask' | 'replace' | 'copy' = 'ask'): ImportResult {
      const { campaign, issues } = fromFile(text, templates)
      if (!campaign) return { ok: false, issues }
      if (taken(campaign.id)) {
        if (mode === 'ask') return { ok: false, conflict: state.campaigns[campaign.id], issues }
        if (mode === 'copy') { campaign.id = freeId(campaign.id, taken); campaign.name = `${campaign.name} (cópia)` }
      }
      state.campaigns[campaign.id] = campaign
      save(campaign.id); saveIndex()
      return { ok: true, campaign: state.campaigns[campaign.id], issues }
    },
  }
}

/** O localStorage guarda só a campanha; o fromFile espera o envelope do arquivo. */
const toFileShape = (campaign: unknown) => ({ format: FILE_FORMAT, version: 1, campaign })

export type CampanhasStore = ReturnType<typeof createStore>

let instance: CampanhasStore | null = null
/** O store do navegador (criado na primeira chamada). */
export const campanhas = (): CampanhasStore => (instance ??= createStore())

/** Baixa o JSON da campanha como `<id>.json` (para backup ou para dragons_breath_lore/campaigns/). */
export function downloadCampaign(store: CampanhasStore, id: string): boolean {
  const text = store.exportText(id)
  if (!text || typeof document === 'undefined') return false
  const url = URL.createObjectURL(new Blob([text], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${id}.json`
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
  return true
}
