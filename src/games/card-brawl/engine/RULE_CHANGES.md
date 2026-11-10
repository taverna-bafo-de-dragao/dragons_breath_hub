# Mudanças de regra em relação ao jogo Godot

O motor Web é um porte fiel do Godot (`scripts/core`, `scripts/effects`, `scripts/status`). As exceções estão listadas abaixo: são comportamentos do Godot que contradiziam o texto da carta, a intenção dos testes originais, ou simplesmente não faziam nada. Cada item tem testes em `__tests__/ruleChanges.test.ts` (o item 11, em `__tests__/ai.test.ts`), e o item 1 também em `__tests__/effectPipeline.test.ts`.

| # | Regra | Godot | Web |
|---|---|---|---|
| 1 | **Mira informada** | Uma mira informada (a casa onde a magia foi lançada, o atacante na Evasão, o alvo do Grito de Guerra) era descartada. O motor escolhia sozinho, entre as casas perto da criatura, a que pegava mais alvos, e pedia de novo a mira a quem já tinha mirado. Os testes originais de Explosão mirada, Evasão e Pastor sem mira falhavam por isso. | A mira informada é usada como veio. Sem mira, um lugar controlado por gente é perguntado. Os demais usam o padrão da forma (Linha sem mira aponta para o norte; Alvo Único sem mira cai na própria casa). |
| 2 | **Banir** | Caía no mesmo caminho de Destruir: cobrava do invocador a vida igual ao Nível e disparava Sacrifício. | Expulsa do campo de verdade, sem perda de vida, sem Sacrifício e sem ir para o cemitério. |
| 3 | **"Ataques causam dano de X"** | Nunca acabava. | Vindo de um equipamento, dura enquanto ele estiver na criatura (some se o equipamento sair, por Desintegrado ou Polimorfia). Vindo de magia ou habilidade, dura 2 turnos do dono. |
| 4 | **Habilidades persistentes** | Só resolviam uma vez, ao serem aprendidas. Depois os ativadores não as ouviam, e "Ativar" pegava a primeira habilidade com efeito, fosse qual fosse o ativador. 125 das 155 habilidades são persistentes. | Ouvem os ativadores e irradiam aura, como os equipamentos. "Ativar" só usa efeitos de ativação manual. |
| 5 | **Encantado, Amedrontado, Medo e Voo** | Não tinham efeito: as regras existiam só no texto. | **Encantado:** não ataca quem o encantou. **Amedrontado** e **Medo:** não chega mais perto da origem enquanto ela estiver em campo. **Voo:** passa por cima de criaturas no caminho, mas não pousa em casa ocupada. |
| 6 | **Controle Mental** | Não tinha efeito. | A criatura passa para o invocador que aplicou a condição e chega sem poder agir naquele turno. Volta ao dono quando a condição expira ou é removida. |
| 7 | **Perfurado** | Reduzia a VEL o tempo todo, inclusive para filtros e para a exibição. | Só pesa ao se mover, como diz o texto: a VEL fica igual, e a criatura anda uma casa a menos. |
| 8 | **Missões com elemento exigido** | `restrict_to_element` era ignorado. Nenhuma missão atual usa isso. | Só contam criaturas invocadas, vítimas, atacantes ou magias do elemento exigido. |
| 9 | **Clone de criatura** (usado pela IA para simular lances) | Perdia o elemento alterado e o elemento de ataque. | Copia tudo, inclusive os campos novos dos itens 3 e 6. |
| 10 | **Cura do invocador** | O teto era sempre 20, mesmo com a Vitalidade elevando a vida inicial. | O teto é a vida máxima do invocador: 20, ou mais com a Vitalidade. |
| 11 | **Coleções dos oponentes** (dados) | Os perfis apontavam para a numeração antiga das coleções: "Ignar, a Fornalha" pedia Humanoides em vez de Fogo, e 10 dos 29 oponentes não tinham carta nenhuma (os testes de perfil falhavam). As coleções de classe (Marcial, Especialista, Conjurador, Guardião) não tinham cartas. | Os números antigos voltam para o elemento que nomeiam, e cada criatura entra na coleção da sua classe, como já entrava na do seu elemento. Todo oponente monta um baralho com as próprias cartas. |

## Testes originais adaptados

- **Aura do Herói Paladino:** os testes do Godot descreviam uma aura que nunca chegou aos dados, e o paladino foi refeito no rebalanceamento D&D. A mecânica (uma aura que remove Invisível, revoga Furtividade e aplica Iluminado) agora é testada com uma carta montada no próprio teste (`continuousEffects.test.ts`).
- **Recálculo no editor** (`watch`, sinais `changed`): existe só no editor do Godot e não foi portado. A fórmula do Nível foi portada inteira, e um teste confirma que ela dá o mesmo Nível que o Godot nas 1.117 cartas (`cost.test.ts`).
- **Serialização** (`to_dict`/`from_dict`): no lugar dela, os testes cobrem `clone()` e o fato de as ações serem objetos simples.
