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
  /** O boneco padrão do pixelfx (1: 12x19 px, 2: 24x38 px), com os pés em (0, 0). */
  export function stockActor(k?: number): { mask: { w: number; h: number; data: Uint8Array }; pixels: Uint32Array; x: number; y: number; w: number; h: number; k: number; head: number[]; chest: number[]; eyes?: number[][] }
  export function composite(f: PixelFrame, out: Uint8ClampedArray, bg?: number | Uint32Array | null, lightK?: number): Uint8ClampedArray
}
// os efeitos, um por arquivo (pixelfx/fx/<categoria>/<nome>)
declare module 'pixelfx/fx/*' {
  export const meta: { size?: [number, number]; origin?: [number, number]; duration?: number; loop?: boolean; actor?: number; tags?: string[] }
}
