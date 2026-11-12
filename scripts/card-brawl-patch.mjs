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
// O botão "Aplicar patch" do Mestre faz o mesmo pelo servidor de desenvolvimento (npm run dev).
// A lógica fica em src/games/card-brawl/patch/applyPatch.ts (com testes); o núcleo que lê e grava os
// arquivos é scripts/card-brawl-patch-core.mjs.
import { createServer } from 'vite'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync } from 'node:fs'
import { basename, join } from 'node:path'
import { applyPatches } from './card-brawl-patch-core.mjs'

const ROOT = process.cwd()
const INBOX = [join(ROOT, 'public/games/card-brawl-web/patch'), join(ROOT, 'patches/card-brawl')]
const DONE = join(ROOT, 'patches/card-brawl/aplicados')

const args = process.argv.slice(2)
const dry = args.includes('--dry')
const explicit = args.filter(a => !a.startsWith('--'))
const paths = explicit.length
  ? explicit
  : INBOX.filter(existsSync).flatMap(dir => readdirSync(dir).filter(f => f.endsWith('.md')).map(f => join(dir, f))).sort((a, b) => basename(a).localeCompare(basename(b)))
if (!paths.length) { console.log('Nenhum patch para aplicar.'); process.exit(0) }

const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } })
try {
  const { results, changed } = await applyPatches({
    root: ROOT, load: p => vite.ssrLoadModule(p), dry,
    patches: paths.map(p => ({ name: basename(p), text: readFileSync(p, 'utf8') })),
  })
  for (const r of results) {
    console.log(`\n${r.name}`)
    for (const line of r.report) console.log('  ✓ ' + line)
    for (const line of r.warnings) console.log('  ! ' + line)
  }
  if (dry) { console.log('\n--dry: nada gravado.'); process.exit(0) }
  console.log('\nGravado:', changed.join(', ') || 'nada')
  mkdirSync(DONE, { recursive: true })
  for (const file of paths) if (!file.startsWith(DONE)) renameSync(file, join(DONE, basename(file)))
  console.log(`Patches movidos para ${DONE.replace(ROOT, '.')}`)
} finally {
  await vite.close()
}
