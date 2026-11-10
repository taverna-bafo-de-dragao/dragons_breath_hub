// Copia o áudio do jogo Godot para public/games/card-brawl-web/, só o que a versão Web toca.
//   node scripts/card-brawl-audio.mjs "<pasta do projeto Godot>"
// Efeitos (WAV 44,1 kHz estéreo) viram WAV mono 22,05 kHz, 4x menores e sem dependências.
// Músicas, temas e vozes já são MP3 e vão como estão.
// As folhas de efeito (WebP) saem de tools/export_web_effects.gd, no projeto Godot.
import fs from 'node:fs'
import path from 'node:path'

const src = process.argv[2]
if (!src) { console.error('uso: node scripts/card-brawl-audio.mjs <projeto Godot>'); process.exit(1) }
const out = path.resolve('public/games/card-brawl-web')

const SFX = ['attack', 'card_draw', 'cursor', 'equip', 'hit', 'select', 'summon']
const MP3 = {
  'sfx/splash_art.mp3': 'sounds/splash_art.mp3',
  'music/menu.mp3': 'music/brawl_time.mp3',
  'music/match.mp3': 'music/Main.mp3',
}

/** Lê um WAV PCM 16 bits (pulando blocos como JUNK) e devolve canais, taxa e amostras. */
function readWav(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WAVE') throw new Error('não é WAV')
  let pos = 12, fmt = null, data = null
  while (pos + 8 <= buf.length) {
    const id = buf.toString('ascii', pos, pos + 4), size = buf.readUInt32LE(pos + 4)
    if (id === 'fmt ') fmt = { channels: buf.readUInt16LE(pos + 10), rate: buf.readUInt32LE(pos + 12), bits: buf.readUInt16LE(pos + 22) }
    if (id === 'data') data = buf.subarray(pos + 8, pos + 8 + size)
    pos += 8 + size + (size & 1)
  }
  if (!fmt || !data || fmt.bits !== 16) throw new Error('WAV sem fmt/data ou não 16 bits')
  return { ...fmt, samples: new Int16Array(data.buffer.slice(data.byteOffset, data.byteOffset + data.length - (data.length % 2))) }
}

function writeWav(samples, rate) {
  const header = Buffer.alloc(44)
  header.write('RIFF', 0); header.writeUInt32LE(36 + samples.length * 2, 4); header.write('WAVE', 8)
  header.write('fmt ', 12); header.writeUInt32LE(16, 16); header.writeUInt16LE(1, 20); header.writeUInt16LE(1, 22)
  header.writeUInt32LE(rate, 24); header.writeUInt32LE(rate * 2, 28); header.writeUInt16LE(2, 32); header.writeUInt16LE(16, 34)
  header.write('data', 36); header.writeUInt32LE(samples.length * 2, 40)
  return Buffer.concat([header, Buffer.from(samples.buffer)])
}

/** Mistura os canais e corta a taxa pela metade (média de pares: um filtro passa-baixa simples). */
function shrink({ channels, rate, samples }) {
  const frames = Math.floor(samples.length / channels)
  const mono = new Float32Array(frames)
  for (let i = 0; i < frames; i++) { let s = 0; for (let c = 0; c < channels; c++) s += samples[i * channels + c]; mono[i] = s / channels }
  const step = rate >= 44100 ? 2 : 1
  const outLen = Math.floor(frames / step)
  const res = new Int16Array(outLen)
  for (let i = 0; i < outLen; i++) {
    let s = 0
    for (let k = 0; k < step; k++) s += mono[i * step + k]
    res[i] = Math.max(-32768, Math.min(32767, Math.round(s / step)))
  }
  return { samples: res, rate: rate / step }
}

const copy = (from, to) => {
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.copyFileSync(from, to)
  console.log(`${path.relative(out, to)}  ${(fs.statSync(to).size / 1024).toFixed(0)} KB`)
}

for (const name of SFX) {
  const wav = readWav(fs.readFileSync(path.join(src, 'sounds', name + '.wav')))
  const small = shrink(wav)
  const to = path.join(out, 'sfx', name + '.wav')
  fs.mkdirSync(path.dirname(to), { recursive: true })
  fs.writeFileSync(to, writeWav(small.samples, small.rate))
  console.log(`sfx/${name}.wav  ${(fs.statSync(to).size / 1024).toFixed(0)} KB (${wav.channels} ch ${wav.rate} Hz → 1 ch ${small.rate} Hz)`)
}
for (const [to, from] of Object.entries(MP3)) copy(path.join(src, from), path.join(out, to))

// Temas e vozes das cartas (campos theme/voice), pelo nome do arquivo.
const cards = JSON.parse(fs.readFileSync('src/games/card-brawl/data/cards.json', 'utf8'))
const used = new Set()
for (const c of Object.values(cards)) for (const k of ['theme', 'voice']) if (c[k]) used.add(c[k])
for (const res of used) {
  const rel = res.replace('res://', '')
  const dir = rel.startsWith('music/') ? 'themes' : 'voices'
  copy(path.join(src, rel), path.join(out, dir, path.basename(rel)))
}
