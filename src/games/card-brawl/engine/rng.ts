// Gerador aleatório com semente (porte de scripts/core/rng_service.gd).
// Não reproduz as sequências do Godot (PCG32); o que importa é ser determinístico:
// mesma semente e mesmas ações → mesma partida. Algoritmo: sfc32.

export class Rng {
  seedValue: number
  private a = 0
  private b = 0
  private c = 0
  private d = 0

  /** Semente 0 = sorteia uma (e a guarda em seedValue, para a partida poder ser repetida). */
  constructor(seed = 0) {
    this.seedValue = 0
    this.setSeed(seed)
  }

  setSeed(value: number): void {
    let seed = value >>> 0
    if (seed === 0) seed = (Math.floor(Math.random() * 0xffffffff) >>> 0) || 1
    this.seedValue = seed
    // Espalha a semente nos quatro registradores e descarta o começo da sequência.
    this.a = 0x9e3779b9; this.b = 0x243f6a88; this.c = 0xb7e15162; this.d = seed
    for (let i = 0; i < 15; i++) this.nextU32()
  }

  /** Estado completo, para clonar o gerador (a IA simula com uma cópia). */
  snapshot(): [number, number, number, number, number] {
    return [this.seedValue, this.a, this.b, this.c, this.d]
  }
  restore(s: [number, number, number, number, number]): void {
    [this.seedValue, this.a, this.b, this.c, this.d] = s
  }

  private nextU32(): number {
    this.a >>>= 0; this.b >>>= 0; this.c >>>= 0; this.d >>>= 0
    const t = (this.a + this.b) | 0
    this.a = this.b ^ (this.b >>> 9)
    this.b = (this.c + (this.c << 3)) | 0
    this.c = (this.c << 21) | (this.c >>> 11)
    this.d = (this.d + 1) | 0
    const r = (t + this.d) | 0
    this.c = (this.c + r) | 0
    return r >>> 0
  }

  /** Inteiro em [from, to], incluindo as pontas. */
  randiRange(from: number, to: number): number {
    if (to < from) [from, to] = [to, from]
    const span = to - from + 1
    return from + (this.nextU32() % span)
  }

  /** Real em [0, 1). */
  randf(): number { return this.nextU32() / 4294967296 }

  rollD20(): number { return this.randiRange(1, 20) }
  roll(sides: number): number { return this.randiRange(1, Math.max(1, sides)) }

  /** Fisher-Yates no lugar, como o shuffle do Godot. */
  shuffle<T>(array: T[]): void {
    for (let i = array.length - 1; i > 0; i--) {
      const j = this.randiRange(0, i)
      const tmp = array[i]
      array[i] = array[j]
      array[j] = tmp
    }
  }
}
