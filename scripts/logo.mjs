// Gera os arquivos do logo a partir da arte original (extraída do Livro Básico).
import { Jimp } from 'jimp'
const src = process.argv[2]
const img = await Jimp.read(src)
const full = img.clone().resize({ w: 640 })
await full.write('public/img/vanguarda/logo-vanguard.png')
// emblema: o "V" com o círculo, sem a palavra
const emblem = img.clone().crop({ x: 210, y: 40, w: 834, h: 834 }).resize({ w: 160 })
await emblem.write('public/img/vanguarda/logo-emblema.png')
const fav = img.clone().crop({ x: 210, y: 40, w: 834, h: 834 }).resize({ w: 64, h: 64 })
await fav.write('public/img/vanguarda/favicon.png')
console.log('ok')
