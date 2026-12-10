// Publicação do Hub: gera o build e o grava como um commit novo na branch gh-pages, que o GitHub Pages
// serve em https://taverna-bafo-de-dragao.github.io/dragons_breath_hub/.
//
// O build é feito nesta máquina porque precisa da lore (dragons_breath_lore, repositório privado).
// O commit é montado direto da pasta dist/, sem trocar de branch nem mexer nos arquivos de trabalho.
//
//   npm run publish:pages          build + commit na gh-pages (não faz push)
//   git push origin gh-pages       publica de fato
import { execFileSync } from 'node:child_process'
import { existsSync, rmSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'

const ROOT = resolve(import.meta.dirname, '..')
const DIST = join(ROOT, 'dist')
const BRANCH = 'gh-pages'
const git = (args, env = {}) => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8', env: { ...process.env, ...env } }).trim()

if (git(['status', '--porcelain'])) {
  console.error('Há mudanças sem commit. Commite antes de publicar, para o build apontar para um commit.')
  process.exit(1)
}
const sha = git(['rev-parse', '--short', 'HEAD'])

execFileSync('npm', ['run', 'build'], { cwd: ROOT, stdio: 'inherit', shell: process.platform === 'win32' })
writeFileSync(join(DIST, '.nojekyll'), '')

// índice temporário: o commit da gh-pages leva só o conteúdo de dist/
const index = join(ROOT, '.git', 'publish-pages.index')
if (existsSync(index)) rmSync(index)
const env = { GIT_INDEX_FILE: index }
git(['--work-tree', DIST, 'add', '-A', '.'], env)
const tree = git(['write-tree'], env)
rmSync(index)

let parent = ''
try { parent = git(['rev-parse', '--verify', '-q', `refs/heads/${BRANCH}`]) } catch { /* primeira publicação */ }
if (parent && git(['rev-parse', `${parent}^{tree}`]) === tree) { console.log('Nada mudou no build.'); process.exit(0) }
const commit = git(['commit-tree', tree, ...(parent ? ['-p', parent] : []), '-m', `Hub publicado (código ${sha})`])
git(['update-ref', `refs/heads/${BRANCH}`, commit])
rmSync(DIST, { recursive: true, force: true })

console.log(`\nBuild do código ${sha} commitado em ${BRANCH} (${commit.slice(0, 7)}).\nPara publicar: git push origin ${BRANCH}`)
