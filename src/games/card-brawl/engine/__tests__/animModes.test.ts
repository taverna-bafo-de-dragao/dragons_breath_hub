// Tipo automático das animações pixelfx (Ataque, Área, Alvo, Projétil, Status), pelas marcas de cada efeito.
import { describe, expect, it } from 'vitest'
import { modeFromMeta } from '../../play/pixelfx'
import { meta as m0 } from 'pixelfx/fx/melee/thrust'
import { meta as m1 } from 'pixelfx/fx/melee/dagger-flurry'
import { meta as m2 } from 'pixelfx/fx/fire/fire-breath'
import { meta as m3 } from 'pixelfx/fx/ice/ice-spikes'
import { meta as m4 } from 'pixelfx/fx/projectiles/arrow'
import { meta as m5 } from 'pixelfx/fx/fire/fireball'
import { meta as m6 } from 'pixelfx/fx/status/frozen'
import { meta as m7 } from 'pixelfx/fx/status/burning'
import { meta as m8 } from 'pixelfx/fx/status/poisoned'
import { meta as m9 } from 'pixelfx/fx/impacts/hit-spark'
import { meta as m10 } from 'pixelfx/fx/explosions/plasma-explosion'

const METAS: Record<string, unknown> = {
  'melee/thrust': m0,
  'melee/dagger-flurry': m1,
  'fire/fire-breath': m2,
  'ice/ice-spikes': m3,
  'projectiles/arrow': m4,
  'fire/fireball': m5,
  'status/frozen': m6,
  'status/burning': m7,
  'status/poisoned': m8,
  'impacts/hit-spark': m9,
  'explosions/plasma-explosion': m10,
}

describe('tipo automático das animações pixelfx', () => {
  const cases: [string, string][] = [
    ['melee/thrust', 'attack'],
    ['melee/dagger-flurry', 'attack'],
    ['fire/fire-breath', 'area'],
    ['ice/ice-spikes', 'area'],
    ['projectiles/arrow', 'projectile'],
    ['fire/fireball', 'projectile'],
    ['status/frozen', 'status'],
    ['status/burning', 'status'],
    ['status/poisoned', 'status'],
    ['impacts/hit-spark', 'target'],
    ['explosions/plasma-explosion', 'target'],
  ]
  for (const [id, mode] of cases) {
    it(`${id} → ${mode}`, () => {
      expect(modeFromMeta(id, METAS[id] as never)).toBe(mode)
    })
  }
})
