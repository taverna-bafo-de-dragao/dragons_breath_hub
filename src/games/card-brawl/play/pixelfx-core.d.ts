// Tipos mínimos do núcleo do pixelfx (o pacote é JavaScript puro, sem tipos).
declare module 'pixelfx' {
  export interface PixelFrame { w: number; h: number; ox: number; oy: number; color: Uint32Array; light: Uint32Array }
  export interface PixelFxInstance {
    readonly t: number
    update(dt: number): void
    draw(frame: PixelFrame, layer?: 'back' | 'front' | 'both'): void
    stop(): void
    done(): boolean
  }
  export function createFrame(w: number, h: number, ox?: number, oy?: number): PixelFrame
  export function clearFrame(f: PixelFrame): PixelFrame
  export function createFx(mod: unknown, o?: Record<string, unknown>): PixelFxInstance
  export function composite(f: PixelFrame, out: Uint8ClampedArray, bg?: number | Uint32Array | null, lightK?: number): Uint8ClampedArray
}
