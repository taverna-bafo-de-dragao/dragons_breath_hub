// Campanhas: o que a ficha herda das páginas de regras. A ficha aponta para páginas (raça ou sub-raça,
// classes com subclasse e nível, antecedente, talentos) e, ao ser mostrada, recebe os traços e as
// características delas (Page.grants). Editar a página muda todas as fichas que a usam; os traços
// escritos na própria ficha continuam como estão. As opções de uma escolha (Estilo de Luta,
// Invocações…) não entram sozinhas: o jogador copia a sua para a ficha (optionsFor).
import { spellFromPage, type Grant, type GrantList } from './rules'
import type { Feature, FeatureOrigin, Sheet, Spell } from './sheet'
import type { Campaign, Page } from './types'

export interface GrantSource { page: Page; origin: FeatureOrigin; level: number | null }

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '')

/** As páginas de onde a ficha herda, na ordem do bloco: raça (a raça-mãe antes da sub-raça), classes e subclasses, antecedente, talentos. */
export function grantSources(s: Sheet, c: Campaign | null | undefined): GrantSource[] {
  if (!c) return []
  const pg = (id?: string) => (id ? c.pages[id] ?? null : null)
  const out: GrantSource[] = []
  const race = pg(s.race?.page)
  if (race) {
    const parent = race.type === 'subraca' ? pg(race.parent ?? undefined) : null
    if (parent) out.push({ page: parent, origin: 'racial', level: null })
    out.push({ page: race, origin: 'racial', level: null })
  }
  for (const cc of s.classes) {
    const cls = pg(cc.page)
    const lv = cc.level ?? 1
    if (cls) out.push({ page: cls, origin: 'classe', level: lv })
    const sub = pg(cc.subclass)
    if (sub) out.push({ page: sub, origin: 'classe', level: lv })
  }
  const bg = pg(s.background?.page)
  if (bg) out.push({ page: bg, origin: 'antecedente', level: null })
  for (const f of s.feats) { const p = pg(f.page); if (p) out.push({ page: p, origin: 'talento', level: null }) }
  return out
}

const toFeature = (g: Grant, src: GrantSource): Feature => ({
  name: g.name, text: g.text, image: g.image || src.page.image, origin: src.origin, level: g.level,
  recharge: g.recharge, charges: g.charges, source: src.page.title,
})

/** Traços herdados, por lista. Opções ficam de fora; o que a ficha já tem com o mesmo nome também. */
export function inheritedFeatures(s: Sheet, c: Campaign | null | undefined): Record<GrantList, Feature[]> {
  const out: Record<GrantList, Feature[]> = { traits: [], actions: [], bonusActions: [], reactions: [] }
  const own = new Set([...s.traits, ...s.actions, ...s.bonusActions, ...s.reactions].map(f => norm(f.name)).filter(Boolean))
  const seen = new Set<string>()
  for (const src of grantSources(s, c)) {
    const grants = src.page.grants ?? []
    // talento sem traços escritos (só o índice): entra o próprio talento, com o resumo da página
    if (src.origin === 'talento' && !grants.some(g => !g.option)) {
      if (!own.has(norm(src.page.title))) out.traits.push({ name: src.page.title, text: src.page.body, image: src.page.image, origin: 'talento', level: null, source: src.page.title })
      continue
    }
    for (const g of grants) {
      if (g.option || !g.name.trim()) continue
      if (src.level !== null && g.level !== null && g.level > src.level) continue
      const k = norm(g.name)
      if (own.has(k) || seen.has(`${src.page.id}:${k}`)) continue
      seen.add(`${src.page.id}:${k}`)
      out[g.list].push(toFeature(g, src))
    }
  }
  return out
}

/**
 * Os traços que valem para a ficha, com os efeitos (bônus, CA, defesas…): os herdados até o nível de cada
 * classe e as opções que o jogador escolheu (copiadas para a ficha com o mesmo nome).
 */
export function activeGrants(s: Sheet, c: Campaign | null | undefined): { grant: Grant; source: GrantSource }[] {
  const own = new Set([...s.traits, ...s.actions, ...s.bonusActions, ...s.reactions].map(f => norm(f.name)).filter(Boolean))
  const out: { grant: Grant; source: GrantSource }[] = []
  for (const src of grantSources(s, c)) {
    for (const g of src.page.grants ?? []) {
      if (!g.name.trim()) continue
      if (src.level !== null && g.level !== null && g.level > src.level) continue
      if (g.option && !own.has(norm(g.name))) continue
      out.push({ grant: g, source: src })
    }
  }
  return out
}

/** As escolhas abertas para a ficha (Estilo de Luta, Invocações…): as opções das páginas escolhidas, até o nível atual. */
export function optionsFor(s: Sheet, c: Campaign | null | undefined): { choice: string; source: GrantSource; grants: Grant[] }[] {
  const out: { choice: string; source: GrantSource; grants: Grant[] }[] = []
  for (const src of grantSources(s, c)) {
    for (const g of src.page.grants ?? []) {
      if (!g.option) continue
      if (src.level !== null && g.level !== null && g.level > src.level) continue
      let grp = out.find(x => x.choice === g.option && x.source.page.id === src.page.id)
      if (!grp) out.push(grp = { choice: g.option, source: src, grants: [] })
      grp.grants.push(g)
    }
  }
  return out
}
/** A opção copiada para a ficha (o jogador a escolheu). */
export const featureFromOption = (g: Grant, src: GrantSource): Feature => ({
  name: g.name, text: g.text, image: g.image || src.page.image, origin: src.origin, level: g.level, recharge: g.recharge, charges: g.charges,
})

/** A magia da ficha com os dados atuais da página de Magia de onde veio (recarga e cargas são da ficha). */
export function syncSpell(sp: Spell, c: Campaign | null | undefined): Spell {
  const p = sp.page && c ? c.pages[sp.page] : null
  if (!p || p.type !== 'magia') return sp
  return { ...spellFromPage(p), recharge: sp.recharge, charges: sp.charges }
}
