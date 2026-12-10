// Listas de itens do Desolação: separa "a, b (x, y) e c", põe a Primeira Letra De Cada Palavra
// em maiúscula e escolhe o ícone de cada item pelo nome.

// "faca militar (**1d6**), 2 granadas e comunicador." → ['faca militar (**1d6**)', '2 granadas', 'comunicador']
export function splitItems(text) {
  const s = String(text || '').trim().replace(/\.$/, '')
  const parts = []
  let depth = 0, cur = ''
  const flush = () => { if (cur.trim()) parts.push(cur.trim()); cur = '' }
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    if (!depth && ch === ',') { flush(); continue }
    if (!depth && s.startsWith(' e ', i)) { flush(); i += 2; continue }
    cur += ch
  }
  flush()
  return parts
}

// Primeira Letra De Cada Palavra (preserva dados como 1d6 e siglas como RD, CA, L)
export const titleCase = s => String(s).replace(/(^|[\s(\-/])([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase())

const ICONS = [
  [/granada|bomba|explosiv|dinamite/i, 'bomb'],
  [/pente|carga|cartucho|muniç|cinta|flecha|aljava/i, 'ammunition'],
  [/pistola|revólver/i, 'pistol'],
  [/rifle|fuzil|carabina|escopeta|espingarda|metralhadora/i, 'crosshairs'],
  [/arco|besta/i, 'bow-arrow'],
  [/faca|facão|canivete|estilete|bisturi|cutelo|katana|soco inglês/i, 'knife'],
  [/machad/i, 'axe'],
  [/taco|cassetete|bastão/i, 'baseball-bat'],
  [/marreta|martelo|pé de cabra|pá\b|enxada|forcado/i, 'hammer'],
  [/serrote|chave|alicate|ferramenta|macaco|trena|multímetro|fita isolante|kit de ferramentas/i, 'tools'],
  [/comunicador|rádio/i, 'radio-handheld'],
  [/celular|notebook|pendrive|gravador|câmera/i, 'cellphone'],
  [/uniforme|roupa|traje|macacão|dólmã|moletom|collant|neoprene|terno|jaleco|avental/i, 'tshirt-crew'],
  [/colete|escudo|armadura/i, 'shield'],
  [/capacete/i, 'hard-hat'],
  [/máscara|óculos/i, 'safety-goggles'],
  [/luva|bandagens de mão/i, 'hand-back-right'],
  [/bota|tênis/i, 'shoe-print'],
  [/jaqueta|chapéu|bandana|peruca/i, 'hat-fedora'],
  [/kit médico|primeiros socorros|atadura|bandage|desfibrilador|estetoscópio|termômetro|bolsa de sangue|autópsia/i, 'medical-bag'],
  [/antibiótico|analgésico|antidepressivo|entorpecente|remédio|pílula/i, 'pill'],
  [/reagente|frasco|microscópio|químic/i, 'flask'],
  [/água|garrafa|filtro|galão/i, 'cup-water'],
  [/café|garrafa térmica|caneca/i, 'coffee'],
  [/provis|porç|comida|farinha|sal\b|tempero|fermento|sementes/i, 'food-drumstick'],
  [/panela|assadeira|fogareiro|rolo de massa|jogo com 4 facas/i, 'pot-steam'],
  [/cigarro/i, 'smoking'],
  [/livro|caderno|catálogo|código de leis|agenda|manual|prancheta|pasta|lousa|mapa|guia/i, 'book-open-variant'],
  [/caneta|giz|lápis|tinta|spray|material de arte|maquiagem/i, 'brush'],
  [/instrumento|violão|música/i, 'guitar-acoustic'],
  [/lanterna|vela|isqueiro|pederneira/i, 'flashlight'],
  [/corda|cabo|arame|fio|tecido|silver tape|kit de costura|tesoura|pregos|cola/i, 'hook'],
  [/moto|carro|cavalo/i, 'motorbike'],
  [/bússola|binóculo|lupa/i, 'compass'],
  [/algema|gazua|distintivo|spray de pimenta/i, 'police-badge'],
  [/mochila|saco|balde|caixa/i, 'bag-personal'],
  [/oxigênio/i, 'gas-cylinder'],
  [/vara de pesca|arpão|isca|armadilha/i, 'hook'],
  [/livro sagrado|símbolo de fé/i, 'book-cross'],
  [/dinheiro|marcas/i, 'square-circle-outline']
]
export function itemIcon(name) {
  for (const [re, ic] of ICONS) if (re.test(name)) return ic
  return 'package-variant'
}
