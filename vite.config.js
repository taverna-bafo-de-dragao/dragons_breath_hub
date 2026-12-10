import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { applyPatches } from './scripts/card-brawl-patch-core.mjs'
import JavaScriptObfuscator from 'javascript-obfuscator'

/**
 * A lore (campanhas publicadas, mundos, material dos sistemas) mora no projeto dragons_breath_lore,
 * ao lado deste: C:\Projetos\dragons_breath_lore. Outro lugar: variável de ambiente LORE_DIR.
 * O Hub lê lore/campaigns/ no build e é o único projeto que grava lá (botão Publicar).
 */
const HERE = dirname(fileURLToPath(import.meta.url))
const LORE_DIR = resolve(HERE, process.env.LORE_DIR || '../dragons_breath_lore')
const CAMPAIGNS_DIR = join(LORE_DIR, 'campaigns')
if (!existsSync(CAMPAIGNS_DIR)) {
  console.warn(`\n[lore] Pasta da lore não encontrada: ${CAMPAIGNS_DIR}\n       Clone dragons_breath_lore ao lado deste projeto ou defina LORE_DIR.\n`)
}
const CAMPAIGN_ID = /^[a-z0-9-]+$/
const listCampaigns = () => {
  try { return readdirSync(CAMPAIGNS_DIR).filter(f => /\.json$/i.test(f)).map(f => f.replace(/\.json$/i, '')).sort() } catch { return [] }
}

/**
 * Build publicado: os arquivos .ts do Card Brawl (motor, IA, partida) saem ofuscados — nomes trocados,
 * textos numa tabela, sem comentários — antes de o build juntar e minificar tudo. Vue, Pixi e as
 * outras bibliotecas ficam como estão (já são públicas, e ofuscá-las as quebra).
 *
 * Por que arquivo a arquivo, e não o chunk final: o minificador reaproveita nomes de uma letra entre
 * escopos, e o ofuscador confunde a referência de uma classe a si mesma (Board.index virava outra
 * coisa e a partida quebrava). No código antes de minificar isso não acontece.
 * Os textos ficam sem codificação base64: os mesmos arquivos vão para o Worker da IA, que não tem
 * `window`. Caminhos de import ficam de fora da tabela, para o build continuar achando os arquivos.
 */
const OBFUSCATION = {
  compact: true,
  identifierNamesGenerator: 'hexadecimal',
  renameGlobals: false,
  stringArray: true,
  stringArrayEncoding: [],
  stringArrayThreshold: 0.75,
  stringArrayRotate: false,
  stringArrayShuffle: false,
  splitStrings: false,
  controlFlowFlattening: false,
  deadCodeInjection: false,
  selfDefending: false,
  debugProtection: false,
  numbersToExpressions: false,
  transformObjectKeys: false,
  unicodeEscapeSequence: false,
  simplify: false,
  sourceMap: false,
  target: 'browser-no-eval',
  // caminhos de import (relativos ou de pacote) e a URL do Worker continuam texto puro
  reservedStrings: ['^\\.{1,2}/', '\\.(ts|js|vue|json|webp|png|mp3)$', '^@?[a-z][\\w.-]*/'],
}
const GAME_SOURCE = /\/src\/games\/card-brawl\/(?!.*__tests__).*\.ts$/
function obfuscateGame() {
  return {
    name: 'card-brawl-obfuscate',
    apply: 'build',
    enforce: 'post',
    transform(code, id) {
      if (process.env.CB_NO_OBFUSCATE) return null
      const file = id.replace(/\\/g, '/').split('?')[0]
      if (id.includes('?') || !GAME_SOURCE.test(file)) return null
      return { code: JavaScriptObfuscator.obfuscate(code, OBFUSCATION).getObfuscatedCode(), map: null }
    },
  }
}

/**
 * Botão "Aplicar patch" do Mestre (Card Brawl Tactics): só no servidor de desenvolvimento.
 * POST /__card-brawl/patch { name, markdown } → grava o .md em patches/card-brawl/applied/ e aplica
 * aos dados (o mesmo que npm run patch). A resposta sai antes de gravar os arquivos de dados, para a
 * página receber o relatório antes de o Vite recarregá-la. O site publicado não tem esta rota.
 */
function cardBrawlPatch() {
  return {
    name: 'card-brawl-patch',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__card-brawl/patch', (req, res) => {
        if (req.method !== 'POST') { res.statusCode = 405; res.end(); return }
        let body = ''
        req.on('data', chunk => { body += chunk })
        req.on('end', async () => {
          const send = (status, data) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
          try {
            const { name, markdown } = JSON.parse(body || '{}')
            if (typeof markdown !== 'string' || !markdown.trim()) { send(400, { ok: false, error: 'Patch vazio.' }); return }
            const root = server.config.root
            const file = basename(String(name || `patch-card-brawl-${Date.now()}.md`)).replace(/[^\w.-]/g, '_')
            const load = p => server.ssrLoadModule(p)
            const patches = [{ name: file, text: markdown }]
            // primeiro sem gravar: se der erro, nada muda e a página recebe o motivo
            const preview = await applyPatches({ root, load, patches, dry: true })
            const done = join(root, 'patches/card-brawl/applied')
            mkdirSync(done, { recursive: true })
            writeFileSync(join(done, file), markdown)
            send(200, { ok: true, file: `patches/card-brawl/applied/${file}`, ...preview })
            setTimeout(() => { applyPatches({ root, load, patches }).catch(e => server.config.logger.error(`[card-brawl-patch] ${e?.stack ?? e}`)) }, 50)
          } catch (e) {
            send(500, { ok: false, error: String(e?.message ?? e) })
          }
        })
      })
    },
  }
}

/**
 * Os sons do Card Brawl (public/games/card-brawl-web/sfx, com subpastas): a lista dos arquivos, para o
 * Mestre escolher o som de cada animação e evento. `import SFX from 'virtual:card-brawl-sfx'` →
 * ['sfx/system/hit.wav', 'sfx/punch90_ogg/ambience/…ogg', …]. No servidor de desenvolvimento, arquivo
 * novo (ou apagado) na pasta atualiza a lista na hora; no build, vale o que está na pasta.
 */
function cardBrawlSfx() {
  const ID = 'virtual:card-brawl-sfx'
  const DIR = join(process.cwd(), 'public/games/card-brawl-web/sfx')
  const list = () => {
    try {
      return readdirSync(DIR, { recursive: true })
        .map(f => String(f).replace(/\\/g, '/'))
        .filter(f => /\.(wav|mp3|ogg)$/i.test(f))
        .sort((x, y) => x.localeCompare(y))
        .map(f => 'sfx/' + f)
    } catch { return [] }
  }
  return {
    name: 'card-brawl-sfx',
    resolveId(id) { return id === ID ? '\0' + ID : null },
    load(id) {
      if (id !== '\0' + ID) return null
      return `export default ${JSON.stringify(list())}`
    },
    configureServer(server) {
      server.watcher.add(DIR)
      // copiando uma biblioteca, chegam muitos arquivos: a lista atualiza 1,5 s depois do último
      let timer = null
      const refresh = file => {
        if (!String(file).replace(/\\/g, '/').includes('/card-brawl-web/sfx/')) return
        clearTimeout(timer)
        timer = setTimeout(() => {
          const mod = server.moduleGraph.getModuleById('\0' + ID)
          if (mod) { server.moduleGraph.invalidateModule(mod); server.ws.send({ type: 'full-reload' }) }
        }, 1500)
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

/**
 * Edições do Mestre nos Sistemas (gerenciador de Campanhas, #/campanhas/mestre/@<sistema>): só no
 * servidor de desenvolvimento. POST /__campanhas/sistema { id, text } grava
 * src/stories/systems/editions/<id>.json (por cima do gerado <id>.json). A gravação não recarrega a
 * página: o gerenciador já está com a versão nova.
 */
function campanhasSistemas() {
  const EDITS = '/src/stories/systems/editions/'
  return {
    name: 'campanhas-sistemas',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/__campanhas/sistema', (req, res) => {
        const send = (status, data) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
        if (req.method !== 'POST') { send(405, { ok: false, error: 'Use POST' }); return }
        let body = ''
        req.on('data', chunk => { body += chunk })
        req.on('end', () => {
          try {
            const { id, text } = JSON.parse(body || '{}')
            const root = server.config.root
            if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id) || !existsSync(join(root, 'src/stories/systems', `${id}.json`))) { send(400, { ok: false, error: `Sistema desconhecido: ${id}` }); return }
            const data = JSON.parse(text)
            if (data?.format !== 'campanhas' || !data.campaign) { send(400, { ok: false, error: 'Não é um arquivo de campanha' }); return }
            const dir = join(root, 'src/stories/systems/editions')
            mkdirSync(dir, { recursive: true })
            writeFileSync(join(dir, `${id}.json`), text.endsWith('\n') ? text : text + '\n')
            send(200, { ok: true, file: `src/stories/systems/editions/${id}.json` })
          } catch (e) {
            send(500, { ok: false, error: String(e?.message ?? e) })
          }
        })
      })
      // Publicar (gerenciador): grava a campanha na lore, em campaigns/<id>.json; o arquivo anterior
      // vai para campaigns/_history/<id>/<data>.json (não entra no site)
      server.middlewares.use('/__campanhas/publicar', (req, res) => {
        const send = (status, data) => { res.statusCode = status; res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)) }
        if (req.method !== 'POST') { send(405, { ok: false, error: 'Use POST' }); return }
        let body = ''
        req.on('data', chunk => { body += chunk })
        req.on('end', () => {
          try {
            const { id, text } = JSON.parse(body || '{}')
            if (typeof id !== 'string' || !/^[a-z0-9-]+$/.test(id)) { send(400, { ok: false, error: `Id inválido: ${id}` }); return }
            const data = JSON.parse(text)
            if (data?.format !== 'campanhas' || data.campaign?.id !== id) { send(400, { ok: false, error: 'Não é o arquivo desta campanha' }); return }
            const file = join(CAMPAIGNS_DIR, `${id}.json`)
            mkdirSync(CAMPAIGNS_DIR, { recursive: true })
            let backup = ''
            if (existsSync(file)) {
              const bdir = join(CAMPAIGNS_DIR, '_history', id)
              mkdirSync(bdir, { recursive: true })
              const stamp = new Date().toISOString().replace(/[:.]/g, '-')
              copyFileSync(file, join(bdir, `${stamp}.json`))
              backup = `dragons_breath_lore/campaigns/_history/${id}/${stamp}.json`
            }
            writeFileSync(file, text.endsWith('\n') ? text : text + '\n')
            send(200, { ok: true, file: `dragons_breath_lore/campaigns/${id}.json`, backup })
          } catch (e) {
            send(500, { ok: false, error: String(e?.message ?? e) })
          }
        })
      })
    },
    // o arquivo gravado pelo gerenciador não recarrega a página (ela já tem a versão nova)
    handleHotUpdate({ file }) {
      if (String(file).replace(/\\/g, '/').includes(EDITS)) return []
    },
  }
}

/**
 * Campanhas publicadas (lore: campaigns/<id>.json): a lista dos ids, para o Hub ligar o cartão da
 * Campanha à Wiki. `import PUBLISHED from 'virtual:campanhas-publicadas'` → ['terra-devastada', …].
 * O site as lê em stories/<id>.json: no servidor de desenvolvimento, servidas direto da lore; no
 * build, copiadas para dist/stories/. Arquivo novo (ou apagado) na pasta recarrega a página.
 */
function campanhasPublicadas() {
  const ID = 'virtual:campanhas-publicadas'
  const DIR = CAMPAIGNS_DIR
  const DIR_KEY = DIR.replace(/\\/g, '/') + '/'
  return {
    name: 'campanhas-publicadas',
    resolveId(id) { return id === ID ? '\0' + ID : null },
    load(id) { return id === '\0' + ID ? `export default ${JSON.stringify(listCampaigns())}` : null },
    generateBundle() {
      for (const id of listCampaigns()) {
        this.emitFile({ type: 'asset', fileName: `stories/${id}.json`, source: readFileSync(join(DIR, `${id}.json`)) })
      }
    },
    configureServer(server) {
      server.middlewares.use('/stories', (req, res, next) => {
        const id = decodeURIComponent((req.url || '').split('?')[0].replace(/^\//, '')).replace(/\.json$/i, '')
        const file = join(DIR, `${id}.json`)
        if (req.method !== 'GET' || !CAMPAIGN_ID.test(id) || !existsSync(file)) { next(); return }
        res.setHeader('Content-Type', 'application/json; charset=utf-8')
        res.setHeader('Cache-Control', 'no-cache')
        res.end(readFileSync(file))
      })
      server.watcher.add(DIR)
      const refresh = file => {
        const f = String(file).replace(/\\/g, '/')
        if (!f.startsWith(DIR_KEY) || f.includes('/_history/')) return
        const mod = server.moduleGraph.getModuleById('\0' + ID)
        if (mod) { server.moduleGraph.invalidateModule(mod); server.ws.send({ type: 'full-reload' }) }
      }
      server.watcher.on('add', refresh)
      server.watcher.on('unlink', refresh)
    },
  }
}

export default defineConfig({
  plugins: [vue(), cardBrawlPatch(), obfuscateGame(), cardBrawlSfx(), campanhasPublicadas(), campanhasSistemas()],
  base: './',
  // @lore/... aponta para a pasta da lore (usado pelos testes)
  resolve: { alias: { '@lore': LORE_DIR } },
  server: { fs: { allow: [HERE, LORE_DIR] } },
  build: {
    chunkSizeWarningLimit: 1500,
    // sem mapas de código no site publicado (eles devolveriam o fonte original)
    sourcemap: false,
    rollupOptions: {
      output: {
        // bibliotecas em chunks próprios: assim os chunks do jogo só têm código do jogo (e são ofuscados)
        manualChunks(id) {
          const p = id.replace(/\\/g, '/')
          if (!p.includes('/node_modules/')) return undefined
          if (/\/node_modules\/(pixi\.js|@pixi|earcut|eventemitter3|parse-svg-path|ismobilejs|tiny-lru|gifuct-js)\//.test(p)) return 'pixi'
          if (p.includes('/node_modules/@mdi/')) return 'mdi'
          // efeitos pixelfx: baixados só quando o primeiro toca
          if (p.includes('/node_modules/pixelfx/')) return 'pixelfx'
          return 'vendor'
        },
      },
    },
  },
  worker: {
    format: 'es',
    plugins: () => [obfuscateGame()],
  },
  // Testes em TypeScript puro, sem DOM: motor do Card Brawl e modelo das Campanhas
  test: {
    include: ['src/games/card-brawl/engine/**/*.test.ts', 'src/stories/**/*.test.ts'],
    environment: 'node'
  }
})
