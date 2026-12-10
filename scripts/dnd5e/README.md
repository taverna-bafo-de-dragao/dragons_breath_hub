# Sistema D&D 5E (modelo das campanhas)

`node scripts/dnd5e-gen.mjs` gera `src/stories/systems/dnd5e.json`: as páginas de Raças, Classes,
Antecedentes, Talentos e Magias que toda campanha ligada ao D&D 5E herda.

- `srd/`: o SRD 5.1 em JSON, do projeto 5e-bits/5e-database (código MIT; o texto é do System Reference
  Document 5.1 da Wizards of the Coast, sob a licença CC BY 4.0). `en-*` em inglês, `pt-*` a tradução
  pt-BR do próprio projeto (raças, antecedente, talento).
- `pt/`: as traduções feitas aqui (nomes, traços, características de classe, magias). O gerador usa a
  tradução quando existe e o inglês quando ainda falta.
- `indice.json`: o que não é do SRD (outras raças, classes, antecedentes, talentos e magias), só com
  nome, livro de origem e dados básicos, sem texto. Coletado de listas públicas; o texto fica para cada
  campanha escrever.
- Nomes do índice em pt-BR: `pt/indice-magias.json`, `pt/indice-subclasses.json`, `pt/indice-talentos-antecedentes.json`
  (talentos, antecedentes e pré-requisitos) e `pt/indice-nomes.json` (raças). As listas de classe das magias vêm das
  listas públicas por classe (`lists` em `indice.json`). Material de terceiros, homebrew (HB) e UA fica de fora.

## Esqueleto dos traços fora do SRD

- `tracos-indice.json`: só os **nomes** (e níveis) dos traços de raças, subclasses, antecedentes e do Artífice que não estão no SRD, coletados do dnd5e.wikidot.com por `coletar-tracos.py` (`python -I coletar-tracos.py indice.json tracos-indice.json [races,subclasses,backgrounds,classes]`). Nenhuma descrição é guardada.
- `pt/indice-tracos.json`: tradução desses nomes. O gerador grava em `tracos-sem-traducao.json` os que faltarem.
- O gerador cria as concessões com texto vazio; o texto entra pelo Mestre (Sistemas › D&D 5E, em `src/stories/systems/editions/dnd5e.json`) ou pela campanha, à mão ou com "Colar texto".
