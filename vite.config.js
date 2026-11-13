import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { applyPatches } from './scripts/card-brawl-patch-core.mjs'
import JavaScriptObfuscator from 'javascript-obfuscator'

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
 * POST /__card-brawl/patch { name, markdown } → grava o .md em patches/card-brawl/aplicados/ e aplica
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
            const done = join(root, 'patches/card-brawl/aplicados')
            mkdirSync(done, { recursive: true })
            writeFileSync(join(done, file), markdown)
            send(200, { ok: true, file: `patches/card-brawl/aplicados/${file}`, ...preview })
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

export default defineConfig({
  plugins: [vue(), cardBrawlPatch(), obfuscateGame(), cardBrawlSfx()],
  base: './',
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
  // Testes do motor do Card Brawl (TypeScript puro, sem DOM)
  test: {
    include: ['src/games/card-brawl/engine/**/*.test.ts'],
    environment: 'node'
  }
})
