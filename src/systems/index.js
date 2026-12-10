// Sistemas disponíveis no HUB, na ordem do seletor.
// Para adicionar um sistema: crie systems/<id>/index.js seguindo o modelo dos existentes,
// as imagens em public/img/<pasta>/ (ver IMG_DIR em core/sistema.js) e o tema em systems/<id>/theme.css, e acrescente-o aqui.
import vanguarda from './vanguard/index.js'
import desolacao from './desolation/index.js'
import hipoteticos from './hypotheticals/index.js'

export default [vanguarda, desolacao, hipoteticos]
