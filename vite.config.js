import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { mkdirSync, writeFileSync } from 'node:fs'
import { basename, join } from 'node:path'
import { applyPatches } from './scripts/card-brawl-patch-core.mjs'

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

export default defineConfig({
  plugins: [vue(), cardBrawlPatch()],
  base: './',
  build: {
    chunkSizeWarningLimit: 1500
  },
  // Testes do motor do Card Brawl (TypeScript puro, sem DOM)
  test: {
    include: ['src/games/card-brawl/engine/**/*.test.ts'],
    environment: 'node'
  }
})
