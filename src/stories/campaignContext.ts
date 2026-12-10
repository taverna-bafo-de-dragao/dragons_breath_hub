// A campanha aberta, para componentes fundos (PageIcon herda o ícone da organização pai) sem passar
// a campanha por todas as props. Quem abre uma campanha (Wiki e gerenciador) chama provideCampaign.
import { inject, provide, type InjectionKey, type Ref } from 'vue'
import type { Campaign } from './types'

const KEY: InjectionKey<Ref<Campaign | null>> = Symbol('campanhas-campanha')
export const provideCampaign = (c: Ref<Campaign | null>) => provide(KEY, c)
export const useCampaign = () => inject(KEY, null)
