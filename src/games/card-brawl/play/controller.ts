// Controlador da partida: liga o motor (engine/) à interface (Vue + Pixi).
// O motor é a única fonte da verdade; aqui só ficam a seleção, os realces do tabuleiro, o
// registro de ações em português e quem joga pelo oponente.
import { reactive, shallowRef } from 'vue'
import { CONFIG } from '../engine/config'
import { Action, Ev, type ActionResult, type MatchAction, type MatchEvent } from '../engine/actions'
import { cardType, isCreature, isSpell, printedClassEffects } from '../engine/cards'
import { CardType, ClassEffect, MatchPhase, TargetShape } from '../engine/enums'
import { MatchManager } from '../engine/manager'
import { HEIGHT, WIDTH, cellKey, footprint, footprintReach, isInside } from '../engine/board'
import { cellsFor, isDirectional, needsAim, spellAimInRange, spellRange, summonerAllowed, summonerCell, summonerOfCell } from '../engine/targeting'
import type { CreatureInstance } from '../engine/creature'
import type { CardData, Cell } from '../engine/types'

import { CARDS, STARTER_DECK, type MatchSetup } from './setup'
import type { HoverTip } from './BoardScene'
import { OpponentClient } from './opponentClient'
import { evaluateScore, type MatchScore } from '../engine/economy/score'
import { settleMatch, type MatchRewards } from '../engine/economy/rewards'
import { Rng } from '../engine/rng'
import { settings, useProgress } from './store'
import { playEventSound, playTheme, playVoice, soundsFor } from './audio'
import { wiki } from '../data.js'

export { CARDS, STARTER_DECK }

/** O que um clique no tabuleiro faz agora. */
export type Mode =
  | 'idle'      // nada escolhido
  | 'summon'    // carta de criatura na mão: escolher casa de invocação
  | 'spell'     // magia: escolher a casa-alvo
  | 'attach'    // equipamento/habilidade: escolher criatura aliada
  | 'play'      // cenário/missão: confirmar
  | 'creature'  // criatura em campo escolhida (o menu do botão direito diz o que fazer)
  | 'move'      // Mover (menu): escolher a casa
  | 'attack'    // Atacar (menu): escolher o inimigo
  | 'choose'    // o motor pediu uma mira

export type Highlight = 'deploy' | 'move' | 'attack' | 'aim' | 'choose' | 'ally' | 'threat' | 'area' | 'range'

/** Animação no avatar do invocador: uma folha de efeito (opcional) e a marca com ícone e valor. */
export interface SummonerFx { key: number; src?: string; row?: number; fps?: number; tint?: string | null; pixel?: { id: string; color: number | null }; badge?: { icon: string; text: string; tone: 'up' | 'down' } }

/** Um item do menu do botão direito (carta da mão ou token). */
export interface MenuItem { id: string; label: string; icon: string; disabled?: boolean; danger?: boolean; hint?: string }
export type MenuTarget = { kind: 'hand'; index: number; x: number; y: number } | { kind: 'token'; id: number; x: number; y: number }

export interface LogEntry { id: number; text: string; kind: 'turn' | 'mine' | 'theirs' | 'combat' | 'effect' | 'end' }

const REASONS: Record<string, string> = {
  match_over: 'A partida acabou.',
  not_your_turn: 'Não é a sua vez.',
  must_draw_opening_hand: 'Compre a mão inicial primeiro.',
  must_draw_first: 'Compre uma carta antes de agir (D).',
  already_drew_this_turn: 'Você já comprou neste turno.',
  must_discard: 'Mão cheia: descarte até ficar com 6 cartas.',
  deck_empty: 'O baralho acabou.',
  card_not_in_hand: 'Essa carta não está na mão.',
  out_of_bounds: 'Fora do tabuleiro.',
  outside_deployment_zone: 'Invoque do seu lado, até a fileira da sua criatura mais avançada.',
  threatened_cell: 'Não dá para invocar na área de ameaça de um Ameaçador inimigo.',
  cell_occupied: 'Casa ocupada.',
  card_has_no_ritual: 'Essa criatura não tem Ritual.',
  not_enough_hp: 'Vida insuficiente para o Ritual.',
  not_enough_exp: 'EXP insuficiente.',
  not_enough_elemental_energy: 'Energia Elemental insuficiente.',
  spell_out_of_range: 'Fora do alcance da magia.',
  creature_not_found: 'Criatura não encontrada.',
  not_your_creature: 'Essa criatura não é sua.',
  wrong_creature_class: 'Classe de criatura errada para esta carta.',
  no_creature_to_equip: 'Você precisa de uma criatura em campo.',
  creature_cannot_move: 'Essa criatura não pode se mover agora.',
  unreachable: 'Fora do alcance de movimento.',
  frightened: 'Amedrontada: não pode se aproximar da origem do medo.',
  charmed: 'Encantada: não ataca quem a encantou.',
  creature_cannot_act: 'Essa criatura não pode agir agora.',
  cannot_attack_ally: 'Não dá para atacar um aliado.',
  target_not_targetable: 'Esse alvo está escondido.',
  must_attack_defender: 'Um Defensor inimigo precisa ser atacado primeiro.',
  out_of_range: 'Fora de alcance.',
  no_activatable_effect: 'Nada para ativar.',
  awaiting_target: 'Escolha o alvo do efeito.',
}
export const reasonText = (r: string) => REASONS[r] ?? r

export class MatchController {
  manager: MatchManager
  /** Muda a cada ação aceita: a interface relê o estado do motor quando ele muda. */
  version = shallowRef(0)
  ui = reactive({
    mode: 'idle' as Mode,
    handIndex: -1,
    creatureId: 0,
    hover: null as Cell | null,
    inspect: null as { kind: 'card'; id: string } | { kind: 'creature'; id: number } | null,
    toast: '',
    autoDraw: settings.autoDraw,
    /** Ritual: a próxima invocação paga o Nível com vida. */
    payWithHp: false,
    busy: false,
    /** O tabuleiro está tocando animações: ações esperam a fila esvaziar. */
    animating: false,
    /** Carta em destaque na tela (Splash Art), por um instante. */
    entrance: null as { cardId: string; splash: string; key: number } | null,
    /** A carta invocada apresentada no centro da tela (no desenho da mão), antes da Splash Art. */
    presenting: null as { cardId: string; key: number } | null,
    /** Criatura sob o cursor, em px da tela (a ficha de atributos aparece ali). */
    hoverTip: null as HoverTip | null,
    /** Menu do botão direito aberto (carta da mão ou token). */
    menu: null as MenuTarget | null,
    /** O que toca no avatar de cada invocador agora (golpe, cura): a folha e a marca. */
    summonerFx: { 0: null, 1: null } as Record<number, SummonerFx | null>,
    /**
     * Vida e DEF mostradas enquanto as animações tocam: o motor já aplicou o dano, mas o painel e a
     * ficha só mudam quando a animação do golpe/dano acaba (o tabuleiro atualiza estes valores).
     */
    hpShown: {} as Record<number, number>,
    defShown: {} as Record<number, number>,
    /** Alvo Único com mais de um alvo: as casas já escolhidas (uma por criatura), antes de confirmar. */
    picks: [] as Cell[],
  })
  log = reactive<LogEntry[]>([])
  /** Eventos novos para o tabuleiro animar (dano, morte...). */
  pendingFx: MatchEvent[] = []
  private names = new Map<number, string>()
  private logId = 0
  private toastTimer: ReturnType<typeof setTimeout> | null = null

  human: number
  /** Quem joga pelo oponente (IA no Worker). */
  opponentAI: OpponentClient
  private disposed = false

  /**
   * `hold`: a partida já começou no motor (iniciativa rolada, mão a comprar), mas nada anda — nem a
   * compra automática nem a IA — até `release()` (a tela de versus acaba).
   */
  constructor(public setup: MatchSetup, hold = false) {
    this.human = setup.human
    this.manager = new MatchManager(CARDS, setup.seed)
    this.manager.triggers.interactiveSeats = [setup.human]
    this.opponentAI = new OpponentClient(setup)
    const r = this.manager.startMatch(setup.decks[0], setup.decks[1], setup.names, setup.skills, setup.extras ?? null)
    this.absorb(r.events)
    this.held = hold
    if (!hold) this.afterAction()
  }

  /** A partida espera a tela de versus. */
  held = false
  /** A tela de versus acabou: a partida anda. */
  release(): void {
    if (!this.held) return
    this.held = false
    this.afterAction()
  }

  /** O tabuleiro avisa quando a fila de animações esvazia (MatchView liga isto à cena). */
  animationIdle: (() => Promise<void>) | null = null
  private waitAnimations(): Promise<void> { return this.animationIdle?.() ?? Promise.resolve() }

  /** Recompensas já gravadas no progresso (uma vez, quando a partida acaba). */
  rewards: MatchRewards | null = null

  /** Placar do jogador humano, quando a partida acaba. */
  score(): MatchScore | null {
    return this.rewards ?? (this.state.isOver() ? evaluateScore(this.state, this.human) : null)
  }

  private settle(): void {
    if (this.rewards || !this.state.isOver()) return
    this.rewards = settleMatch(useProgress(), this.state, this.human, this.setup.decks[this.opponent], new Rng(this.setup.seed ^ 0x2545f491), this.setup.rewardRules)
  }

  dispose(): void {
    this.disposed = true
    this.opponentAI.dispose()
  }

  get state() { return this.manager.state }
  get opponent() { return 1 - this.human }
  card(id: string): CardData | null { return CARDS.get(id) }
  isMyTurn(): boolean { return this.state.activePlayer === this.human && !this.state.isOver() }
  me() { return this.state.getPlayer(this.human) }
  them() { return this.state.getPlayer(this.opponent) }

  // --- ações --------------------------------------------------------------------------

  submit(action: MatchAction): ActionResult {
    if (this.disposed) return { ok: false, reason: 'match_over', events: [] }
    const r = this.manager.submit(action)
    if (!r.ok) this.toast(reasonText(r.reason))
    else {
      this.opponentAI.observe(action)
      this.absorb(r.events)
    }
    this.afterAction()
    return r
  }

  private absorb(events: MatchEvent[]): void {
    for (const e of events) {
      if (e.type === Ev.CREATURE_SUMMONED) this.names.set(e.data.creature_id, this.card(e.data.card_id)?.display_name ?? '?')
      this.pendingFx.push(e)
      const line = this.describe(e)
      if (line) this.log.unshift({ id: ++this.logId, ...line })
    }
    if (this.log.length > 120) this.log.splice(120)
    soundsFor(events, this.human)
    this.entranceFor(events)
    this.version.value++
  }

  /**
   * Entrada de carta (match_controller.gd): uma carta com Splash Art, tema ou voz aparece em tela
   * cheia por um instante, com a voz e o tema por cima da música da partida.
   */
  private entranceFor(events: MatchEvent[]): void {
    for (const e of events) {
      if (e.type !== Ev.CREATURE_SUMMONED && e.type !== Ev.CARD_PLAYED) continue
      if (e.data.object) continue
      const card = this.card(e.data.card_id) as (CardData & { voice?: string | null; theme?: string | null }) | null
      if (!card || (e.type === Ev.CARD_PLAYED && isCreature(card))) continue
      const summoned = e.type === Ev.CREATURE_SUMMONED
      const splash = (wiki.byId as Record<string, any>)[card.id]?.splash ?? ''
      if (!summoned && !splash && !card.voice && !card.theme) continue
      // em fila: uma carta de cada vez; o tabuleiro espera a entrada dela acabar (isEntering)
      this.entering.set(card.id, (this.entering.get(card.id) ?? 0) + 1)
      this.entranceChain = this.entranceChain
        .then(async () => {
          // criatura invocada (de qualquer invocador): primeiro a carta no centro da tela, com o inspetor nela
          if (summoned && CONFIG.ui_card_present_summon) await this.presentCard(card.id)
          if (splash && settings.splashEntrance) {
            this.ui.entrance = { cardId: card.id, splash, key: ++this.logId }
            playEventSound('splash')
          }
          playVoice(card.voice)
          playTheme(card.theme)
          if (splash && settings.splashEntrance) {
            await new Promise(r => setTimeout(r, CONFIG.ui_entrance))
            if (this.ui.entrance?.cardId === card.id) this.ui.entrance = null
          }
        })
        .catch(() => {})
        .finally(() => {
          const n = (this.entering.get(card.id) ?? 1) - 1
          if (n > 0) this.entering.set(card.id, n); else this.entering.delete(card.id)
        })
    }
  }

  private entranceChain: Promise<void> = Promise.resolve()
  private entering = new Map<string, number>()
  /** Esta carta ainda está entrando (apresentação ou Splash Art): o tabuleiro espera. */
  isEntering(cardId: string): boolean { return (this.entering.get(cardId) ?? 0) > 0 }

  /** A carta no centro da tela, no desenho da mão, por um instante; o inspetor mostra os detalhes dela. */
  async presentCard(cardId: string): Promise<void> {
    if (CONFIG.ui_card_present <= 0) return
    const before = this.ui.inspect
    this.ui.presenting = { cardId, key: ++this.logId }
    playEventSound('card')
    this.ui.inspect = { kind: 'card', id: cardId }
    await new Promise(r => setTimeout(r, CONFIG.ui_card_present))
    this.ui.presenting = null
    // o inspetor volta ao que mostrava (se ninguém escolheu outra coisa no meio)
    if (this.ui.inspect?.kind === 'card' && this.ui.inspect.id === cardId) this.ui.inspect = before
  }

  /** Depois de cada ação: modo de mira, compras automáticas, vez do oponente. */
  private afterAction(): void {
    if (this.held) return
    const choice = this.manager.pendingTargetChoice()
    if (choice && choice.owner === this.human) {
      if (this.ui.mode !== 'choose') this.ui.picks = []
      this.ui.mode = 'choose'
      return
    }
    this.ui.picks = []
    if (this.ui.mode === 'choose') this.ui.mode = 'idle'
    if (this.state.isOver()) { this.settle(); this.clearSelection(); return }
    if (this.isMyTurn()) {
      // A mão inicial vem sozinha; a compra do turno também, se a opção estiver ligada.
      if (this.manager.isDealingOpeningHand(this.human)) { this.later(() => this.submit(Action.draw(this.human)), CONFIG.ui_opening_draw_delay); return }
      if (this.ui.autoDraw && !this.me().hasDrawnThisTurn && this.me().deck.length) { this.later(() => this.submit(Action.draw(this.human)), CONFIG.ui_auto_draw_delay); return }
    } else {
      this.later(() => this.opponentStep(), settings.opponentDelay)
    }
  }

  private later(fn: () => void, ms: number): void {
    this.ui.busy = true
    setTimeout(() => { this.ui.busy = false; if (!this.state.isOver() && !this.disposed) fn() }, ms)
  }

  /** Um passo do oponente: a IA pensa no Worker, a partida real confere e aplica. */
  private async opponentStep(): Promise<void> {
    const i = this.opponent
    if (this.state.activePlayer !== i || this.state.isOver() || this.disposed) return
    this.ui.busy = true
    // nada começa antes de a animação anterior acabar
    await this.waitAnimations()
    if (this.disposed) return
    let action = await this.opponentAI.think(this.state)
    if (this.disposed) return
    if (!action) action = this.opponentAI.fallback(this.state)
    this.ui.busy = false
    if (!action) return
    const r = this.manager.submit(action)
    if (r.ok) {
      this.opponentAI.observe(action)
      this.absorb(r.events)
      this.afterAction()
      return
    }
    // O espelho do Worker saiu de sincronia: a IA local assume e o turno continua.
    const local = this.opponentAI.fallback(this.state)
    this.submit(local ?? Action.endTurn(i))
  }

  draw(): void { if (this.isMyTurn() && !this.ui.animating) this.submit(Action.draw(this.human)) }
  endTurn(): void { if (this.isMyTurn() && !this.ui.animating) { this.clearSelection(); this.submit(Action.endTurn(this.human)) } }

  toast(text: string): void {
    this.ui.toast = text
    if (this.toastTimer) clearTimeout(this.toastTimer)
    this.toastTimer = setTimeout(() => { this.ui.toast = '' }, CONFIG.ui_toast)
  }

  // --- seleção ------------------------------------------------------------------------

  /** A câmera mostra o tabuleiro inteiro enquanto uma carta é jogada ou um efeito pede alvo. */
  wantsWideView(): boolean {
    return ['summon', 'spell', 'attach', 'play', 'choose', 'move', 'attack'].includes(this.ui.mode)
  }

  /**
   * Alvo Único com mais de um alvo (max_targets ≠ 1), na mira pedida pelo motor ou numa magia:
   * quantos alvos podem ser escolhidos (Infinity = todos os que quiser). null = um clique só.
   */
  pickLimit(): number | null {
    const p = this.ui.mode === 'choose' ? this.manager.pendingTargetChoice()?.pattern ?? null
      : this.ui.mode === 'spell' ? (this.selectedHandCard() as any)?.special_effect?.pattern ?? null : null
    if (!p || p.shape !== TargetShape.SINGLE || p.max_targets === 1 || p.max_targets === 0) return null
    return p.max_targets < 0 ? Infinity : p.max_targets
  }

  /** O efeito em mira é Cumulativo (o mesmo alvo pode ser escolhido de novo)? */
  pickCumulative(): boolean {
    const def = this.ui.mode === 'choose' ? this.card(this.manager.pendingTargetChoice()?.cardId ?? '')?.special_effect
      : this.ui.mode === 'spell' ? this.selectedHandCard()?.special_effect : null
    return !!def?.cumulative
  }

  /** Desfaz a última escolha (Backspace). */
  undoPick(): void {
    if (!this.ui.picks.length) return
    this.ui.picks.pop()
    this.version.value++
  }

  /**
   * O invocador deste lado pode ser escolhido como alvo agora? (Alvo Único que pode atingir o
   * invocador: na mira pedida pelo motor, ele está entre as opções; numa magia, o lado bate e está
   * ao alcance.) O avatar dele fica destacado e aceita o clique.
   */
  summonerTargetable(seat: number): boolean {
    void this.version.value
    if (this.ui.mode === 'choose') {
      const choice = this.manager.pendingTargetChoice()
      return !!choice && choice.owner === this.human && choice.cells.some(c => summonerOfCell(c) === seat)
    }
    if (this.ui.mode !== 'spell') return false
    const p = (this.selectedHandCard() as any)?.special_effect?.pattern ?? null
    return p?.shape === TargetShape.SINGLE && summonerAllowed(p, seat, this.human) && spellAimInRange(p, this.human, summonerCell(seat))
  }

  /** Quantas vezes o invocador deste lado já foi escolhido (Alvo Único com mais de um alvo). */
  summonerPicks(seat: number): number { void this.version.value; return this.ui.picks.filter(c => summonerOfCell(c) === seat).length }

  /** Clique no avatar de um invocador (o sprite no painel): escolhe ele como alvo. */
  clickSummoner(seat: number): void {
    if (!this.summonerTargetable(seat)) return
    playEventSound('select')
    const cell = summonerCell(seat)
    if (this.pickLimit() !== null) { this.togglePick(cell); return }
    if (this.ui.mode === 'choose') { this.submit(Action.chooseTarget(this.human, cell)); return }
    const card = this.selectedHandCard()
    if (this.ui.mode === 'spell' && card) {
      const facing = this.human === 0 ? { x: 0, y: -1 } : { x: 0, y: 1 }
      const r = this.submit(Action.playCard(this.human, card.id, cell, { aimDirection: facing }))
      if (r.ok) this.clearSelection()
    }
  }

  /** Uma casa pode ser escolhida como alvo agora? (a mira pedida, ou criatura visível ao alcance da magia) */
  private canPick(cell: Cell): boolean {
    const who = summonerOfCell(cell)
    if (who >= 0) return this.summonerTargetable(who)
    if (this.ui.mode === 'choose') return !!this.manager.pendingTargetChoice()?.cells.some(c => c.x === cell.x && c.y === cell.y)
    const p = (this.selectedHandCard() as any)?.special_effect?.pattern ?? null
    const c = this.state.getCreatureAt(cell)
    return !!c && c.canBeTargetedBy(this.human) && spellAimInRange(p, this.human, cell)
  }

  /** Marca ou desmarca o alvo da casa (uma vez por criatura); chegando ao limite, já confirma. */
  togglePick(cell: Cell): void {
    const limit = this.pickLimit()
    if (limit === null) return
    if (!this.canPick(cell)) { this.toast(this.ui.mode === 'spell' ? 'Escolha uma criatura ao alcance.' : 'Escolha uma casa amarela.'); return }
    const who = this.state.getCreatureAt(cell)
    const same = (c: Cell) => (who ? this.state.getCreatureAt(c) === who : c.x === cell.x && c.y === cell.y)
    // Cumulativo: clicar de novo no mesmo alvo soma outro golpe (Backspace desfaz); senão, desmarca
    const i = this.pickCumulative() ? -1 : this.ui.picks.findIndex(same)
    if (i >= 0) this.ui.picks.splice(i, 1)
    else this.ui.picks.push({ ...cell })
    this.version.value++
    if (this.ui.picks.length >= limit) this.confirmPicks()
  }

  /** Lança com os alvos escolhidos. */
  confirmPicks(): void {
    // casas simples (ui.picks é reativo): a ação vai para o Worker da IA
    const picks = this.ui.picks.map(c => ({ x: c.x, y: c.y }))
    if (!picks.length) return
    if (this.ui.mode === 'choose') {
      const r = this.submit(Action.chooseTarget(this.human, picks[0], picks))
      if (r.ok) this.ui.picks = []
      return
    }
    const card = this.selectedHandCard()
    if (this.ui.mode === 'spell' && card) {
      const facing = this.human === 0 ? { x: 0, y: -1 } : { x: 0, y: 1 }
      const r = this.submit(Action.playCard(this.human, card.id, picks[0], { cells: picks, aimDirection: facing }))
      if (r.ok) this.clearSelection()
    }
  }

  clearSelection(): void {
    this.ui.menu = null
    this.ui.inspect = null
    this.ui.handIndex = -1
    this.ui.creatureId = 0
    this.ui.payWithHp = false
    this.ui.picks = []
    // Uma mira pedida pelo motor não pode ser cancelada pela interface: a partida esperaria por ela.
    const choice = this.manager.pendingTargetChoice()
    this.ui.mode = choice && choice.owner === this.human ? 'choose' : 'idle'
  }

  selectedHandCard(): CardData | null {
    const id = this.me().hand[this.ui.handIndex]
    return id ? this.card(id) : null
  }

  selectedCreature(): CreatureInstance | null {
    return this.ui.creatureId ? this.state.getCreature(this.ui.creatureId) : null
  }

  canPlay(card: CardData): boolean {
    return this.isMyTurn() && this.me().hasDrawnThisTurn && this.manager.canPlay(this.human, card)
  }

  /**
   * Clique numa carta da mão: escolhe e mostra no inspetor. Um segundo clique na carta já escolhida
   * abre o menu de ações, como o botão direito.
   */
  pickHand(index: number, at?: { x: number; y: number }): void {
    if (this.ui.mode === 'choose') return
    const id = this.me().hand[index]
    const card = id ? this.card(id) : null
    if (!card) return
    if (this.ui.handIndex === index && this.ui.mode === 'idle') {
      if (this.ui.menu) { this.ui.menu = null; return }
      if (at && this.isMyTurn()) { this.openHandMenu(index, at.x, at.y); return }
      this.clearSelection()
      return
    }
    this.clearSelection()
    this.ui.inspect = { kind: 'card', id: card.id }
    this.ui.handIndex = index
  }

  // --- menu do botão direito -----------------------------------------------------------

  /** Botão direito numa carta da mão: escolhe a carta e abre o menu dela. */
  openHandMenu(index: number, x: number, y: number): void {
    if (this.ui.mode === 'choose') return
    const id = this.me().hand[index]
    if (!id) return
    this.clearSelection()
    this.ui.inspect = { kind: 'card', id }
    this.ui.handIndex = index
    if (this.isMyTurn()) this.ui.menu = { kind: 'hand', index, x, y }
  }

  /** Botão direito num token: o seu, na sua vez, abre o menu; o resto só é inspecionado. */
  openTokenMenu(cell: Cell, x: number, y: number): void {
    if (this.ui.mode === 'choose') return
    const c = this.state.getCreatureAt(cell)
    if (!c) { this.clearSelection(); return }
    this.clearSelection()
    this.ui.inspect = { kind: 'creature', id: c.instanceId }
    if (c.ownerIndex !== this.human || !this.isMyTurn()) return
    this.ui.mode = 'creature'
    this.ui.creatureId = c.instanceId
    this.ui.menu = { kind: 'token', id: c.instanceId, x, y }
  }

  closeMenu(): void { this.ui.menu = null }

  /** O que jogar uma carta da mão faz, pelo tipo. */
  playLabelFor(card: CardData): { label: string; icon: string } {
    switch (cardType(card)) {
      case CardType.CREATURE: return { label: 'Invocar', icon: 'Invocar' }
      case CardType.SPELL: return { label: 'Lançar', icon: 'Magia' }
      case CardType.EQUIPMENT: return { label: 'Equipar', icon: 'Equipamento' }
      case CardType.ABILITY: return { label: 'Ensinar', icon: 'Habilidade' }
      case CardType.SCENARIO: return { label: 'Pôr cenário', icon: 'Cenário' }
      default: return { label: 'Aceitar missão', icon: 'Missão' }
    }
  }

  menuItems(): MenuItem[] {
    void this.version.value
    const m = this.ui.menu
    if (!m) return []
    if (m.kind === 'hand') {
      const card = this.selectedHandCard()
      if (!card) return []
      const play = this.playLabelFor(card)
      const blocked = !this.canPlay(card)
      const items: MenuItem[] = [{ id: 'play', ...play, disabled: blocked, hint: blocked ? this.whyNot() : '' }]
      if (isCreature(card) && printedClassEffects(card).includes(ClassEffect.RITUAL)) {
        items.push({ id: 'ritual', label: 'Ritual', icon: 'Ritual', hint: 'Paga o Nível com vida em vez de EXP' })
      }
      items.push({ id: 'discard', label: 'Descartar', icon: 'Cemitério' }, { id: 'cancel', label: 'Cancelar', icon: 'Cancelar' })
      return items
    }
    const c = this.state.getCreature(m.id)
    if (!c) return []
    const moves = c.canMove() && this.manager.getLegalMoves(c.instanceId).length > 0
    // por que não dá: acabou de chegar, condição que prende, ou já usou a ação do turno
    const fresh = c.summonedThisTurn && !c.hasClassEffect(ClassEffect.INITIATIVE)
    const why = (used: string) => (fresh ? 'Acabou de ser invocada' : used)
    return [
      { id: 'move', label: 'Mover', icon: 'Mover', disabled: !moves, hint: moves ? '' : why('Sem movimento neste turno') },
      { id: 'attack', label: 'Atacar', icon: 'Atacar', disabled: !this.attackTargets(c).length, hint: this.attackTargets(c).length ? '' : (c.canAttack() ? 'Nenhum inimigo ao alcance' : why('Já agiu neste turno')) },
      { id: 'direct', label: 'Ataque Direto', icon: 'Atacar', danger: true, disabled: !this.canReachSummoner(), hint: this.canReachSummoner() ? '' : c.canAttack() ? 'O invocador está fora do alcance' : why('Já agiu neste turno') },
      { id: 'cancel', label: 'Cancelar', icon: 'Cancelar' },
    ]
  }

  /** Por que a carta não pode ser jogada agora (o menu mostra o item apagado com o motivo). */
  private whyNot(): string {
    if (!this.isMyTurn()) return REASONS.not_your_turn
    if (!this.me().hasDrawnThisTurn) return REASONS.must_draw_first
    return 'Sem EXP ou energia suficiente'
  }

  chooseMenu(id: string): void {
    const m = this.ui.menu
    this.ui.menu = null
    if (!m) return
    if (id === 'cancel') { this.clearSelection(); return }
    if (m.kind === 'hand') {
      const card = this.selectedHandCard()
      if (!card) return
      if (id === 'discard') { this.discardSelected(); return }
      if (id === 'ritual') { this.ui.payWithHp = true; this.ui.mode = 'summon'; return }
      switch (cardType(card)) {
        case CardType.CREATURE: this.ui.mode = 'summon'; break
        case CardType.SPELL: this.ui.mode = 'spell'; break
        case CardType.EQUIPMENT: case CardType.ABILITY: this.ui.mode = 'attach'; break
        default: this.playSelected()
      }
      return
    }
    if (id === 'move') this.ui.mode = 'move'
    else if (id === 'attack') this.ui.mode = 'attack'
    else if (id === 'direct') this.attackSummoner()
  }

  /** Inimigos que a criatura pode atacar agora. */
  attackTargets(me: CreatureInstance): CreatureInstance[] {
    if (!me.canAttack()) return []
    return [...this.state.getCreatures(this.opponent), ...this.state.getObjects()].filter(enemy => {
      if (!enemy.canBeAttacked()) return false
      const d = footprintReach(me.getFootprint(), enemy.getFootprint())
      return d >= 0 && d <= me.getAttackRange()
    })
  }

  /** Cenários e missões: sem alvo. */
  playSelected(payWithHp = false): void {
    const card = this.selectedHandCard()
    if (!card) return
    const r = this.submit(Action.playCard(this.human, card.id, { x: 0, y: 0 }, { payWithHp }))
    if (r.ok) this.clearSelection()
  }

  discardSelected(): void {
    const card = this.selectedHandCard()
    if (!card) return
    const r = this.submit(Action.discard(this.human, card.id))
    if (r.ok) this.clearSelection()
  }

  attackSummoner(): void {
    const c = this.selectedCreature()
    if (!c) return
    const r = this.submit(Action.attackSummoner(this.human, c.instanceId, this.opponent))
    if (r.ok) this.clearSelection()
  }

  activateSelected(): void {
    const c = this.selectedCreature()
    if (!c) return
    this.submit(Action.activate(this.human, c.instanceId, c.anchor))
  }

  canReachSummoner(): boolean {
    const c = this.selectedCreature()
    return !!c && c.canAttack() && this.manager.canReachSummoner(c, this.opponent)
  }

  /** Clique numa casa do tabuleiro (`at`: o ponteiro na tela, para o menu do segundo clique). */
  clickCell(cell: Cell, at?: { x: number; y: number }): void {
    if (!isInside(cell)) return
    const occupant = this.state.getCreatureAt(cell)
    // clicar num token ou numa casa do tabuleiro: o som de seleção
    playEventSound('select')
    const mode = this.ui.mode
    // segundo clique no token já escolhido: o menu de ações, como o botão direito
    if (mode === 'creature' && occupant && occupant.instanceId === this.ui.creatureId && at) {
      if (this.ui.menu) { this.ui.menu = null; return }
      this.openTokenMenu(cell, at.x, at.y)
      return
    }

    if ((mode === 'choose' || mode === 'spell') && this.pickLimit() !== null) { this.togglePick(cell); return }
    if (mode === 'choose') {
      this.submit(Action.chooseTarget(this.human, cell))
      return
    }
    const card = this.selectedHandCard()
    if (mode === 'summon' && card) {
      const anchor = isCreature(card) ? this.anchorFor(cell, this.manager.extentOf(card), this.manager.getDeploymentCells(this.human, this.manager.extentOf(card))) ?? cell : cell
      const r = this.submit(Action.playCard(this.human, card.id, anchor, { payWithHp: this.ui.payWithHp }))
      if (r.ok) this.clearSelection()
      return
    }
    if (mode === 'spell' && card) {
      // Linha/Cone de magia: aponta "para a frente" do jogador.
      const facing = this.human === 0 ? { x: 0, y: -1 } : { x: 0, y: 1 }
      const r = this.submit(Action.playCard(this.human, card.id, cell, { aimDirection: facing }))
      if (r.ok) this.clearSelection()
      return
    }
    if (mode === 'attach' && card) {
      if (occupant && occupant.ownerIndex === this.human) {
        const r = this.submit(Action.playCard(this.human, card.id, cell, { creatureId: occupant.instanceId }))
        if (r.ok) this.clearSelection()
      } else this.toast('Escolha uma criatura sua.')
      return
    }
    const me = this.selectedCreature()
    if (mode === 'attack' && me) {
      if (occupant && occupant.ownerIndex !== this.human) {
        const r = this.submit(Action.attack(this.human, me.instanceId, occupant.instanceId))
        if (r.ok) this.selectOnly(me)
        return
      }
      this.selectOnly(me)
      return
    }
    if (mode === 'move' && me) {
      const anchor = this.moveAnchorAt(cell, me)
      if (anchor && (!occupant || occupant.instanceId === me.instanceId) && this.isMyTurn()) {
        const r = this.submit(Action.move(this.human, me.instanceId, anchor))
        if (r.ok) this.selectOnly(me)
        return
      }
      this.selectOnly(me)
      return
    }
    // clique esquerdo: escolher uma criatura e mostrar (as ações ficam no botão direito)
    if (occupant) {
      this.clearSelection()
      this.ui.inspect = { kind: 'creature', id: occupant.instanceId }
      if (occupant.ownerIndex === this.human && this.isMyTurn()) {
        this.ui.mode = 'creature'
        this.ui.creatureId = occupant.instanceId
      }
      return
    }
    this.clearSelection()
  }

  /** Depois de mover ou atacar, a criatura continua escolhida (para a próxima ação no menu). */
  private selectOnly(c: CreatureInstance): void {
    this.ui.menu = null
    this.ui.mode = c.isAlive() ? 'creature' : 'idle'
    this.ui.creatureId = c.isAlive() ? c.instanceId : 0
    this.ui.inspect = c.isAlive() ? { kind: 'creature', id: c.instanceId } : null
  }

  // --- realces ------------------------------------------------------------------------

  /**
   * A âncora (canto de cima à esquerda) para um corpo de `extent` casas com o cursor em `cell`: entre
   * as permitidas cujo corpo cobre a casa, a que deixa o meio do corpo mais perto do cursor. Num 1x1,
   * é a própria casa (se permitida).
   */
  anchorFor(cell: Cell, extent: number, legal: Cell[]): Cell | null {
    let best: Cell | null = null, bestD = Infinity
    for (const a of legal) {
      if (cell.x < a.x || cell.y < a.y || cell.x >= a.x + extent || cell.y >= a.y + extent) continue
      const d = (a.x + (extent - 1) / 2 - cell.x) ** 2 + (a.y + (extent - 1) / 2 - cell.y) ** 2
      if (d < bestD || (d === bestD && best && (a.y < best.y || (a.y === best.y && a.x < best.x)))) { best = a; bestD = d }
    }
    return best
  }

  /** Para onde a criatura vai com o cursor nesta casa (o corpo inteiro, centrado no cursor). */
  moveAnchorAt(cell: Cell, me: CreatureInstance): Cell | null {
    return this.anchorFor(cell, me.getExtent(), this.manager.getLegalMoves(me.instanceId))
  }

  /**
   * O cursor no tabuleiro: ao mover ou invocar uma criatura grande, ele tem o tamanho do corpo dela
   * (onde ela ficaria); fora disso, a casa sob o mouse.
   */
  hoverArea(): { x: number; y: number; extent: number; ok: boolean } | null {
    const hover = this.ui.hover
    if (!hover) return null
    const mode = this.ui.mode
    const me = this.selectedCreature()
    if (mode === 'move' && me) {
      const a = this.moveAnchorAt(hover, me)
      return a ? { ...a, extent: me.getExtent(), ok: true } : { ...hover, extent: 1, ok: false }
    }
    const card = this.selectedHandCard()
    if (mode === 'summon' && isCreature(card)) {
      const ext = this.manager.extentOf(card)
      const a = this.anchorFor(hover, ext, this.manager.getDeploymentCells(this.human, ext))
      return a ? { ...a, extent: ext, ok: true } : { ...hover, extent: 1, ok: false }
    }
    return { ...hover, extent: 1, ok: true }
  }

  /** Casas a pintar no tabuleiro conforme o modo. */
  highlights(): Map<number, Highlight> {
    void this.version.value
    const out = new Map<number, Highlight>()
    const set = (c: Cell, h: Highlight) => out.set(cellKey(c), h)
    const mode = this.ui.mode
    const hover = this.ui.hover
    // alvos já escolhidos (Alvo Único com mais de um alvo): o corpo inteiro de cada um
    const markPicks = () => {
      for (const c of this.ui.picks) {
        if (!isInside(c)) continue
        const who = this.state.getCreatureAt(c)
        for (const f of who ? who.getFootprint() : [c]) set(f, 'attack')
      }
    }
    if (mode === 'choose') {
      const choice = this.manager.pendingTargetChoice()
      // a casa do invocador (fora do tabuleiro) não: o avatar dele é que destaca
      for (const c of choice?.cells ?? []) if (isInside(c)) set(c, 'choose')
      markPicks()
      // a área que sai da opção sob o cursor: a direção do cone/linha, ou o quadrado/explosão
      if (choice && hover && choice.cells.some(c => c.x === hover.x && c.y === hover.y)) {
        for (const c of cellsFor(choice.pattern, choice.origin, hover, { x: 0, y: 0 }, choice.extent)) if (isInside(c)) set(c, 'area')
      }
      return out
    }
    const card = this.selectedHandCard()
    if (mode === 'summon' && isCreature(card)) {
      for (const c of this.manager.getDeploymentCells(this.human, this.manager.extentOf(card))) set(c, 'deploy')
    } else if (mode === 'spell' && isSpell(card)) {
      const p = card.special_effect?.pattern ?? null
      // Alcance (RULE_CHANGES #21): as casas que a magia pode mirar, a partir do invocador
      const inRange = (c: { x: number; y: number }) => spellAimInRange(p, this.human, c)
      if (needsAim(p) && spellRange(p) >= 0) {
        for (let y = 0; y < HEIGHT; y++) for (let x = 0; x < WIDTH; x++) if (inRange({ x, y })) set({ x, y }, 'range')
      }
      // a criatura escondida do oponente não é marcada (nem revela onde está)
      if (needsAim(p) || p?.shape === TargetShape.ALL) {
        for (const c of this.state.getCreatures()) if (c.canBeTargetedBy(this.human)) for (const f of c.getFootprint()) if (!needsAim(p) || inRange(f)) set(f, 'aim')
      }
      // a área da magia na casa sob o cursor (Linha/Cone apontam para a frente do jogador)
      if (p && hover && needsAim(p) && p.shape !== TargetShape.SINGLE && inRange(hover)) {
        const facing = isDirectional(p) ? (this.human === 0 ? { x: 0, y: -1 } : { x: 0, y: 1 }) : { x: 0, y: 0 }
        for (const c of cellsFor(p, hover, hover, facing)) if (isInside(c)) set(c, 'area')
      }
      markPicks()
    } else if (mode === 'attach') {
      for (const c of this.state.getCreatures(this.human)) for (const f of c.getFootprint()) set(f, 'ally')
    } else if (mode === 'move') {
      const me = this.selectedCreature()
      if (me) {
        for (const t of this.manager.state.getThreatCellsFor(this.human)) set({ x: t % 1000, y: Math.floor(t / 1000) }, 'threat')
        for (const a of this.manager.getLegalMoves(me.instanceId)) for (const f of footprint(a, me.getExtent())) set(f, 'move')
      }
    } else if (mode === 'attack') {
      const me = this.selectedCreature()
      if (me) for (const enemy of this.attackTargets(me)) for (const f of enemy.getFootprint()) set(f, 'attack')
    }
    return out
  }

  // --- registro -----------------------------------------------------------------------

  /** Nome curto do oponente no registro ("Ignar, a Fornalha" → "Ignar"). */
  get foeName(): string { return (this.setup.names[this.opponent] ?? 'Oponente').split(',')[0].trim() || 'Oponente' }
  private who(p: number): string { return p === this.human ? 'Você' : this.foeName }
  private creatureName(id: number): string { return this.names.get(id) ?? 'Criatura' }

  private describe(e: MatchEvent): Omit<LogEntry, 'id'> | null {
    const d = e.data
    const mine = d.player === this.human
    const k: LogEntry['kind'] = mine ? 'mine' : 'theirs'
    switch (e.type) {
      case Ev.TURN_STARTED: return { kind: 'turn', text: `Turno ${d.turn} · ${this.who(d.player)}` }
      case Ev.CARD_DRAWN: return d.opening_hand ? null : { kind: k, text: mine ? `Você comprou ${this.card(d.card_id)?.display_name}` : `${this.foeName} comprou uma carta` }
      case Ev.CARD_PLAYED: return { kind: k, text: `${this.who(d.player)} jogou ${this.card(d.card_id)?.display_name}` }
      case Ev.CARD_DISCARDED: return { kind: k, text: `${this.who(d.player)} descartou ${this.card(d.card_id)?.display_name}` }
      case Ev.CREATURE_ATTACKED: return { kind: 'combat', text: `${this.creatureName(d.attacker_id)} atacou ${this.creatureName(d.defender_id)} (${d.damage})` }
      case Ev.CREATURE_DAMAGED: return d.amount > 0 ? { kind: 'combat', text: `${this.creatureName(d.creature_id)} sofreu ${d.amount} (DEF ${Math.max(0, d.current_def)})` } : null
      case Ev.CREATURE_HEALED: return { kind: 'effect', text: `${this.creatureName(d.creature_id)} recuperou ${d.amount}` }
      case Ev.CREATURE_DIED: return { kind: 'combat', text: d.banished ? `${this.creatureName(d.creature_id)} foi banida` : `${this.creatureName(d.creature_id)} morreu (−${d.lvl} de vida)` }
      case Ev.SUMMONER_DAMAGED: return { kind: 'combat', text: `${this.who(d.player)}: −${d.amount} de vida (${d.hp})` }
      case Ev.SUMMONER_HEALED: return { kind: 'effect', text: `${this.who(d.player)}: +${d.amount} de vida (${d.hp})` }
      case Ev.STATUS_APPLIED: return d.status ? { kind: 'effect', text: `${this.creatureName(d.creature_id)}: ${d.label}` } : null
      case Ev.EFFECT_RESOLVED: return d.name ? { kind: 'effect', text: `Efeito: ${d.name}` } : null
      case Ev.MATCH_ENDED: return { kind: 'end', text: d.winner === this.human ? 'Vitória!' : 'Derrota.' }
      default: return null
    }
  }

  isOver(): boolean { return this.state.phase === MatchPhase.ENDED }
}
