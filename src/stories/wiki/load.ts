// Wiki dos jogadores: carrega a campanha publicada (dragons_breath_lore/campaigns/<id>.json) uma vez por sessão.
// O arquivo passa pelo mesmo fromFile do importar, então dados velhos ou editados à mão são corrigidos.
import { fromFile } from '../model'
import { loadTemplate, templateOf } from '../systems'
import type { Campaign } from '../types'

export type LoadResult =
  | { ok: true; campaign: Campaign; issues: string[] }
  | { ok: false; notFound: boolean; message: string }

const cache = new Map<string, Promise<LoadResult>>()

/** Caminho do arquivo publicado (relativo à página, como os outros arquivos de public/). */
export const publishedUrl = (id: string) => `${import.meta.env.BASE_URL}stories/${encodeURIComponent(id)}.json`

async function fetchCampaign(id: string): Promise<LoadResult> {
  let res: Response
  try { res = await fetch(publishedUrl(id), { cache: 'no-cache' }) } catch {
    return { ok: false, notFound: false, message: 'Não foi possível carregar a campanha (sem conexão?).' }
  }
  if (res.status === 404) return { ok: false, notFound: true, message: 'Esta campanha ainda não foi publicada.' }
  if (!res.ok) return { ok: false, notFound: false, message: `Não foi possível carregar a campanha (erro ${res.status}).` }
  let text = ''
  try { text = await res.text() } catch { return { ok: false, notFound: false, message: 'Não foi possível ler a campanha.' } }
  // o servidor de desenvolvimento devolve a página do site (HTML) para arquivos que não existem
  if (/^\s*</.test(text)) return { ok: false, notFound: true, message: 'Esta campanha ainda não foi publicada.' }
  // a campanha ligada a um sistema mostra também as páginas dele
  let system = ''
  try { system = String(JSON.parse(text)?.campaign?.system ?? '') } catch { /* o fromFile avisa */ }
  if (system) await loadTemplate(system)
  const { campaign, issues } = fromFile(text, templateOf)
  if (!campaign) return { ok: false, notFound: false, message: issues[0] ?? 'Arquivo de campanha inválido.' }
  return { ok: true, campaign, issues }
}

export function loadPublished(id: string): Promise<LoadResult> {
  let p = cache.get(id)
  if (!p) {
    p = fetchCampaign(id)
    cache.set(id, p)
    // erros não ficam guardados: a próxima visita tenta de novo
    p.then(r => { if (!r.ok) cache.delete(id) })
  }
  return p
}
