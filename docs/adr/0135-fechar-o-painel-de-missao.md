# ADR 0135 — Fechar o painel de missão do alto da tela

**Estado:** entregue em 2026-11-30, a pedido do dono ("a possibilidade de fechar aquela aba missões que fica no canto superior esquerdo da tela").

## O que mudou
- **O painel da missão** (o bloco com a missão marcada, a barra e o progresso, no alto da tela; nas cavernas, o "EXPLORAÇÃO") ganhou um botão **×** no canto. Tocar nele **esconde só o painel**: a vida, a mana, a poção e o resto do topo continuam.
- **A escolha fica salva** nas preferências do navegador (`terrania-preferences-v1`, campo novo `questPanel`, como o zoom): sem a escolha salva (jogadores de antes), o painel aparece, e quem esconde o vê escondido ao abrir o jogo de novo.
- **Para trazê-lo de volta:** o menu **Opções** ganha o botão **"Mostrar missão"**, que só existe enquanto o painel está escondido.
- **Ele também volta sozinho** quando o jogador **marca uma missão com ★** no diário (mesmo a que já era a mostrada, porque foi um pedido de acompanhá-la) e quando **a missão mostrada muda para outra** (uma missão nova foi aceita e passou a ser a do painel), para ninguém perder o aviso. **Não** volta ao abrir o jogo, nem quando uma missão termina e o painel fica sem missão (regra pura em `questPanelReveal`, testada).
- **O diário de missões** (aba Missões do inventário) **não mudou**.
- No Android o × tem 36 px (no computador, 26 px), e o cabeçalho, que ignora cliques para não tapar o jogo, reativa o clique só no botão.

## Defeito achado pelo teste do navegador, e consertado
O primeiro × não recebia o clique nem o toque: o cabeçalho do jogo (`.hud`) tem `pointer-events: none` de propósito (para não bloquear o canvas por baixo) e o botão herdava isso, então o canvas o cobria. Com `pointer-events: auto` só no botão, funciona. Um teste de texto confere a regra, e o teste do navegador falha sem ela.

## Testes
`tests/quest-panel-close.test.ts` (2): a regra de quando o painel volta (abrir o jogo, mesma missão, missão nova, depois de nenhuma, missão que acaba) e a ligação (o botão, o painel que some, o botão do menu, a preferência com padrão "aparece", o ★ que traz de volta, o CSS do botão e o do toque). Navegador (desktop e Android), **`quest-panel-close` (3)**: o × esconde, a escolha sobrevive a recarregar, "Mostrar missão" traz de volta e some; com o painel escondido, o ★ em outra missão o traz de volta mostrando a marcada, e o ★ na que já era a do painel também; abrir o jogo com o painel escondido o mantém escondido. **Mutações:** 10 tentadas pelos testes de texto (as três condições da regra, o padrão, o reaparecer ao mudar a missão, o ★, a inversão da guarda, o painel que não some, o clique do botão e o `pointer-events`), todas pegas; e a do ★ também pelo teste do navegador (depois de ele ganhar o passo do ★ na missão que já era a do painel).

## O que fica de fora
- **Lembrar por missão** (esconder só uma missão específica) e **esconder o aviso nas cavernas** à parte: não foi pedido.
