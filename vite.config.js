import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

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
  plugins: [vue(), campanhasPublicadas(), campanhasSistemas()],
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
        // bibliotecas em chunks próprios (ícones MDI à parte)
        manualChunks(id) {
          const p = id.replace(/\\/g, '/')
          if (!p.includes('/node_modules/')) return undefined
          if (p.includes('/node_modules/@mdi/')) return 'mdi'
          return 'vendor'
        },
      },
    },
  },
  // Testes em TypeScript puro, sem DOM: modelo das Campanhas
  test: {
    include: ['src/stories/**/*.test.ts'],
    environment: 'node'
  }
})
