// O núcleo de "aplicar um patch do Mestre", usado por dois caminhos:
//   - npm run patch (scripts/card-brawl-patch.mjs), para os .md de uma pasta;
//   - o botão "Aplicar patch" do Mestre, pelo servidor de desenvolvimento (vite.config.js).
// Lê os arquivos de dados, aplica cada patch com src/games/card-brawl/patch/applyPatch.ts (carregado
// pelo Vite, com o TypeScript do projeto) e grava o que mudou no formato em que estava.
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { execFileSync } from 'node:child_process'

export function patchFiles(root) {
  const GAME = join(root, 'src/games/card-brawl')
  return {
    cards: join(GAME, 'data/cards.json'),
    wiki: join(root, 'public/wiki/card-brawl/cards.json'),
    ai: join(GAME, 'data/ai.json'),
    shop: join(GAME, 'data/shop.json'),
    constants: join(GAME, 'data/constants.json'),
    collectionIcons: join(GAME, 'data/collection_icons.json'),
    config: join(GAME, 'engine/config.ts'),
    animations: join(GAME, 'data/animations.json'),
    effectAnimations: join(GAME, 'data/effect_animations.json'),
    termIcons: join(GAME, 'data/term_icons.json'),
    sounds: join(GAME, 'data/sounds.json'),
    screens: join(GAME, 'data/screens.json'),
    dungeons: join(GAME, 'data/dungeons.json'),
  }
}

const readJson = f => JSON.parse(readFileSync(f, 'utf8'))
// cada arquivo volta no formato em que estava (cards/ai/wiki numa linha; shop/constants indentados)
const writeJson = (f, data, indent) => writeFileSync(f, JSON.stringify(data, null, indent) + (indent ? '\n' : ''))
const indentOf = f => { const t = readFileSync(f, 'utf8'); const m = t.match(/^\{\n( +|\t)/); return m ? m[1] : 0 }

/**
 * Aplica os patches (`{ name, text }`, na ordem) e grava os arquivos.
 * `load` carrega um módulo do projeto (o ssrLoadModule do Vite). Devolve, por patch, o relatório e
 * os avisos, e quais arquivos mudaram. Com `dry`, não grava nada.
 */
export async function applyPatches({ root, load, patches, dry = false }) {
  const FILES = patchFiles(root)
  const { parsePatch, applyPatch } = await load('/src/games/card-brawl/patch/applyPatch.ts')
  const files = {
    cards: readJson(FILES.cards), wiki: readJson(FILES.wiki), ai: readJson(FILES.ai), shop: readJson(FILES.shop),
    constants: readJson(FILES.constants), collectionIcons: readJson(FILES.collectionIcons), configText: readFileSync(FILES.config, 'utf8'),
    animations: readJson(FILES.animations), effectAnimations: readJson(FILES.effectAnimations), termIcons: readJson(FILES.termIcons), sounds: readJson(FILES.sounds), screens: readJson(FILES.screens), dungeons: readJson(FILES.dungeons),
  }
  const changed = {}
  const results = []
  for (const p of patches) {
    const r = applyPatch(files, parsePatch(p.text))
    results.push({ name: p.name, report: r.report, warnings: r.warnings })
    for (const [k, v] of Object.entries(r.changed)) if (v) changed[k] = true
  }
  if (!dry) {
    if (changed.cards) writeJson(FILES.cards, files.cards, indentOf(FILES.cards))
    if (changed.wiki) writeJson(FILES.wiki, files.wiki, indentOf(FILES.wiki))
    if (changed.ai) writeJson(FILES.ai, files.ai, indentOf(FILES.ai))
    if (changed.shop) writeJson(FILES.shop, files.shop, indentOf(FILES.shop))
    if (changed.collectionIcons) writeJson(FILES.collectionIcons, files.collectionIcons, 2)
    if (changed.config) writeFileSync(FILES.config, files.configText)
    if (changed.animations) writeJson(FILES.animations, files.animations, indentOf(FILES.animations))
    if (changed.effectAnimations) writeJson(FILES.effectAnimations, files.effectAnimations, indentOf(FILES.effectAnimations))
    if (changed.termIcons) writeJson(FILES.termIcons, files.termIcons, 2)
    if (changed.sounds) writeJson(FILES.sounds, files.sounds, 2)
    if (changed.screens) writeJson(FILES.screens, files.screens, 2)
    if (changed.dungeons) writeJson(FILES.dungeons, files.dungeons, 2)
    if (changed.constants) {
      writeJson(FILES.constants, files.constants, indentOf(FILES.constants))
      // os rótulos e textos vão para o enums.ts gerado
      execFileSync(process.execPath, [join(root, 'scripts/card-brawl-enums.mjs')], { cwd: root, stdio: 'ignore' })
    }
  }
  return { results, changed: Object.keys(changed) }
}
