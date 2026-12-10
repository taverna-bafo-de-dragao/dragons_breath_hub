// Importa o livro do Hipotéticos ("../dragons_breath_lore/systems/hypotheticals/Hipotéticos — Livro de Regras.md") para
// src/systems/hypotheticals/content/*.js, no Markdown estendido do HUB:
//  - limpa os artefatos do editor (negrito picotado "****", células quebradas com "\", LaTeX);
//  - divide o livro em capítulos e páginas (cada "##" do livro vira uma página "#");
//  - troca as tabelas de Backgrounds por blocos :::backgrounds (cartões com retrato);
//  - custos "R$ 500 mil (5 unidades)" viram {$5} (o site mostra ícone do Orçamento + valor em verde);
//  - põe ícones nos elementos das tabelas do Cap. 8 (os mesmos do editor de Poderes, em lib/powers.js);
//  - insere os blocos interativos (:::mapa no Mapa do Bostil, :::calculadora no Custo dos Poderes).
// Rode de novo sempre que o livro mudar: node scripts/hipoteticos-content.mjs
import fs from 'fs'
import path from 'path'
import { fileURLToPath } from 'url'
import { FIELDS, NIVEIS, ALVOS, DURS, EFEITOS } from '../src/systems/hypotheticals/lib/powers.js'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const SRC = path.resolve(root, '../dragons_breath_lore/systems/hypotheticals/Hipotéticos — Livro de Regras.md')
const OUT = path.resolve(root, 'src/systems/hypotheticals/content')
const slug = s => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

// ---------- limpeza ----------
let md = fs.readFileSync(SRC, 'utf8').replace(/\r/g, '')
md = md
  .replace(/\\\n/g, ' ')              // célula de tabela continuada na linha de baixo
  .replace(/&#32;/g, '')
  .replace(/\*{4}/g, '')               // negrito picotado: **Ato de ****R****e** → **Ato de Re**
  .replace(/\*\*(Traço|Vício): /g, '**$1 · ')
  .replace(/ pata Neutro/g, ' para Neutro')
  .replace(/Carimbador do Documentos/g, 'Carimbador de Documentos')
  .replace(/[ \t]+$/gm, '')
// nomes em itálico com negrito dentro (*Protetor da** **A**m**a**...*)
md = md.replace(/^\| (\d+) \| \*(.+?)\* \|/gm, (_, n, name) => `| ${n} | *${name.replace(/\*/g, '')}* |`)
// tabelas cuja primeira coluna lista os seis atributos seguem sempre a mesma ordem
const ATTR_ORDER = ['Militância', 'Popularidade', 'Estratégia', 'Aliados', 'Manipulação', 'Comunicação']
const firstCell = l => l.replace(/^\|\s*/, '').split('|')[0].replace(/\*/g, '').trim()
md = md.replace(/((?:^\|[^\n]*\n){3,})/gm, block => {
  const lines = block.trimEnd().split('\n')
  const [head, sep, ...rows] = lines
  if (rows.length !== 6 || !/^\|[\s:-]+\|/.test(sep)) return block
  const names = rows.map(firstCell)
  if (!ATTR_ORDER.every(a => names.includes(a))) return block
  rows.sort((a, b) => ATTR_ORDER.indexOf(firstCell(a)) - ATTR_ORDER.indexOf(firstCell(b)))
  return [head, sep, ...rows].join('\n') + '\n'
})
// custos em Orçamento → marcador {$N}
md = md.replace(/R\$ [\d.,]+(?: mil| milhão| milhões)? \((\d+) unidades?\)/g, (_, n) => `{$${n}}`)
// fórmulas LaTeX → caixa de fórmula
md = md.replace(/```latex\n([\s\S]*?)\n```/g, (_, tex) => {
  const f = tex.replace(/\\text\{([^}]*)\}/g, '$1').replace(/\\times/g, '×').replace(/\s+/g, ' ').trim()
  return `:::formula\n${f}\n:::`
})

// ---------- seções do livro ----------
// "## Título" → { title, body }
const sections = []
for (const part of md.split(/^## /m).slice(1)) {
  const nl = part.indexOf('\n')
  sections.push({ title: part.slice(0, nl).trim(), body: part.slice(nl + 1).trim() })
}
const sec = t => {
  const s = sections.find(x => x.title === t)
  if (!s) throw new Error('Seção não encontrada: ' + t)
  return s
}
// um nível acima: ### → ##, #### → ###
const up = body => body.replace(/^(#{3,4}) /gm, h => h.slice(1))
const page = (title, body, attrs = '') => `# ${title} {#${slug(title)}${attrs ? ' ' + attrs : ''}}\n\n${up(body)}`

// tabela de Backgrounds → :::backgrounds
function backgrounds(body) {
  return body.replace(/^\| d12 \| Background[^\n]*\n\|[- |]+\|\n((?:\|[^\n]*\n?)+)/m, (_, rows) => {
    const cards = rows.trim().split('\n').map(r => {
      const [d, name, bonus, talent, roast] = r.replace(/^\|\s*|\s*\|$/g, '').split(/\s*\|\s*/)
      const n = name.replace(/\*/g, '').trim()
      return `### ${n} {img=militants/${slug(n)}.jpg d=${d}}\n\n${bonus}\n\n${talent}\n\n*${roast.replace(/\*/g, '').trim()}*`
    })
    return `:::backgrounds\n${cards.join('\n\n')}\n:::\n`
  })
}

// ---------- capítulos ----------
const militantes = sec('Militantes').body
const [miIntro, ...factions] = militantes.split(/^### /m)
const FACTION = [
  { re: /Extrema-Esquerda/, id: 'hashtag', cor: 'vermelho' },
  { re: /Neutro/, id: 'lamuria', cor: 'amarelo' },
  { re: /Extrema-Direita/, id: 'zap', cor: 'azul' }
]
const factionPages = factions.map(f => {
  const nl = f.indexOf('\n')
  const head = f.slice(0, nl).replace(/^\S+\s/, '').trim() // tira o emoji
  const fc = FACTION.find(x => x.re.test(head))
  return `# ${head} {#${fc.id} cor=${fc.cor}}\n\n${backgrounds(f.slice(nl + 1).trim())}`
})

// ícones nas tabelas do Cap. 8: Ficha de um Poder, Níveis, Alvo, Duração, Efeitos e Efeitos Inconstitucionais.
// Os nomes que já são termos do glossário (Território, Abalo, Urna…) já ganham ícone no site: ficam de fora.
const ic = (icon, color) => `{i:${icon}${color || ''}} `
const BOLD_ICON = {
  ...Object.fromEntries(Object.entries(FIELDS).map(([k, v]) => [k, ic(v)])),
  ...Object.fromEntries(ALVOS.filter(a => a.id !== 'territorio').map(a => [a.nome, ic(a.icon, a.color)])),
  'Aliado ou Rival': ic('account-multiple', '#e8a920'),
  ...Object.fromEntries(DURS.map(d => [d.nome, ic(d.icon, d.color)])),
  ...Object.fromEntries(EFEITOS.filter(e => !e.term).map(e => [e.nome, ic(e.icon, e.color)]))
}
function powerIcons(body) {
  return body
    .replace(/^\| \*\*([^*]+?)\*\* \|/gm, (m, name) => /Inconstituciona(l|is)$/.test(name)
      ? `| ${ic('alert-decagram', '#e0463a')}**${name}** |`
      : BOLD_ICON[name] ? `| ${BOLD_ICON[name]}**${name}** |` : m)
    .replace(new RegExp(`^\\| (${NIVEIS.map(n => n.nome).join('|')}) \\|`, 'gm'), (m, name) => {
      const n = NIVEIS.find(x => x.nome === name)
      return `| ${ic(n.icon, n.color)}${name} |`
    })
}

// A tabela de fronteiras (Região | Território | Adjacentes) sai da página: o mapa já mostra os vizinhos.
// As linhas vão para content/bostil-mapa.js, que alimenta o Mapa do Bostil e o Mapa de Apuração.
let MAP_ROWS = null
function mapTableOut(body) {
  const m = body.match(/^\| Região \| Território \| Adjacentes \|\n\|[^\n]*\n((?:\|[^\n]*\n?)+)/m)
  if (!m) throw new Error('Tabela de fronteiras do Mapa do Bostil não encontrada')
  MAP_ROWS = m[1].trim().split('\n').map(r => r.replace(/^\|\s*|\s*\|$/g, '').split(/\s*\|\s*/))
  return body.replace(m[0], '').replace('cada Viagem leva a um vizinho da lista', 'cada Viagem leva a um vizinho no mapa')
}

const insertAfter =(body, heading, block) => body.replace(new RegExp(`(^#{2,4} ${heading}\\n\\n[^\\n]+\\n)`, 'm'), `$1\n${block}\n`)

const CHAPTERS = [
  {
    file: 'cap1-regras', id: 'regras', num: 1, title: 'Regras Básicas', short: 'Regras',
    subtitle: 'O que é um Hipotético, como se rola o d20 e como a Suprema Corte distribui Processos.',
    md: [page('Visão geral', sec('Visão geral').body, 'img=capa.jpg'), page('Rolagem de dados', sec('Rolagem de dados').body), page('Processos', sec('Processos').body, 'img=candidates/suprema-corte.jpg')]
  },
  {
    file: 'cap2-hipotetico', id: 'hipotetico', num: 2, title: 'O Hipotético', short: 'Hipotético',
    subtitle: 'Seis atributos, três Defesas e os recursos que sustentam uma candidatura: Integridade, Orçamento e Cara de Pau.',
    md: [page('Atributos', sec('Atributos').body), page('Defesas', sec('Defesas').body), page('Recursos', sec('Recursos').body)]
  },
  {
    file: 'cap3-militantes', id: 'militantes', num: 3, title: 'Militantes', short: 'Militantes',
    subtitle: 'Três Facções, 36 Backgrounds e o grupo de WhatsApp por trás de cada candidato.',
    md: [`# Facções e Backgrounds {#faccoes}\n\n${up(miIntro.trim())}\n\n:::faccoes\n:::`, ...factionPages]
  },
  {
    file: 'cap4-campanha', id: 'campanha', num: 4, title: 'Semana de Campanha', short: 'Campanha',
    subtitle: 'A rodada do jogo: iniciativa, Influência, ações, Recuperação, Arrecadação e o que o dinheiro compra.',
    md: [up(sec('Semana de Campanha').body)]
  },
  {
    file: 'cap5-ataques', id: 'ataques', num: 5, title: 'Ataques e Colapso', short: 'Ataques',
    subtitle: 'Os doze Ataques, Abalo e Perseguição, e o que acontece quando um atributo chega a zero.',
    md: [page('Ataques, Dano e Abalo', sec('Ataques, Dano e Abalo').body), page('Colapso e freios', sec('Colapso, freios e recuperação').body)]
  },
  {
    file: 'cap6-bostil', id: 'bostil', num: 6, title: 'O Bostil', short: 'Bostil',
    subtitle: 'Regiões, Territórios, 45 Urnas, o mapa de adjacências e a disputa pela Internet.',
    md: [mapTableOut(insertAfter(up(sec('Regiões, Territórios e Urnas').body), 'Mapa do Bostil', ':::mapa\n:::'))]
  },
  {
    file: 'cap7-modos', id: 'modos', num: 7, title: 'Modos de Jogo', short: 'Modos de Jogo',
    subtitle: 'Eleição em dois turnos, Mandato com Impeachment e Embate sem mediador.',
    md: [page('Eleição', sec('Modo de Jogo: Eleição').body), page('Mandato', sec('Modo de Jogo: Mandato').body), page('Embate', sec('Modo de Jogo: Embate').body)]
  },
  {
    file: 'cap8-poderes', id: 'poderes', num: 8, title: 'Poderes', short: 'Poderes',
    subtitle: 'Seis Alterações da Realidade sob medida, com nível, custo, alvo, alcance, duração e Efeitos.',
    md: [powerIcons(up(sec('Poderes').body)).replace(/^## Alvo e Alcance$/m, ':::calculadora\n:::\n\n## Alvo e Alcance')]
  }
]

fs.mkdirSync(OUT, { recursive: true })
for (const c of CHAPTERS) {
  const body = c.md.join('\n\n').replace(/`/g, '\\`').replace(/\$\{/g, '\\${')
  const js = `// GERADO por scripts/hipoteticos-content.mjs a partir de "Hipotéticos — Livro de Regras.md". Não edite à mão.
export default {
  id: '${c.id}',
  num: ${c.num},
  title: '${c.title}',
  short: '${c.short}',
  subtitle: '${c.subtitle}',
  md: String.raw\`
${body}
\`
}
`
  fs.writeFileSync(path.join(OUT, c.file + '.js'), js)
}
fs.writeFileSync(path.join(OUT, 'bostil-mapa.js'), `// GERADO por scripts/hipoteticos-content.mjs a partir da tabela "Mapa do Bostil" do livro. Não edite à mão.
// [região, território ("SP São Paulo"), adjacentes ("RJ, MG" ou "Nenhum")]
export default ${JSON.stringify(MAP_ROWS, null, 0).replace(/\],\[/g, '],\n  [').replace(/^\[\[/, '[\n  [').replace(/\]\]$/, ']\n]')}
`)
console.log(`${CHAPTERS.length} capítulos em ${path.relative(root, OUT)}; ${MAP_ROWS.length} Territórios no mapa`)
