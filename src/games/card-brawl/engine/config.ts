// Configuração do motor: todas as variáveis ajustáveis do jogo num lugar só (regras da partida,
// IA, economia e o ritmo das animações). O código lê CONFIG na hora do uso, então a página do
// Mestre pode trocar um valor e a próxima partida já joga com ele. CONFIG_DEFAULTS é a base; o
// patch do Mestre diz quais valores mudar aqui.
// A partida leva uma cópia (MatchSetup.config) para o Worker da IA jogar com os mesmos números.

export const CONFIG_DEFAULTS = {
  // partida
  starting_hp: 20,
  starting_hand: 5,
  max_hand_size: 6,
  starting_exp_max: 0,
  deployment_rows: 2,
  discard_exp_reward: 1,
  deck_size: 20,
  max_class_effects: 3,
  combo_damage_duration: 1,
  // IA: baralho
  ai_max_copies: 3,
  ai_min_creature_share: 0.5,
  ai_selection_sharpness: 2.5,
  // IA: avaliação
  ai_creature_unit: 10,
  ai_elemental_enabler_bonus: 2,
  ai_engage_bonus: 10,
  ai_kite_bonus: 15,
  ai_bodyblock_bonus: 20,
  ai_summoner_threat_penalty: 25,
  ai_cluster_radius: 2,
  ai_cluster_penalty: 5,
  ai_hard_cc_factor: 0,
  ai_soft_cc_factor: 0.5,
  // IA: decisão
  ai_summon_cells: 10,
  ai_max_actions_per_turn: 25,
  ai_type_preference_scale: 0.5,
  ai_stale_turns: 1,
  ai_pressure_step: 3,
  ai_distance_share: 0.25,
  // economia
  starting_coins: 100000,
  starting_level: 100,
  score_base: 150,
  score_turn_allowance: 40,
  score_card_allowance: 20,
  score_hp_multiplier: 100,
  score_defeat_share: 0.25,
  points_per_coin: 5,
  level_first_step: 100,
  level_step_growth: 1.5,
  max_account_level: 30,
  mastery_per_win: 100,
  pity_packs: 10,
  // animações e intervalos (ms)
  anim_fps: 15,
  anim_sheet_scale: 1.5,
  anim_pixelfx_size: 2,
  anim_pixelfx_speed: 1,
  anim_projectile_speed: 9,
  anim_weather_alpha: 0.55,
  anim_token_move: 90,
  anim_lunge: 260,
  anim_attack_wait: 280,
  anim_effect_wait: 450,
  anim_summoner_hit: 400,
  anim_cell_flash: 500,
  anim_summoner_flash: 650,
  anim_float_text: 900,
  anim_camera_ease: 110,
  anim_wide_after_event: 1600,
  anim_follow_zoom: 1,
  anim_aura_period: 1100,
  anim_aura_peak: 0.85,
  anim_aura_glow: 0.45,
  anim_hidden_alpha: 0.22,
  anim_badge: 1100,
  anim_badge_gap: 380,
  anim_forced_move: 320,
  anim_target_gap: 120,
  anim_targets_parallel: 1,
  anim_all_parallel: 1,
  anim_badge_dim: 0.6,
  anim_draw_flip: 320,
  anim_draw_fly: 420,
  // tipos de animação (Mestre › Animações › Tipos); 1 = sim, 0 = não
  anim_target_per_target: 1,
  anim_target_parallel: 1,
  anim_target_flip: 1,
  anim_target_fit_actor: 1,
  anim_target_scale: 1,
  anim_attack_per_target: 1,
  anim_attack_parallel: 1,
  anim_attack_rotate: 0,
  anim_attack_flip: 1,
  anim_attack_shrink: 1,
  anim_attack_scale: 1,
  anim_area_fit: 1,
  anim_area_flip: 1,
  anim_area_scale: 1,
  anim_projectile_per_target: 1,
  anim_projectile_parallel: 1,
  anim_projectile_rotate: 1,
  anim_projectile_flip: 1,
  anim_projectile_scale: 1,
  anim_status_loop: 1,
  anim_status_flip: 1,
  anim_status_fit_actor: 1,
  anim_status_scale: 1,
  ui_entrance: 900,
  ui_card_present: 1300,
  ui_versus_step: 260,
  ui_versus_hold: 700,
  ui_versus_roll: 1800,
  ui_versus_after: 1600,
  ui_result_delay: 1200,
  ui_result_count: 1400,
  ui_card_present_scale: 2,
  ui_card_present_y: -10,
  ui_card_present_in: 450,
  ui_card_present_out: 300,
  ui_card_present_summon: 1,
  ui_card_present_effect: 1,
  ui_toast: 2600,
  ui_foe_hand_peek: 30,
  ui_log_peek: 3500,
  ui_auto_draw_delay: 350,
  ui_opening_draw_delay: 180,
  ui_pack_reveal_gap: 520,
}

export type ConfigKey = keyof typeof CONFIG_DEFAULTS
export type EngineConfig = Record<ConfigKey, number>

/** Os valores em uso agora (a página do Mestre troca estes). */
export const CONFIG: EngineConfig = { ...CONFIG_DEFAULTS }

/** Troca valores em uso (chaves desconhecidas são ignoradas). */
export function applyConfig(values: Partial<Record<string, number>>): void {
  for (const [k, v] of Object.entries(values)) if (k in CONFIG_DEFAULTS && typeof v === 'number' && Number.isFinite(v)) CONFIG[k as ConfigKey] = v
}
export const configSnapshot = (): EngineConfig => ({ ...CONFIG })

export interface ConfigSpec { key: ConfigKey; label: string; hint: string; min: number; max: number; step: number; unit?: string; /** Liga/desliga (0 ou 1). */ toggle?: boolean }
export interface ConfigGroup { id: string; title: string; note: string; specs: ConfigSpec[] }

const s = (key: ConfigKey, label: string, hint: string, min: number, max: number, step = 1, unit?: string): ConfigSpec => ({ key, label, hint, min, max, step, unit })
const ms = (key: ConfigKey, label: string, hint: string, max = 5000): ConfigSpec => s(key, label, hint, 0, max, 10, 'ms')
const on = (key: ConfigKey, label: string, hint: string): ConfigSpec => ({ ...s(key, label, hint, 0, 1), toggle: true })
const size = (key: ConfigKey, hint: string): ConfigSpec => s(key, 'Tamanho', hint, 0.25, 4, 0.05, '×')

export const CONFIG_GROUPS: ConfigGroup[] = [
  {
    id: 'match', title: 'Partida', note: 'Regras de cada partida. Valem a partir da próxima partida.',
    specs: [
      s('starting_hp', 'Vida inicial', 'vida de cada invocador', 1, 100),
      s('starting_hand', 'Mão inicial', 'cartas compradas no começo', 0, 10),
      s('max_hand_size', 'Limite da mão', 'acima disso, descarta', 1, 12),
      s('starting_exp_max', 'Energia inicial', 'EXP máxima no primeiro turno', 0, 20),
      s('deployment_rows', 'Fileiras de invocação', 'quantas fileiras de cada lado aceitam invocações (a zona vai além, até a criatura do jogador mais longe)', 1, 6),
      s('discard_exp_reward', 'EXP por descarte', 'ganho ao descartar uma carta', 0, 10),
      s('deck_size', 'Tamanho do baralho', 'cartas por baralho (jogador e IA)', 5, 60),
      s('max_class_effects', 'Efeitos de classe', 'máximo por criatura', 0, 6),
      s('combo_damage_duration', 'Combo por dano', 'turnos que dura o nível do combo elemental vindo de dano sem condição', 1, 10),
    ],
  },
  {
    id: 'ai-deck', title: 'IA · baralho', note: 'Como o oponente monta o baralho com as coleções dele.',
    specs: [
      s('ai_max_copies', 'Cópias por carta', 'máximo de cópias iguais', 1, 6),
      s('ai_min_creature_share', 'Parte de criaturas', 'fração mínima do baralho', 0, 1, 0.05),
      s('ai_selection_sharpness', 'Exigência', 'quanto prefere as cartas mais bem avaliadas', 0, 10, 0.1),
    ],
  },
  {
    id: 'ai-eval', title: 'IA · avaliação', note: 'Bônus e penalidades que a IA soma ao comparar jogadas (todos os oponentes).',
    specs: [
      s('ai_creature_unit', 'Valor de uma criatura', 'escala base das peças', 1, 50),
      s('ai_elemental_enabler_bonus', 'Bônus elemental', 'cartas que liberam Energia Elemental', 0, 20, 0.5),
      s('ai_engage_bonus', 'Engajar', 'chegar ao alcance de ataque', 0, 50),
      s('ai_kite_bonus', 'Atacar de longe', 'atacar sem ficar ao alcance do alvo', 0, 50),
      s('ai_bodyblock_bonus', 'Bloquear o caminho', 'ficar entre o inimigo e o invocador', 0, 50),
      s('ai_summoner_threat_penalty', 'Invocador ameaçado', 'penalidade por inimigo perto do invocador', 0, 100),
      s('ai_cluster_radius', 'Raio de aglomeração', 'casas que contam como amontoado', 0, 6),
      s('ai_cluster_penalty', 'Penalidade de aglomeração', 'por criatura amontoada', 0, 30),
      s('ai_hard_cc_factor', 'Valor sob controle forte', 'peso de uma criatura presa', 0, 1, 0.05),
      s('ai_soft_cc_factor', 'Valor sob controle leve', 'peso de uma criatura atrapalhada', 0, 1, 0.05),
    ],
  },
  {
    id: 'ai-turn', title: 'IA · decisão', note: 'Quanto a IA pensa por turno e como sai de um impasse.',
    specs: [
      s('ai_summon_cells', 'Casas de invocação', 'casas testadas por invocação', 1, 32),
      s('ai_max_actions_per_turn', 'Ações por turno', 'teto de segurança', 1, 100),
      s('ai_type_preference_scale', 'Peso da preferência por tipo', 'força das prioridades dos perfis', 0, 2, 0.05),
      s('ai_stale_turns', 'Turnos parados', 'sem dano até começar a forçar o avanço', 1, 10),
      s('ai_pressure_step', 'Passo da pressão', 'quanto o avanço cresce por turno parado', 0, 10, 0.5),
      s('ai_distance_share', 'Peso da distância', 'parte da avaliação que vem da aproximação', 0, 1, 0.05),
    ],
  },
  {
    id: 'economy', title: 'Economia', note: 'Moedas, pontuação e níveis de conta.',
    specs: [
      s('starting_coins', 'Moedas iniciais', 'de um perfil novo', 0, 100000, 100),
      s('starting_level', 'Nível inicial', 'nível de conta de um perfil novo', 1, 100),
      s('score_base', 'Pontos da vitória', 'base da pontuação', 0, 1000, 10),
      s('score_turn_allowance', 'Turnos de folga', 'antes de a pontuação cair', 0, 200),
      s('score_card_allowance', 'Cartas de folga', 'antes de a pontuação cair', 0, 200),
      s('score_hp_multiplier', 'Pontos por vida', 'multiplica a vida que sobrou (fração)', 0, 1000, 10),
      s('score_defeat_share', 'Parte na derrota', 'fração dos pontos que a derrota rende', 0, 1, 0.05),
      s('points_per_coin', 'Pontos por moeda', 'conversão da pontuação', 1, 100),
      s('level_first_step', 'EXP do nível 2', 'primeiro degrau de nível de conta', 1, 10000, 10),
      s('level_step_growth', 'Crescimento por nível', 'multiplicador de cada degrau', 1, 3, 0.05),
      s('max_account_level', 'Nível máximo de conta', '', 1, 100),
      s('mastery_per_win', 'Maestria por vitória', 'pontos de maestria da habilidade', 0, 1000, 10),
      s('pity_packs', 'Pacotes até a garantia', 'pacotes sem lendária até vir uma', 1, 100),
    ],
  },
  {
    id: 'anim', title: 'Animações', note: 'Tempos e tamanhos das animações no tabuleiro.',
    specs: [
      s('anim_fps', 'Quadros por segundo', 'das animações padrão', 1, 60),
      s('anim_sheet_scale', 'Tamanho das animações', 'em relação à casa', 0.5, 4, 0.1),
      s('anim_pixelfx_size', 'Tamanho dos efeitos pixelfx', 'sobre o tamanho das animações', 0.5, 4, 0.1),
      s('anim_pixelfx_speed', 'Velocidade dos efeitos pixelfx', '1 = a do efeito; 2 = metade do tempo', 0.5, 4, 0.1),
      s('anim_weather_alpha', 'Clima do cenário', 'opacidade do clima no fundo do tabuleiro', 0, 1, 0.05),
      ms('anim_token_move', 'Deslocamento do token', 'suavização do movimento', 1000),
      ms('anim_lunge', 'Investida do ataque', 'avanço do token ao atacar', 2000),
      ms('anim_attack_wait', 'Pausa do ataque', 'mínimo antes do próximo evento'),
      ms('anim_effect_wait', 'Pausa do efeito', 'quando a carta não tem animação própria'),
      ms('anim_summoner_hit', 'Golpe no invocador', 'pausa sem animação'),
      ms('anim_cell_flash', 'Brilho das casas', 'casas atingidas por efeito'),
      ms('anim_summoner_flash', 'Brilho do invocador', 'quando o invocador leva dano'),
      ms('anim_float_text', 'Números flutuantes', 'dano e cura sobre o token'),
      ms('anim_camera_ease', 'Suavização da câmera', 'maior = câmera mais lenta', 2000),
      ms('anim_wide_after_event', 'Câmera afastada', 'depois de carta jogada ou efeito'),
      s('anim_follow_zoom', 'Zoom sob o mouse', 'aproximação inicial da grade', 1, 3.5, 0.1, '×'),
      ms('anim_aura_period', 'Pulso da aura', 'uma respiração completa da cor do efeito de classe'),
      s('anim_aura_peak', 'Força da aura', 'quanto a cor toma o sprite no pico', 0, 1, 0.05),
      s('anim_aura_glow', 'Brilho da aura', 'opacidade do halo atrás do sprite no pico', 0, 1, 0.05),
      ms('anim_badge', 'Marca sobre o token', 'ícone e valor de dano, cura, atributo, item ou condição'),
      ms('anim_badge_gap', 'Intervalo entre marcas', 'espera antes da próxima marca'),
      ms('anim_forced_move', 'Movimento por efeito', 'espera enquanto a criatura empurrada, puxada ou trocada desliza'),
      ms('anim_target_gap', 'Intervalo entre alvos', 'efeito com vários alvos: espera entre a animação (dano, cura, condição, morte) de um alvo e a do próximo, quando tocam uma de cada vez'),
      s('anim_targets_parallel', 'Alvos ao mesmo tempo', 'efeito com vários alvos: 1 = as animações de todos os alvos tocam juntas; 0 = uma de cada vez', 0, 1),
      s('anim_all_parallel', 'Tudo ao mesmo tempo', '1 = tudo junto: efeitos ativados em seguida (cada um com os seus resultados), efeitos de classe e resultados em criaturas (dano, cura, condição, movimento, morte) de efeitos, ataques ou início de turno, cada criatura na sua ordem; 0 = só os alvos de um efeito (acima)', 0, 1),
      ms('anim_draw_flip', 'Compra: virar a carta', 'a carta comprada aparece de costas sobre o Baralho e vira', 3000),
      ms('anim_draw_fly', 'Compra: até a mão', 'a carta comprada voa do Baralho até o lugar dela na mão', 3000),
      s('anim_badge_dim', 'Escurecer o token', 'quanto o token escurece sob a marca', 0, 1, 0.05),
      s('anim_hidden_alpha', 'Criatura escondida (sua)', 'opacidade da sua criatura em Furtividade ou Invisível; a do oponente some', 0, 1, 0.01),
    ],
  },
  {
    id: 'present', title: 'Apresentação da carta', note: 'A carta no centro da tela, no desenho da mão, quando é invocada ou ativa o efeito especial.',
    specs: [
      s('ui_card_present_summon', 'Ao invocar', '1 = apresenta a criatura invocada (antes da Splash Art); 0 = não', 0, 1),
      s('ui_card_present_effect', 'Ao ativar efeito especial', '1 = apresenta a carta antes da Ativação; 0 = não', 0, 1),
      ms('ui_card_present', 'Tempo na tela', 'quanto a carta fica no centro (0 = sem apresentação)'),
      s('ui_card_present_scale', 'Tamanho', 'escala da carta em relação à da mão', 0.5, 4, 0.1),
      s('ui_card_present_y', 'Posição vertical', 'deslocamento do centro da tela, em % da altura (negativo = acima, 0 = centro)', -45, 45, 1, '%'),
      ms('ui_card_present_in', 'Entrada', 'transição ao aparecer', 3000),
      ms('ui_card_present_out', 'Saída', 'transição ao sumir', 3000),
    ],
  },
  {
    id: 'versus', title: 'Versus e resultado', note: 'A tela antes da partida (perfis dos dois invocadores e a Iniciativa no d20) e a tela de vitória ou derrota.',
    specs: [
      ms('ui_versus_step', 'Intervalo entre as linhas', 'cada informação do perfil aparece depois da anterior'),
      ms('ui_versus_hold', 'Pausa antes da Iniciativa', 'depois do perfil inteiro'),
      ms('ui_versus_roll', 'Rolagem do d20', 'quanto o dado gira antes de parar no número'),
      ms('ui_versus_after', 'Pausa antes da partida', 'depois do resultado da Iniciativa'),
      ms('ui_result_delay', 'Pausa antes do resultado', 'depois da última animação, antes da tela de vitória ou derrota'),
      ms('ui_result_count', 'Contagem dos números', 'quanto os números do resultado giram antes de parar'),
    ],
  },
  {
    id: 'table', title: 'Mesa', note: 'Onde ficam as coisas na tela da partida.',
    specs: [
      s('ui_foe_hand_peek', 'Mão do oponente à mostra', 'quanto de cada carta da mão do oponente aparece no topo da tela, em % da altura da carta (0 = escondida, 100 = inteira)', 0, 100, 1, '%'),
    ],
  },
  {
    id: 'ui', title: 'Intervalos', note: 'Quanto tempo avisos e passos automáticos esperam.',
    specs: [
      ms('ui_entrance', 'Splash Art de entrada', 'tempo em tela cheia'),
      ms('ui_toast', 'Avisos', 'tempo do aviso na tela', 10000),
      ms('ui_log_peek', 'Última linha do registro', 'tempo que fica visível', 10000),
      ms('ui_auto_draw_delay', 'Compra automática', 'espera antes de comprar'),
      ms('ui_opening_draw_delay', 'Mão inicial', 'intervalo entre as cartas iniciais'),
      ms('ui_pack_reveal_gap', 'Abertura de pacote', 'intervalo entre as cartas reveladas'),
    ],
  },
]

/**
 * Os parâmetros de cada tipo de animação (Mestre › Animações › Tipos). Os ids são os tipos de
 * animChain (target, attack, area, projectile, status). Os padrões são o comportamento de sempre.
 */
export const ANIM_MODE_GROUPS: ConfigGroup[] = [
  {
    id: 'target', title: 'Alvo', note: 'Toca sobre o alvo.',
    specs: [
      on('anim_target_per_target', 'Replicar em cada alvo', 'uma animação por alvo; desligado = uma só, no meio dos alvos'),
      on('anim_target_parallel', 'Alvos ao mesmo tempo', 'desligado = um alvo depois do outro'),
      on('anim_target_flip', 'Espelhar (flip H)', 'vira para o lado em que a criatura do alvo olha'),
      on('anim_target_fit_actor', 'Cobrir o token', 'efeito com personagem é redimensionado para cobrir a criatura; desligado = tamanho padrão'),
      size('anim_target_scale', 'multiplica o tamanho da animação'),
    ],
  },
  {
    id: 'attack', title: 'Ataque', note: 'Presa à criatura de origem, virada para o alvo.',
    specs: [
      on('anim_attack_per_target', 'Replicar em cada alvo', 'um golpe por alvo; desligado = um golpe só, virado para o meio dos alvos'),
      on('anim_attack_parallel', 'Alvos ao mesmo tempo', 'desligado = um golpe depois do outro'),
      on('anim_attack_rotate', 'Girar para o alvo', 'desligado = só espelha para o lado do alvo'),
      on('anim_attack_flip', 'Espelhar (flip H)', 'alvo à esquerda: espelha em vez de virar de cabeça para baixo'),
      on('anim_attack_shrink', 'Encolher até o alvo', 'redimensiona para o golpe não passar da casa do alvo'),
      size('anim_attack_scale', 'multiplica o tamanho do golpe'),
    ],
  },
  {
    id: 'area', title: 'Área', note: 'Toca uma vez sobre a área escolhida, centrada nela.',
    specs: [
      on('anim_area_fit', 'Do tamanho da área', 'redimensiona para cobrir a área; desligado = o tamanho de uma casa, no centro'),
      on('anim_area_flip', 'Espelhar (flip H)', 'vira para o lado em que a criatura no centro olha'),
      size('anim_area_scale', 'multiplica o tamanho da animação'),
    ],
  },
  {
    id: 'projectile', title: 'Projétil', note: 'Voa da origem até o alvo.',
    specs: [
      on('anim_projectile_per_target', 'Replicar em cada alvo', 'um projétil por alvo; desligado = um só, até o meio dos alvos'),
      on('anim_projectile_parallel', 'Alvos ao mesmo tempo', 'desligado = um projétil depois do outro'),
      on('anim_projectile_rotate', 'Girar para o alvo', 'desligado = só espelha para o lado do alvo'),
      on('anim_projectile_flip', 'Espelhar (flip H)', 'alvo à esquerda: espelha em vez de virar de cabeça para baixo'),
      size('anim_projectile_scale', 'multiplica o tamanho do projétil'),
      s('anim_projectile_speed', 'Velocidade', 'casas por segundo, da origem ao alvo', 2, 30, 0.5),
    ],
  },
  {
    id: 'status', title: 'Status', note: 'Presa ao alvo enquanto a condição durar.',
    specs: [
      on('anim_status_loop', 'Repetir enquanto durar', 'desligado = toca uma vez quando a condição é aplicada'),
      on('anim_status_flip', 'Espelhar (flip H)', 'vira como o token'),
      on('anim_status_fit_actor', 'Cobrir o token', 'efeito com personagem é redimensionado para cobrir a criatura'),
      size('anim_status_scale', 'multiplica o tamanho da animação'),
    ],
  },
]
export const CONFIG_SPECS: ConfigSpec[] = [...CONFIG_GROUPS, ...ANIM_MODE_GROUPS].flatMap(g => g.specs)
