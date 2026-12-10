// Prepara as imagens do sistema Desolação em public/img/desolation:
//  - archetypes/<especialidade>.jpg  retratos redimensionados (nome = slug da Especialidade)
//  - scenarios/<nome>.jpg            cenários em preto e branco, para fundos
//  - logo-desolacao.jpg, emblema.png, favicon.png
// uso: node scripts/desolacao-img.mjs
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { Jimp } from 'jimp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.resolve(root, '../dragons_breath_lore/systems/desolation/images')
const OUT = path.resolve(root, 'public/img/desolation')
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// nome do arquivo → slug da Especialidade quando diferem
const ALIAS = { psicologa: 'psicologo', religioso: 'pastor', 'policia-federal': 'policial-federal' }

async function main() {
  for (const d of ['archetypes', 'scenarios']) fs.mkdirSync(path.join(OUT, d), { recursive: true })

  for (const f of fs.readdirSync(path.join(SRC, 'archetypes'))) {
    const img = await Jimp.read(path.join(SRC, 'archetypes', f))
    img.resize({ w: 640 })
    const name = ALIAS[slug(f)] || slug(f)
    await img.write(path.join(OUT, 'archetypes', name + '.jpg'), { quality: 80 })
  }

  for (const f of fs.readdirSync(path.join(SRC, 'scenarios'))) {
    const img = await Jimp.read(path.join(SRC, 'scenarios', f))
    img.resize({ w: 1600 }).greyscale().contrast(0.12)
    await img.write(path.join(OUT, 'scenarios', slug(f) + '.jpg'), { quality: 72 })
  }

  const logo = await Jimp.read(path.join(SRC, 'logo', 'Desolação.png'))
  await logo.clone().resize({ w: 1100 }).write(path.join(OUT, 'logo-desolacao.jpg'), { quality: 85 })
  const d = await Jimp.read(path.join(SRC, 'logo', 'D.png'))
  // recorte do emblema (D com o anel) no centro da arte
  const emb = d.clone().crop({ x: 160, y: 120, w: 940, h: 940 })
  await emb.clone().resize({ w: 320 }).write(path.join(OUT, 'emblema.png'))
  await emb.clone().resize({ w: 64 }).write(path.join(OUT, 'favicon.png'))
  await d.clone().resize({ w: 900 }).write(path.join(OUT, 'capa.jpg'), { quality: 82 })
  console.log('ok')
}
main()
