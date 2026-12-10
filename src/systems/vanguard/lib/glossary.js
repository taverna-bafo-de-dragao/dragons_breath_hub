// Definições curtas usadas nos tooltips. Texto resumido do Livro Básico.

export const CONDITIONS = {
  agarrado: { name: 'Agarrado', def: 'Deslocamento 0. Termina se quem agarra ficar incapacitado ou se um efeito afastar os dois.' },
  amedrontado: { name: 'Amedrontado', def: 'Desvantagem em Testes de Parâmetro e ataques enquanto a fonte do medo estiver à vista. Não pode se aproximar voluntariamente dela.' },
  atordoado: { name: 'Atordoado', def: 'Incapacitado, não se move e só fala com dificuldade. Falha automaticamente em Testes de Integridade (Potência e Reflexos). Ataques contra ele têm Vantagem.' },
  caido: { name: 'Caído', def: 'Só pode rastejar ou se levantar (metade do Deslocamento). Desvantagem em ataques. Corpo a corpo a até 1,5 m contra ele tem Vantagem; à distância, Desvantagem.' },
  cego: { name: 'Cego', def: 'Não vê e falha em testes que dependem da visão. Ataques contra ele têm Vantagem; os ataques dele têm Desvantagem.' },
  cristalizado: { name: 'Cristalizado', def: 'Matéria inerte: incapacitado, não se move nem fala, não percebe o ambiente. Ataques contra ele têm Vantagem; falha em Integridade (Potência e Reflexos); resistência a todo dano.' },
  dominado: { name: 'Dominado', def: 'Não ataca quem o dominou nem o mira com efeitos nocivos. Quem o dominou tem Vantagem em testes sociais contra ele.' },
  envenenado: { name: 'Envenenado', def: 'Desvantagem em ataques e Testes de Parâmetro.' },
  exausto: { name: 'Exausto', def: 'Sofre os efeitos do seu nível de Exaustão (1 a 6, cumulativos).' },
  impedido: { name: 'Impedido', def: 'Deslocamento 0. Ataques contra ele têm Vantagem; os dele têm Desvantagem. Desvantagem em Testes de Integridade (Reflexos).' },
  incapacitado: { name: 'Incapacitado', def: 'Não pode fazer Ações, Ações Rápidas nem Reações, e perde a Concentração.' },
  inconsciente: { name: 'Inconsciente', def: 'Incapacitado, caído, larga o que segura. Falha em Integridade (Potência e Reflexos). Ataques contra ele têm Vantagem; acertos a até 1,5 m são críticos.' },
  invisivel: { name: 'Invisível', def: 'Não pode ser visto sem meios especiais. Ataques contra ele têm Desvantagem; os dele têm Vantagem.' },
  paralisado: { name: 'Paralisado', def: 'Incapacitado, não se move nem fala. Falha em Integridade (Potência e Reflexos). Ataques contra ele têm Vantagem; acertos a até 1,5 m são críticos.' },
  surdo: { name: 'Surdo', def: 'Não ouve e falha em testes que dependem da audição.' }
}

// regex (forma flexionada) → chave da condição
export const CONDITION_FORMS = [
  [/^agarrad[oa]s?$/i, 'agarrado'], [/^amedrontad[oa]s?$/i, 'amedrontado'], [/^atordoad[oa]s?$/i, 'atordoado'],
  [/^caíd[oa]s?$/i, 'caido'], [/^ceg[oa]s?$/i, 'cego'], [/^cristalizad[oa]s?$/i, 'cristalizado'],
  [/^dominad[oa]s?$/i, 'dominado'], [/^envenenad[oa]s?$/i, 'envenenado'], [/^exaust[oa]s?$/i, 'exausto'],
  [/^impedid[oa]s?$/i, 'impedido'], [/^incapacitad[oa]s?$/i, 'incapacitado'], [/^inconscientes?$/i, 'inconsciente'],
  [/^invisíve(?:l|is)$/i, 'invisivel'], [/^paralisad[oa]s?$/i, 'paralisado'], [/^surd[oa]s?$/i, 'surdo']
]
export const CONDITION_RE = /(?<![\p{L}\p{N}])(agarrad[oa]s?|amedrontad[oa]s?|atordoad[oa]s?|caíd[oa]s?|ceg[oa]s?|cristalizad[oa]s?|dominad[oa]s?|envenenad[oa]s?|exaust[oa]s?|impedid[oa]s?|incapacitad[oa]s?|inconscientes?|invisíve(?:l|is)|paralisad[oa]s?|surd[oa]s?)(?![\p{L}\p{N}])/giu

export function conditionKey(word) {
  for (const [re, k] of CONDITION_FORMS) if (re.test(word)) return k
  return null
}

export const GLOSSARY = {
  vantagem: { term: 'Vantagem', def: 'Role dois d20 e use o maior. Vantagens e Desvantagens se anulam uma a uma; cada Vantagem extra acrescenta 1d20.', link: '/regras/vantagem-e-desvantagem' },
  desvantagem: { term: 'Desvantagem', def: 'Role dois d20 e use o menor. Vantagens e Desvantagens se anulam uma a uma.', link: '/regras/vantagem-e-desvantagem' },
  carga: { term: 'Cargas Heroicas', def: 'Reserva de esforço heroico: 5 + nível. Paga Características de Carga Heroica, soma 1d6 a um d20 ou salva um Teste de Estabilização. Volta toda na Recuperação.', link: '/regras/cargas-heroicas' },
  sobrecarga: { term: 'Sobrecarga (Η)', def: 'Na primeira ativação de cada Nível de Poder na cena: Teste de Integridade (Resistência), CD 10 nos NP 1 e 2, +2 a cada dois NP (18 no NP 9 e no Poder Proibido Φ). Falha dá 1 nível de Exaustão Η e mantém o NP bloqueado.', link: '/arquetipos/visao-geral/sobrecarga-eta' },
  integridade: { term: 'Teste de Integridade', def: 'd20 + modificador do Parâmetro (+ Bônus de Proficiência se o Arquétipo der proficiência) contra a CD do efeito. Resiste a poderes, venenos e perigos.', link: '/regras/testes-de-integridade' },
  parametro: { term: 'Teste de Parâmetro', def: 'd20 + modificador do Parâmetro (+ Bônus de Proficiência se a perícia ou ferramenta se aplicar) contra a CD definida pelo Mestre.', link: '/regras/testes-de-parametro' },
  cdpoder: { term: 'CD de Poder', def: '8 + Bônus de Proficiência + modificador do Parâmetro de poder.', link: '/arquetipos/visao-geral/termos-do-capitulo' },
  proficiencia: { term: 'Bônus de Proficiência', def: '+2 (nív. 1–4), +3 (5–8), +4 (9–12), +5 (13–16), +6 (17–20). Nunca soma duas vezes na mesma rolagem.', link: '/regras/bonus-de-proficiencia' },
  concentracao: { term: 'Concentração (Κ)', def: 'Um poder de Concentração por vez. Ao sofrer dano: Integridade (Resistência), CD 10 ou metade do dano (o maior).', link: '/regras/concentracao' },
  pausa: { term: 'Pausa', def: 'Pelo menos 1 hora de atividade leve. Permite gastar Matrizes de Vitalidade para recuperar PV.', link: '/regras/pausa-e-recuperacao' },
  recuperacao: { term: 'Recuperação', def: '8 horas de descanso. Recupera todos os PV, metade das Matrizes de Vitalidade, reduz 1 nível de Exaustão e devolve as Cargas Heroicas.', link: '/regras/pausa-e-recuperacao' },
  matriz: { term: 'Matriz de Vitalidade', def: 'Uma por nível, do tipo do Arquétipo. Na Pausa, role o dado + Resistência para recuperar PV.', link: '/regras/pausa-e-recuperacao' },
  acaorapida: { term: 'Ação Rápida', def: 'Ação extra concedida apenas por características ou poderes. No máximo uma por turno.', link: '/regras/o-seu-turno' },
  reacao: { term: 'Reação', def: 'Resposta instantânea a um gatilho, como um Contra-ataque. Uma por rodada, recuperada no início do seu turno.', link: '/regras/o-seu-turno' },
  contraataque: { term: 'Contra-ataque', def: 'Reação: ataque corpo a corpo contra uma criatura hostil que sai do seu alcance. Teleporte e movimento forçado não provocam.', link: '/regras/fazendo-um-ataque' },
  exaustao: { term: 'Exaustão', def: 'Níveis 1 a 6, cumulativos: Desv. em Testes de Parâmetro → Deslocamento ½ → Desv. em ataques e Integridade → PV máx. ½ → Deslocamento 0 → morte.', link: '/regras/exaustao' },
  tecnica: { term: 'Técnica (Ο)', def: 'Poder simples, usado à vontade e sem Teste de Sobrecarga. Também chamada de poder Ômicron.', link: '/poderes' },
  np: { term: 'Nível de Poder', def: 'A potência de um poder, de 1 a 9 (Zeta a Ômega). Cada Arquétipo tem um Nível de Poder máximo por nível.', link: '/arquetipos/visao-geral/niveis-de-poder' },
  pvtemp: { term: 'PV temporários', def: 'Absorvem dano antes dos PV normais. Não se acumulam (fique com o maior) e somem após uma Recuperação.', link: '/regras/dano-e-cura' },
  ritual: { term: 'Ritual (Τ)', def: 'Poderes com Τ podem ser ativados com 10 minutos a mais, sem Teste de Sobrecarga.', link: '/poderes/como-ler' }
}

export const GLOSSARY_RE = /(?<![\p{L}\p{N}])(Vantagem|Desvantagem|Cargas? Heroicas?|Sobrecarga|Testes? de Integridade|Testes? de Parâmetro|CD de Poder|Bônus de Proficiência|Concentração|Pausas?|Recuperação|Matriz(?:es)? de Vitalidade|Aç(?:ão|ões) Rápidas?|Reação|Contra-ataques?|Exaustão|Técnicas?|Níveis? de Poder|PV temporários|ritual)(?![\p{L}\p{N}])/gu

export function glossaryKey(word) {
  const w = word.toLowerCase()
  if (w === 'vantagem') return 'vantagem'
  if (w === 'desvantagem') return 'desvantagem'
  if (w.startsWith('carga')) return 'carga'
  if (w === 'sobrecarga') return 'sobrecarga'
  if (w.includes('integridade')) return 'integridade'
  if (w.includes('parâmetro')) return 'parametro'
  if (w === 'cd de poder') return 'cdpoder'
  if (w.startsWith('bônus')) return 'proficiencia'
  if (w === 'concentração') return 'concentracao'
  if (w.startsWith('pausa')) return 'pausa'
  if (w === 'recuperação') return 'recuperacao'
  if (w.startsWith('matriz')) return 'matriz'
  if (w.includes('rápida')) return 'acaorapida'
  if (w === 'reação') return 'reacao'
  if (w.startsWith('contra-ataque')) return 'contraataque'
  if (w === 'exaustão') return 'exaustao'
  if (w.startsWith('técnica')) return 'tecnica'
  if (w.includes('de poder')) return 'np'
  if (w === 'pv temporários') return 'pvtemp'
  if (w === 'ritual') return 'ritual'
  return null
}
