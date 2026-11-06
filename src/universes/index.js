// Universos disponíveis no HUB, na ordem do seletor.
// Para adicionar um universo: crie universes/<id>/index.js seguindo o modelo dos existentes,
// as imagens em public/img/<id>/ e o tema em universes/<id>/theme.css, e acrescente-o aqui.
import vanguarda from './vanguarda/index.js'
import desolacao from './desolacao/index.js'
import hipoteticos from './hipoteticos/index.js'

export default [vanguarda, desolacao, hipoteticos]
