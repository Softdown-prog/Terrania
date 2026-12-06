# Montarias — Cavalaria solo, estábulo e domesticação

Montarias são companheiras do **jogo solo**. O motor online não sincroniza
posições nem criaturas entre jogadores. O catálogo canônico está em
[MountCatalog.ts](../src/actors/MountCatalog.ts); toda regra fica em
[MountStable.ts](../src/engine/mounts/MountStable.ts), sem Angular/DOM.

## Conteúdo do primeiro lote

**Evolução solicitada pelo dono em 2026-12-06:** pré-renderizar as dez montarias
pelo CH Blender, começando pelo Cavalo de Batalha para validar o método. O
[guia de montarias 3D](MONTARIAS_3D.md) e o [ADR 0245](adr/0245-montarias-3d-piloto-e-contrato.md)
descrevem o piloto. A prévia equina 002 foi aceita; o Cavalo de Batalha passa
a atlas próprio 13×8 quando carregado, com o painter procedural de reserva.
As nove seguintes continuam procedurais até suas prévias e integração;
regras, quests e disponibilidade não mudam.

A folha 5×2 fornecida pelo criador representa, em ordem: Cavalo de Batalha,
Bode Montanhês Gigante, Alce Imperial, Leão do Fogo, Lagarto das Areias,
Urso-das-Cavernas, Unicórnio de Prata, Grifo-Sombrio, Escaravelho de Carga e
Hipocampo das Marés. **Não** é o lote 11–20 de monstros. Os dez possuem
fichas completas e silhuetas Canvas específicas, registradas como criatura no
contrato de arte; não se lê a sprite sheet como textura. O desenho foi refeito
com pernas articuladas, tronco com silhueta e sela comum
([ADR 0091](adr/0091-kit-de-anatomia-das-montarias.md)); a sela tem manta recortada com galão,
aba de couro, arção e patilha, estribo e cilha ([ADR 0150](adr/0150-sela-redesenhada.md)), e as pernas são
uma peça só, sem riscar o tronco, com cascos e patas de dedos e garras ([ADR 0151](adr/0151-pernas-numa-peca-so.md)); a
asa do Grifo Sombrio de lado tem penas primárias em leque, secundárias, coberteiras e álula ([ADR 0152](adr/0152-asa-do-grifo-de-lado.md)); o Besouro de Carga tem élitros com estrias e rebites, cabeça com chifre, pinças e antena, e bolsas de couro no lugar das caixas ([ADR 0153](adr/0153-besouro-de-carga-redesenhado.md)); o Lagarto das Areias tem cabeça de réptil com sobrancelha óssea, boca que abre, papo e leque da nuca ([ADR 0154](adr/0154-cabeca-do-lagarto-das-areias.md)); o Leão de Fogo tem rosto de perfil, com focinho, presa, bigodes e olho bravo, e juba de chamas curvas ([ADR 0155](adr/0155-cabeca-do-leao-de-fogo.md)); o Urso das Cavernas tem focinho comprido, carranca, presas e cristais de gelo ([ADR 0156](adr/0156-cabeca-do-urso-das-cavernas.md)); o Grifo Sombrio tem cabeça de águia com crista de penas, bico em gancho que abre e gola ([ADR 0157](adr/0157-cabeca-do-grifo-sombrio.md)); o Alce Imperial tem rosto de cervo, com focinho claro, olho de pálpebra, orelhas que tremem e galhada de quatro pontas com coroa ([ADR 0158](adr/0158-cabeca-do-alce-imperial.md)); a Cabra da Montanha tem chifres que sobem e voltam para trás, olho de pupila horizontal e barbicha pontuda ([ADR 0159](adr/0159-cabeca-da-cabra-da-montanha.md)); o Unicórnio de Prata tem chifre espiralado que afina e entorta, com aro dourado e brilho na ponta, e cílios ([ADR 0160](adr/0160-chifre-do-unicornio-de-prata.md)); o Hipocampo das Marés tem focinho comprido, crista e orelhas de nadadeira, opérculo e bigodes ([ADR 0161](adr/0161-cabeca-do-hipocampo-das-mares.md)); o Cavalo de Batalha tem um arreio completo, com cabeçada que passa atrás do olho, testeira, focinheira e argola do freio ([ADR 0162](adr/0162-arreio-do-cavalo-de-batalha.md)); o herói senta na sela
a uma altura própria de cada montaria. Montado, a montaria olha para onde o
herói olha, anda só quando ele anda e o lombo sobe e desce; o herói senta, leva a
rédea e acompanha ([ADR 0092](adr/0092-heroi-montado.md)). Andando para baixo
ou para cima a montaria aparece de frente ou de costas, com as patas levantando
uma de cada vez e o herói com as duas pernas pendentes
([ADR 0144](adr/0144-montaria-de-frente-e-de-costas.md)); por enquanto só o
Cavalo de Batalha, Leão do Fogo, Alce Imperial, Unicórnio de Prata, Cabra da Montanha,
Urso das Cavernas, Grifo Sombrio, Lagarto das Areias, Besouro de Carga e Hipocampo das Marés ([ADR 0145](adr/0145-leao-do-fogo-de-frente-e-de-costas.md),
[ADR 0146](adr/0146-alce-e-unicornio-de-frente-e-de-costas.md),
[ADR 0147](adr/0147-cabra-e-urso-de-frente-e-de-costas.md),
[ADR 0148](adr/0148-grifo-sombrio-de-frente-e-de-costas.md),
[ADR 0149](adr/0149-lagarto-das-areias-de-frente-e-de-costas.md),
[ADR 0163](adr/0163-besouro-de-carga-de-frente-e-de-costas.md), [ADR 0164](adr/0164-hipocampo-das-mares-de-frente-e-de-costas.md); o besouro anda em tripés, três patas no ar e três no chão, e o hipocampo, sem pernas, bate as duas nadadeiras peitorais em oposição): as dez montarias têm essas vistas. **Diagonais (três quartos):** o Cavalo de Batalha, o Leão do Fogo, o Alce Imperial, o Unicórnio de Prata, a Cabra da Montanha, o Urso das Cavernas, o Grifo Sombrio, o Lagarto das Areias, o Besouro de Carga e o Hipocampo das Marés já têm ([ADR 0165](adr/0165-cavalo-de-batalha-em-tres-quartos.md), [ADR 0166](adr/0166-leao-do-fogo-em-tres-quartos.md), [ADR 0167](adr/0167-alce-imperial-em-tres-quartos.md), [ADR 0168](adr/0168-unicornio-de-prata-em-tres-quartos.md), [ADR 0169](adr/0169-cabra-da-montanha-em-tres-quartos.md), [ADR 0170](adr/0170-urso-das-cavernas-em-tres-quartos.md), [ADR 0171](adr/0171-grifo-sombrio-em-tres-quartos.md), [ADR 0172](adr/0172-lagarto-das-areias-em-tres-quartos.md), [ADR 0173](adr/0173-besouro-de-carga-em-tres-quartos.md), [ADR 0174](adr/0174-hipocampo-das-mares-em-tres-quartos.md); o molde `quarter.ts` serve a todas as de quatro patas): andando na diagonal a vista sai do ângulo do olhar e o cavalo é desenhado de viés (quatro pernas num chão inclinado, cabeça virada); **todas as dez montarias têm diagonais**. O que ainda falta é refinamento: a cabeça é a de lado girada (não uma cabeça em três quartos de verdade, e de costas ainda aparece o rosto de perfil) e o cavaleiro usa a pose de lado.

**Fôlego em movimento:** todas gastam 0,59 de energia por segundo. Com o
fôlego cheio, o Cavalo de Batalha continua com cerca de 5 min 5 s; o Urso
das Cavernas também chega a 5 min 5 s, e o Unicórnio de Prata a 12 min 43 s.
A duração depende da capacidade de cada espécie na tabela abaixo. Paradas,
recuperam 12 de energia por segundo; se o fôlego zerar, o herói desmonta.
O ajuste não muda velocidade, habilidades ou como obter cada montaria.

**Cavernas e torres ([ADR 0179 concluído](ADRS_CONCLUIDOS.md#0179)):** a montaria não entra. Ao entrar, o herói desce e ela espera na entrada, inclusive quando ele troca de andar. Ao sair vivo, o herói monta de novo com a mesma energia. Se for derrotado, renasce a pé, mas conserva a montaria e a sela; para voltar a montar, precisa de um estábulo. A espera não é salva ao fechar o jogo.

| Montaria | Tier | Nível | HP | Energia | Velocidade | Ataque | Habilidade planejada |
| --- | ---: | ---: | ---: | ---: | --- | ---: | --- |
| Cavalo de Batalha | I | 15 | 200 | 180 | +40% | 12 | Investida Firme |
| Bode Montanhês Gigante | I | 25 | 230 | 220 | +30% | 15 | Andarilho do Cume |
| Alce Imperial | II | 35 | 310 | 260 | +45% | 18 | Agilidade das Sombras |
| Leão do Fogo | III | 55 | 450 | 320 | +55% | 35 | Crina Ardente |
| Lagarto das Areias | II | 40 | 280 | 200 | +35% | 22 | Fervor Desértico |
| Urso-das-Cavernas | II | 45 | 550 | 180 | +25% | 40 | Quebra-Barreiras |
| Unicórnio de Prata | III | 60 | 400 | 450 | +60% | 25 | Purificação |
| Grifo-Sombrio | III | 65 | 380 | 340 | +50% | 30 | Voo Curto |
| Escaravelho de Carga | I | 30 | 480 | 300 | +20% | 10 | Estoque Extra |
| Hipocampo das Marés | II | 40 | 300 | 280 | Terra +25% / água +75% | 15 | Navegador Anfíbio |

As dez quests de domesticação, descrições, regiões, selas, iscas e drops
exatos estão no catálogo. Quests regionais não são tratadas como concluídas:
precisam de artefatos/interações, novos pontos de interesse e lógica de habilidades.

## Fluxo jogável — O Garrano Fugitivo (nova narrativa)

> **Em palavras simples** (ADR 0100): o *garrano* é o cavalo de batalha da guarnição que fugiu para o bosque a oeste da vila. Você segue as **marcas de cascos** no chão (saída oeste da vila) até achá-lo, e o diário (**Mochila → Missões**) e o painel do alto da tela dizem **onde ir** ("as marcas de cascos: a N tiles a oeste") e **o que apertar** (a tecla E perto do alvo).

1. Com nível 15, vá até **Eron** e repare o cercado do estábulo (72 Terrania Gold).
   Treine Cavalaria I e aceite a missão. Eron entrega automaticamente
   uma **Maçã Silvestre Doce**, registrada no estado da quest.
2. Examine as **marcas de cascos** na saída oeste da Vila da Travessia.
   A trilha tem representação física Canvas auditada no contrato de arte.
3. Afaste **cinco slimes derrotados depois de aceitar a missão**; derrotas
   anteriores não servem. O estado de avanço é serializável e determinístico.
4. Volte a Eron para fabricar **Cabresto** por 3 gel e aproxime-se do Garrano.
   O cavalo só aceita a maçã após os objetivos anteriores.
5. Acalme o animal e **conduza-o de volta ao estábulo**: uma representação
   visual do cavalo acompanha o herói, sem ignorar colisões do jogador.
6. A recompensa **Cavalo de Batalha + Sela de Couro Simples** é entregue
   apenas ao retornar a Eron; também são sorteados os drops de captura
   de forma determinística e uma única vez. Montar/desmontar permanece no HUD.

O estado é gerenciado por `MountQuestState.ts` (reducer por evento) e
`MountStable.ts` (regras, proximidade, gastos e recompensas), sem misturar
a quest de Aela. A maçã doce é **item vinculado à missão** exibido no painel,
não material de comércio ou loot. Uma nova quest não pode ser ativada
enquanto seus locais, gatilhos e testes não estiverem implementados.

## Evolução e pendências deliberadas

Cavalaria I, II, III exige níveis 15, 35, 55; o teto de nível sobe para 70
para permitir unicórnio (60) e grifo (65). Cada melhoria do cercado exige
72, 150 ou 240 Terrania Gold e treinamento correspondente. O estábulo será a casa para
trocar montarias depois que as outras quests forem jogáveis.

**Ainda não implementado como ação real nesta etapa:** quests regionais 2–10,
fabricação de suas selas e iscas, dano de montarias, combate montado próprio,
cura do unicórnio, planado, novos tipos de colisão (areia movediça/gelo
destrutível) e navegação oceânica, estoque extra do besouro. Esses recursos
exigem testes separados; o código não os concede só por haver uma ficha no
catálogo. Não declarar montaria capturável sem uma quest física validada.

## Portões de qualidade

- \`npm run architecture:check\`: registro dos módulos/entradas e índices.
- \`npm run typecheck\`, \`npm test\`, \`npm run build\`.
- \`npm run art:preview\`: revisar a aparência procedural das dez espécies.
- \`npm run test:browser\`: desktop e Android; acompanhar toque nos botões.
- Não adicionar exceção \`NOT_AN_ASSET\`, nem diminuir \`FLOORS.creature\`.

## As dez histórias e o que realmente está liberado

`src/world/mountQuests.ts` contém os dez roteiros sugeridos: local,
origem, nível, gatilho, introdução, item inicial, objetivos tipados e dicas.
Somente o **Garrano Fugitivo** está `playable: true`; as outras nove usam
`playable: false`, pois faltar um barco, pesca, furtividade, ritual lunar,
planado ou ponto de interesse real não pode ser disfarçado por um botão.

Os eventos possíveis são `inspect`, `defeat`, `craft`, `collect`,
`protect`, `interact`, `escort`, `traverse` e `ritual`. A classe de
progresso só aceita o evento correspondente ao **objetivo atual**, com
alvo e quantidade validados. Quest não pode ser concluída antecipadamente
com um evento de outro monstro ou outro local.
