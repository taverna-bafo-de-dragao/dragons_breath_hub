// Prepara as imagens do sistema Hipotéticos em public/img/hypotheticals:
//  - militants/<background>.jpg    retratos dos Backgrounds (nome = slug do arquivo, sem os erros de digitação)
//  - candidates/<nome>.jpg          Hipotéticos de exemplo e a Suprema Corte
//  - capa.jpg, emblema.png (a urna amarrada da capa), favicon.png
// uso: node scripts/hipoteticos-img.mjs
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { Jimp } from 'jimp'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.resolve(root, '../dragons_breath_lore/systems/hypotheticals/art')
const OUT = path.resolve(root, 'public/img/hypotheticals')
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\.[a-z]+$/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// arquivos que não são Backgrounds
const CANDIDATOS = ['capitao-bonossauro', 'pai-dos-pobres', 'extremo-centro', 'felino-glorioso', 'suprema-corte']
// nome do arquivo → slug usado no conteúdo, quando diferem
const ALIAS = {
  'defensora-do-lugar-de-fala': 'defensor-do-lugar-de-fala', 'fiscal-de-pronome-neutro': 'fiscal-do-pronome-neutro',
  'escravo-da-6-por-1': 'escravo-da-6x1', 'palestinha-sem-fio': 'palestrinha-sem-fio',
  'influencer-da-cortina-de-fumaca': 'influenciador-sem-influencia', 'checador-de-fatos-tendecioso': 'checador-de-fatos-tendencioso',
  'vitima-da-sociedade': 'vitima-da-sociedade-com-tornozeleira', 'gamer-do-ancapstao': 'gamer-do-ancapistao',
  'salvador-do-dizimo-de-12x': 'salvador-do-dizimo-em-12x'
}

async function main() {
  for (const d of ['militants', 'candidates']) fs.mkdirSync(path.join(OUT, d), { recursive: true })

  for (const f of fs.readdirSync(SRC)) {
    const s = slug(f)
    if (s === 'capa') continue
    const img = await Jimp.read(path.join(SRC, f))
    img.resize({ w: 640 })
    const dir = CANDIDATOS.includes(s) ? 'candidates' : 'militants'
    await img.write(path.join(OUT, dir, (ALIAS[s] || s) + '.jpg'), { quality: 82 })
  }

  const capa = await Jimp.read(path.join(SRC, 'capa.jpeg'))
  await capa.clone().write(path.join(OUT, 'capa.jpg'), { quality: 84 })
  // a urna amarrada no centro da capa
  const emb = capa.clone().crop({ x: 505, y: 285, w: 395, h: 395 })
  await emb.clone().resize({ w: 320 }).write(path.join(OUT, 'emblema.png'))
  await emb.clone().resize({ w: 64 }).write(path.join(OUT, 'favicon.png'))
  console.log('ok')
}
main()
