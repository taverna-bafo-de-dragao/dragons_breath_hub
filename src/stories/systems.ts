// Campanhas: os Sistemas que servem de modelo. Cada sistema traz um conjunto de páginas (raças, classes,
// antecedentes, talentos, magias…) em src/stories/systems/<id>.json, no mesmo formato de campanha.
// A campanha ligada a um sistema mostra essas páginas como se fossem dela; pode editar (a cópia dela
// vale) ou ocultar. Só o que ela muda é gravado (model.ts: fromFile/stripTemplate).
//
// Camadas: <id>.json é o gerado (scripts/dnd5e-gen.mjs; regerar sobrescreve); systems/editions/<id>.json
// são as edições do Mestre por cima dele (páginas mudadas ou novas e as ocultas), feitas no gerenciador
// em #/campanhas/mestre/@<id>. O modelo que as campanhas herdam é o gerado com as edições.
import { fromFile, rebaseTemplate } from './model'
import { FILE_FORMAT, FILE_VERSION, type Campaign } from './types'

export interface SystemDef {
  id: string
  /** Nome completo. */
  name: string
  /** Nome curto (selos, listas). */
  short: string
}

export const SYSTEMS: SystemDef[] = [
  { id: 'dnd5e', name: 'D&D 5E', short: 'D&D 5E' },
]
export const systemOf = (id: string | null | undefined) => SYSTEMS.find(s => s.id === id) ?? null

/** Id da "campanha" do sistema no gerenciador (a edição do conteúdo base). */
export const systemCampaignId = (id: string) => `@${id}`
/** O sistema editado por essa campanha do gerenciador (null = campanha comum). */
export const systemIdOf = (campaignId: string | null | undefined) => (campaignId?.startsWith('@') ? campaignId.slice(1) : null)
/** Onde ficam as edições do Mestre (para mostrar no gerenciador). */
export const editsPath = (id: string) => `src/stories/systems/editions/${id}.json`

// os modelos são carregados sob demanda (um arquivo grande por sistema)
const FILES = import.meta.glob('./systems/*.json', { import: 'default' }) as Record<string, () => Promise<unknown>>
const EDITS = import.meta.glob('./systems/editions/*.json', { import: 'default' }) as Record<string, () => Promise<unknown>>
const cache: Record<string, Campaign | null> = {}
const editable: Record<string, Campaign> = {}
const pending: Record<string, Promise<Campaign | null>> = {}

/** O modelo que as campanhas herdam: as páginas do sistema já com as edições (sem ligação com o gerado). */
function snapshot(sys: Campaign, id: string): Campaign {
  const c = JSON.parse(JSON.stringify(sys)) as Campaign
  c.id = id
  c.system = ''
  c.hidden = []
  return c
}

/** Carrega o modelo do sistema (uma vez): o gerado e as edições do Mestre. */
export function loadTemplate(id: string): Promise<Campaign | null> {
  if (id in cache) return Promise.resolve(cache[id])
  const load = FILES[`./systems/${id}.json`]
  if (!load) { cache[id] = null; return Promise.resolve(null) }
  const loadEdits = EDITS[`./systems/editions/${id}.json`]
  return (pending[id] ??= Promise.all([load(), loadEdits ? loadEdits() : Promise.resolve(null)]).then(([data, edits]) => {
    const base = fromFile(data).campaign
    if (!base) { cache[id] = null; return null }
    base.id = id
    // a "campanha" do sistema: o gerado como modelo, as edições como páginas dela
    const raw = (edits as any)?.campaign && typeof (edits as any).campaign === 'object' ? (edits as any).campaign : {}
    const def = systemOf(id)
    const sys = fromFile({ format: FILE_FORMAT, version: FILE_VERSION, campaign: { ...raw, id, name: def?.name ?? id, system: id } }, () => base).campaign!
    sys.id = systemCampaignId(id)
    sys.system = id
    editable[id] = sys
    cache[id] = snapshot(sys, id)
    return cache[id]
  }))
}
/** Carrega os modelos de todos os sistemas. */
export const loadAllTemplates = () => Promise.all(SYSTEMS.map(s => loadTemplate(s.id)))
/** O modelo já carregado (síncrono; null se ainda não foi carregado ou não existe). */
export const templateOf = (id: string | null | undefined): Campaign | null => (id ? cache[id] ?? null : null)
/** A edição do sistema no gerenciador (já carregado). */
export const systemCampaign = (id: string): Campaign | null => editable[id] ?? null
/** As edições do sistema mudaram: o modelo novo passa a valer para as campanhas abertas. */
export function commitSystem(id: string, campaigns: Campaign[]): void {
  const sys = editable[id]
  if (!sys) return
  cache[id] = snapshot(sys, id)
  for (const c of campaigns) if (c.system === id && c.id !== sys.id) rebaseTemplate(c, cache[id])
}
/** Para testes: registra um modelo sem arquivo. */
export function setTemplate(id: string, c: Campaign | null) { cache[id] = c }
/** Para testes: registra a edição do sistema (o gerado como modelo dela). */
export function setSystemCampaign(id: string, sys: Campaign) { editable[id] = sys; cache[id] = snapshot(sys, id) }
