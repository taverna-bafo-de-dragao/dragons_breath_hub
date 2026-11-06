// Prepara as imagens do universo Desolação em public/img/desolacao:
//  - arquetipos/<especialidade>.jpg  retratos redimensionados (nome = slug da Especialidade)
//  - cenarios/<nome>.jpg             cenários em preto e branco, para fundos
//  - logo-desolacao.jpg, emblema.png, favicon.png
// uso: node scripts/desolacao-img.mjs
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { Jimp } from 'jimp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.resolve(root, '../Desolação/Imagens')
const OUT = path.resolve(root, 'public/img/desolacao')
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// nome do arquivo → slug da Especialidade quando diferem
const ALIAS = { psicologa: 'psicologo', religioso: 'pastor', 'policia-federal': 'policial-federal' }

async function main() {
  for (const d of ['arquetipos', 'cenarios']) fs.mkdirSync(path.join(OUT, d), { recursive: true })

  for (const f of fs.readdirSync(path.join(SRC, 'Arquétipos'))) {
    const img = await Jimp.read(path.join(SRC, 'Arquétipos', f))
    img.resize({ w: 640 })
    const name = ALIAS[slug(f)] || slug(f)
    await img.write(path.join(OUT, 'arquetipos', name + '.jpg'), { quality: 80 })
  }

  for (const f of fs.readdirSync(path.join(SRC, 'Cenários'))) {
    const img = await Jimp.read(path.join(SRC, 'Cenários', f))
    img.resize({ w: 1600 }).greyscale().contrast(0.12)
    await img.write(path.join(OUT, 'cenarios', slug(f) + '.jpg'), { quality: 72 })
  }

  const logo = await Jimp.read(path.join(SRC, 'Logo', 'Desolação.png'))
  await logo.clone().resize({ w: 1100 }).write(path.join(OUT, 'logo-desolacao.jpg'), { quality: 85 })
  const d = await Jimp.read(path.join(SRC, 'Logo', 'D.png'))
  // recorte do emblema (D com o anel) no centro da arte
  const emb = d.clone().crop({ x: 160, y: 120, w: 940, h: 940 })
  await emb.clone().resize({ w: 320 }).write(path.join(OUT, 'emblema.png'))
  await emb.clone().resize({ w: 64 }).write(path.join(OUT, 'favicon.png'))
  await d.clone().resize({ w: 900 }).write(path.join(OUT, 'capa.jpg'), { quality: 82 })
  console.log('ok')
}
main()
