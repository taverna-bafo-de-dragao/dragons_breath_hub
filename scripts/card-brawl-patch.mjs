// Aplica os patches do Mestre (.md) aos dados do Card Brawl Tactics.
//
//   npm run patch                      aplica todos os .md da pasta de entrada, em ordem de nome
//   npm run patch -- <arquivo.md>      aplica só esse
//   npm run patch -- --dry             mostra o que mudaria, sem gravar nada
//
// Entrada: public/games/card-brawl-web/patch/ e patches/card-brawl/ (fora de public, não vai para o site).
// Depois de aplicado, o .md vai para patches/card-brawl/aplicados/ — fora de public/, para não
// ser publicado junto com o site.
//
// A lógica fica em src/games/card-brawl/patch/applyPatch.ts (com testes); este script só lê e grava
// os arquivos. O Vite carrega o TypeScript do projeto, então o patch usa as mesmas funções do jogo
// (textos dos efeitos, coleções) para refazer as entradas da Wiki.
import { createServer } from 'vite'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { execFileSync } from 'node:child_process'

const ROOT = process.cwd()
const GAME = join(ROOT, 'src/games/card-brawl')
const INBOX = [join(ROOT, 'public/games/card-brawl-web/patch'), join(ROOT, 'patches/card-brawl')]
const DONE = join(ROOT, 'patches/card-brawl/aplicados')
const FILES = {
  cards: join(GAME, 'data/cards.json'),
  wiki: join(ROOT, 'public/wiki/card-brawl/cards.json'),
  ai: join(GAME, 'data/ai.json'),
  shop: join(GAME, 'data/shop.json'),
  constants: join(GAME, 'data/constants.json'),
  collectionIcons: join(GAME, 'data/collection_icons.json'),
  config: join(GAME, 'engine/config.ts'),
  animations: join(GAME, 'data/animations.json'),
  termIcons: join(GAME, 'data/term_icons.json'),
}

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const explicit = args.filter(a => !a.startsWith('--'))
const patches = explicit.length
  ? explicit
  : INBOX.filter(existsSync).flatMap(dir => readdirSync(dir).filter(f => f.endsWith('.md')).map(f => join(dir, f))).sort((a, b) => basename(a).localeCompare(basename(b)))
if (!patches.length) { console.log('Nenhum patch para aplicar.'); process.exit(0) }

const readJson = f => JSON.parse(readFileSync(f, 'utf8'))
// cada arquivo volta no formato em que estava (cards/ai/wiki numa linha; shop/constants indentados)
const writeJson = (f, data, indent) => writeFileSync(f, JSON.stringify(data, null, indent) + (indent ? '\n' : ''))
const indentOf = f => { const t = readFileSync(f, 'utf8'); const m = t.match(/^\{\n( +|\t)/); return m ? m[1] : 0 }

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
try {
  const { parsePatch, applyPatch } = await vite.ssrLoadModule('/src/games/card-brawl/patch/applyPatch.ts')
  const files = {
    cards: readJson(FILES.cards), wiki: readJson(FILES.wiki), ai: readJson(FILES.ai), shop: readJson(FILES.shop),
    constants: readJson(FILES.constants), collectionIcons: readJson(FILES.collectionIcons), configText: readFileSync(FILES.config, 'utf8'),
    animations: readJson(FILES.animations),
    termIcons: readJson(FILES.termIcons),
  }
  const changed = {}
  for (const file of patches) {
    const result = applyPatch(files, parsePatch(readFileSync(file, 'utf8')))
    console.log(`\n${basename(file)}`)
    for (const line of result.report) console.log('  ✓ ' + line)
    for (const line of result.warnings) console.log('  ! ' + line)
    for (const [k, v] of Object.entries(result.changed)) if (v) changed[k] = true
  }
  if (dry) { console.log('\n--dry: nada gravado.'); process.exit(0) }

  if (changed.cards) writeJson(FILES.cards, files.cards, indentOf(FILES.cards))
  if (changed.wiki) writeJson(FILES.wiki, files.wiki, indentOf(FILES.wiki))
  if (changed.ai) writeJson(FILES.ai, files.ai, indentOf(FILES.ai))
  if (changed.shop) writeJson(FILES.shop, files.shop, indentOf(FILES.shop))
  if (changed.collectionIcons) writeJson(FILES.collectionIcons, files.collectionIcons, 2)
  if (changed.config) writeFileSync(FILES.config, files.configText)
  if (changed.animations) writeJson(FILES.animations, files.animations, indentOf(FILES.animations))
  if (changed.termIcons) writeJson(FILES.termIcons, files.termIcons, 2)
  if (changed.constants) {
    writeJson(FILES.constants, files.constants, indentOf(FILES.constants))
    // os rótulos das coleções vão para o enums.ts gerado
    execFileSync(process.execPath, [join(ROOT, 'scripts/card-brawl-enums.mjs')], { cwd: ROOT, stdio: 'inherit' })
  }
  console.log('\nGravado:', Object.keys(changed).join(', ') || 'nada')

  mkdirSync(DONE, { recursive: true })
  for (const file of patches) if (!file.startsWith(DONE)) renameSync(file, join(DONE, basename(file)))
  console.log(`Patches movidos para ${DONE.replace(ROOT, '.')}`)
} finally {
  await vite.close()
}
