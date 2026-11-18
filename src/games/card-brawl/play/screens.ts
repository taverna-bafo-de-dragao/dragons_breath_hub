// Ajustes de tela (Mestre › Configurações › Transição): a transição pixelfx entre o início da partida,
// a tela de versus e o tabuleiro. data/screens.json é a base; o Mestre troca em memória (SCREENS).
import screensJson from '../data/screens.json'
import { createPixelFx } from './pixelfx'

export interface ScreenSettings { transition: string | null }
export const BASE_SCREENS: ScreenSettings = { transition: null, ...(screensJson as Partial<ScreenSettings>) }
export const SCREENS: ScreenSettings = { ...BASE_SCREENS }

/** As transições do pixelfx (pasta transitions). */
export const TRANSITIONS = [
  'blinds', 'burn-away', 'crt-off', 'diamond-wipe', 'glitch-wipe', 'iris', 'pixel-dissolve', 'shatter-wipe', 'slash-wipe', 'star-iris',
].map(n => ({ id: `transitions/${n}`, label: n.replace(/-/g, ' ') }))

/**
 * Toca a transição na tela inteira, por cima de tudo. As transições cobrem a tela até a metade da
 * duração e depois a descobrem: `onCover` roda nesse meio (é quando a tela de baixo troca). Sem
 * transição (ou se ela não carregar), troca na hora. Resolve quando a tela fica descoberta.
 */
export async function screenWipe(onCover: () => void, id: string | null = SCREENS.transition): Promise<void> {
  const run = id ? await createPixelFx(id, null).catch(() => null) : null
  if (!run) { onCover(); return }
  const canvas = run.canvas
  Object.assign(canvas.style, {
    position: 'fixed', inset: '0', width: '100vw', height: '100vh', zIndex: '9999', pointerEvents: 'none', imageRendering: 'pixelated',
  })
  document.body.appendChild(canvas)
  await new Promise<void>(resolve => {
    let last = performance.now(), elapsed = 0, covered = false, done = false
    const cover = () => { if (!covered) { covered = true; onCover() } }
    const finish = () => { if (done) return; done = true; cover(); resolve() }
    // aba em segundo plano (sem quadros): troca e termina pelo relógio
    const safety = setTimeout(finish, (run.duration + 1) * 1000)
    const tick = (now: number) => {
      if (done) return
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      elapsed += dt
      const ended = run.step(dt)
      if (elapsed >= run.duration * 0.5) cover()
      if (ended || elapsed >= run.duration + 0.2) { clearTimeout(safety); finish(); return }
      requestAnimationFrame(tick)
    }
    requestAnimationFrame(tick)
  })
  canvas.remove()
}
