// Condições e termos de regra do Desolação usados nos tooltips (texto resumido do livro).

export const CONDITIONS = {
  agarrado: { name: 'Agarrado', def: 'Deslocamento 0. Termina se quem agarra ficar incapacitado ou se um efeito afastar os dois.' },
  amedrontado: { name: 'Amedrontado', def: 'Desvantagem em testes de atributo e Jogadas de Ataque enquanto a fonte do medo estiver à vista. Não pode se aproximar dela.' },
  atordoado: { name: 'Atordoado', def: 'Incapacitado, não se move e só fala com dificuldade. Falha em Testes de Resistência de Força e Destreza; ataques contra ele têm Vantagem.' },
  caido: { name: 'Caído', def: 'Só pode rastejar ou se levantar (metade do Deslocamento). Desvantagem em ataques. Corpo a corpo contra ele tem Vantagem; à distância, Desvantagem.' },
  cego: { name: 'Cego', def: 'Não vê e falha em testes que dependem da visão. Ataques contra ele têm Vantagem; os dele têm Desvantagem.' },
  envenenado: { name: 'Envenenado', def: 'Desvantagem em Jogadas de Ataque e testes de atributo.' },
  impedido: { name: 'Impedido', def: 'Deslocamento 0. Ataques contra ele têm Vantagem; os dele têm Desvantagem. Desvantagem em Testes de Resistência de Destreza.' },
  incapacitado: { name: 'Incapacitado', def: 'Não pode fazer Ações nem Reações.' },
  inconsciente: { name: 'Inconsciente', def: 'Incapacitado e Caído, larga o que segura e não percebe o ambiente. Falha em Testes de Resistência de Força e Destreza; ataques corpo a corpo que acertam são Acertos Críticos.' },
  paralisado: { name: 'Paralisado', def: 'Incapacitado, não se move nem fala. Falha em Testes de Resistência de Força e Destreza; ataques corpo a corpo que acertam são Acertos Críticos.' },
  surdo: { name: 'Surdo', def: 'Não ouve e falha em testes que dependem da audição.' },
  sangrando: { name: 'Sangrando', def: 'Perde 1 Ponto de Sangue por rodada até ser tratado com Kit Médico, Kit de Primeiros Socorros, Atadura ou Torniquete.' },
  infectado: { name: 'Infectado', def: 'Está em Incubação (4d4 dias, conta como Envenenado). Não há cura: vira Infectado ao fim dela ou ao morrer, sem um Tiro na Cabeça.' },
  intoxicado: { name: 'Intoxicado', def: 'Conta como Envenenado: Desvantagem em testes de atributo e Jogadas de Ataque até o fim da Intoxicação Alimentar (4d6 horas).' },
  insano: { name: 'Insano', def: 'Chegou a 0 de Sanidade: Desvantagem em todas as rolagens, ataca a criatura mais próxima, +1d4 de dano psíquico ao sofrer dano e um defeito permanente.' }
}

const FORMS = [
  [/^agarrad[oa]s?$/i, 'agarrado'], [/^amedrontad[oa]s?$/i, 'amedrontado'], [/^atordoad[oa]s?$/i, 'atordoado'],
  [/^caíd[oa]s?$/i, 'caido'], [/^ceg[oa]s?$/i, 'cego'], [/^envenenad[oa]s?$/i, 'envenenado'],
  [/^impedid[oa]s?$/i, 'impedido'], [/^incapacitad[oa]s?$/i, 'incapacitado'], [/^inconscientes?$/i, 'inconsciente'],
  [/^paralisad[oa]s?$/i, 'paralisado'], [/^surd[oa]s?$/i, 'surdo'], [/^sangrando$/i, 'sangrando'],
  [/^infectad[oa]$/i, 'infectado'], [/^intoxicad[oa]s?$/i, 'intoxicado'], [/^insan[oa]s?$/i, 'insano']
]
// "Infectado" só é condição depois de verbo de estado (fica, está…); sozinho, é o nome da criatura.
export const CONDITION_RE = /(?<![\p{L}\p{N}])(agarrad[oa]s?|amedrontad[oa]s?|atordoad[oa]s?|caíd[oa]s?|ceg[oa]s?|envenenad[oa]s?|impedid[oa]s?|incapacitad[oa]s?|inconscientes?|paralisad[oa]s?|surd[oa]s?|Sangrando|(?<=(?:fica|ficar|ficam|está|esteja|estiver|estava) )[Ii]nfectad[oa]|intoxicad[oa]s?|insan[oa]s?)(?![\p{L}\p{N}])/giu

export function conditionKey(word) {
  for (const [re, k] of FORMS) if (re.test(word)) return k
  return null
}

export const GLOSSARY = {
  vantagem: { term: 'Vantagem', def: 'Role 2d20 e use o maior. Não acumula; Vantagem e Desvantagem juntas se anulam.', link: '/regras/vantagem-e-desvantagem' },
  desvantagem: { term: 'Desvantagem', def: 'Role 2d20 e use o menor. Não acumula; Vantagem e Desvantagem juntas se anulam.', link: '/regras/vantagem-e-desvantagem' },
  inspiracao: { term: 'Inspiração', def: 'Máximo 1. Gaste para ter Vantagem num teste, ataque ou Teste de Resistência, ou para o sucesso automático do Instinto.', link: '/regras/inspiracao' },
  proficiencia: { term: 'Bônus de Proficiência', def: '+2 nos Níveis 1–3, +3 nos 4–6, +4 nos 7–9 e +5 no 10º, somado ao modificador de Inteligência.', link: '/regras/proficiencia-e-pericias' },
  resistencia: { term: 'Teste de Resistência', def: '1d20 + modificador do atributo (+ Proficiência se proficiente). 2 vêm da Especialidade e 1 do Instinto.', link: '/regras/testes-de-resistencia' },
  morte: { term: 'Testes contra a Morte', def: 'A 0 PV, role 1d20 no início do turno: 10+ é sucesso. 3 sucessos estabilizam; 3 falhas matam.', link: '/regras/cair-a-0-pontos-de-vida' },
  tironacabeca: { term: 'Tiro na Cabeça', def: 'Só ele faz um Infectado parar de vez. Acerto Crítico conta; mirar na cabeça dá Desvantagem e, se acertar, conta como Crítico.', link: '/regras/tiro-na-cabeca' },
  ruido: { term: 'Ruído', def: 'De 0 (silêncio) a 5 (explosão, alarme). No fim da rodada, d20 ≤ soma do Ruído: a horda chega em 1d4 rodadas.', link: '/regras/ruido' },
  descansocurto: { term: 'Descanso Curto', def: 'Pelo menos 1 hora. Gasta Dados de Vida para recuperar PV.', link: '/regras/descanso' },
  descansolongo: { term: 'Descanso Longo', def: '8 horas, 6 de sono, num lugar seguro. Recupera os PV e metade dos Dados de Vida; tira 1 Exaustão se comeu e bebeu.', link: '/regras/descanso' },
  exaustao: { term: 'Exaustão', def: '6 níveis cumulativos: Desvantagem em testes, Deslocamento à metade, Desvantagem em ataques, PV máximos à metade, Deslocamento 0, morte.', link: '/regras/exaustao' },
  sangue: { term: 'Pontos de Sangue', def: '10 a 16, pelo Porte. Sangrando perde 1 por rodada; com 4 ou menos, Choque Hipovolêmico; com 0, Paralisado.', link: '/sobrevivencia/sangue' },
  sanidade: { term: 'Sanidade', def: '7 + modificador de Sabedoria (mínimo +1), até 12. Cada ponto perdido traz uma loucura; com 0, Insano.', link: '/sobrevivencia/sanidade' },
  infeccao: { term: 'Infecção', def: 'Mordida crítica: TR de Constituição CD 18. Incubação de 4d4 dias; não há cura conhecida.', link: '/sobrevivencia/infeccao' },
  fome: { term: 'Fome e Sede', def: 'Após 24 h sem comer ou beber, TR de Constituição CD 18 por dia ou 1 nível de Exaustão.', link: '/sobrevivencia/fome-e-sede' },
  esquiva: { term: 'Esquiva', def: 'Parte ou todo o modificador de Destreza somado à CA, conforme a roupa: total, no máximo +2 ou nenhum.', link: '/equipamento/protecao' },
  carga: { term: 'Capacidade de Carga', def: '7 × Força em kg. Acima disso, Deslocamento à metade.', link: '/regras/forca' },
  marcas: { term: 'Marcas', def: 'A moeda da Cidadela: placas de alumínio com o selo do Comando. Fora dos Portões, domina o escambo.', link: '/equipamento/marcas' },
  receita: { term: 'CD da Receita', def: '8 + Bônus de Proficiência + modificador do atributo principal da Especialidade. Cada receita: 1 vez por Descanso Longo.', link: '/arquetipos/visao-geral/vantagens-de-arquetipo' }
}
