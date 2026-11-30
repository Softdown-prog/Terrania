# ADR 0136 — O garrano do Eron achável: textos certos, direção no painel e ponto no Atlas

**Estado:** entregue em 2026-11-30, a pedido do dono ("fala que tá a oeste, mas aonde a oeste? Teria que ter um ponto no mapa pro jogador seguir... eu andei a região oeste lá tudo, mas não achei esse cavalo não").

## A causa
Os textos da missão (a introdução, as dicas das etapas, o diário, a fala do Eron e as mensagens do jogo) diziam **"Bosque Oeste"** e **"a oeste da vila"**, o que manda o jogador para a **região Oeste do mundo**, que é longe e é outra coisa. Na verdade o garrano está **dentro da própria vila, na borda oeste, a 6 tiles a oeste do estábulo do Eron** (ponto (192, 160) px; o estábulo em (384, 112); as marcas de cascos em (288, 144), a 3 tiles a oeste do estábulo; a vila vai de x=0 a x=1216 px). O jogador percorreu o Oeste do mundo inteiro sem achá-lo, e o jogo não tinha um ponto no mapa nem uma seta para ajudar.

## O que mudou
- **Os textos** passam a dizer **"na borda oeste da vila, a 6 passos a oeste do estábulo do Eron"** para o garrano e **"a 3 passos a oeste do estábulo do Eron (dentro da vila, na saída oeste)"** para as marcas de cascos, na introdução, nas dicas das etapas, no diário (o resumo e a versão curta do painel), na fala do Eron e nas mensagens "missão começou" e "cabresto pronto". **Um teste calcula as distâncias a partir das coordenadas reais** e confere que os números do texto são os da geometria (3 e 6) e que o garrano está dentro da vila, para o texto nunca mais divergir do mapa.
- **O painel da missão (no alto da tela)** ganha uma linha de **direção e distância** da etapa atual, a partir de onde o herói está: por exemplo "← o garrano: a 7 tiles a oeste" (as marcas de cascos, o garrano ou o Eron, conforme a etapa; etapas sem lugar fixo, como derrotar slimes, não têm a linha). Só vale na superfície: dentro de caverna as coordenadas são outras.
- **O Atlas (o mapa do mundo)** marca o lugar da etapa com um **ponto laranja e uma cruz**, e a lista de detalhes ganha "★ Missão: o garrano, a 7 tiles a oeste (ponto laranja no mapa)". No modo "Mundo inteiro" o ponto fica colado no herói (a vila é pequena frente ao mundo, a 120 tiles por pixel); em "Arredores" ele se separa.
- **A mesma informação** (`questPanel` leva o `place` da etapa atual, que já existia no diário) serve às outras missões que tenham lugar fixo.

## Testes
`tests/warhorse-guide.test.ts` (5): os textos e a geometria (3 e 6 passos, o garrano e as marcas dentro da vila, nenhum "Bosque Oeste" nem "a oeste da vila" sobrando); o lugar da etapa no painel (marcas, garrano, Eron; sem lugar nos slimes; sem missão); a direção do estábulo ao garrano; o Atlas (o ponto laranja só quando o lugar cabe na vista, o anel e a estrela, fora da vista nada, número inválido nada); a ligação no código. Ajustados `quest-journal`, `npc-regions` e `journey-wiring` (os textos e a chamada do Atlas). Navegador (desktop e Android), **`warhorse-guide` (2):** na etapa das marcas, o painel mostra o guia ("as marcas de cascos … oeste") e o Atlas a legenda do ponto; na etapa do garrano, o guia aponta o garrano a poucos tiles ("nada de região Oeste distante"). **Mutações:** 14 tentadas (os três trechos de texto, a mensagem e a fala do Eron, o lugar no painel, a guarda da caverna, o sinal do lugar, o elemento do guia, o ponto no Atlas, a guarda de fora da vista e a de número inválido, o repasse ao Atlas e a legenda).

## O que fica de fora
- **Uma seta apontando na própria tela do jogo** (sobre o mundo, no meio da ação): fica como ideia; hoje a linha de direção está no painel e o ponto no Atlas.
- **A lista do que falta na conversa com o Eron** (nível 15, cercado, Cavalaria I): é a próxima fatia desta pendência.

## Ajustes descobertos na verificação completa

- A linha de direção alargava o painel da missão (287 px no celular de 390 px) e ele cobria a Battle List. Agora a linha usa `width: 0; min-width: 100%`: não alarga o painel, o texto quebra em linhas (painel de 194 px). Um teste de texto trava essa regra.
- Isso estourou o teto de 350 linhas do `game-core.css`; as regras do painel da missão (título, progresso, botão × da 0135 e a direção) foram para `src/app/styles/quest-panel.css`, carregado logo depois do `game-core.css` (a ordem da cascata não muda).
- O painel agora é mais alto e cobria cerejeiras no teste de navegador da capital (que mede a cor da flor na tela). Esse teste passou a esconder o painel (`questPanel: false` nas preferências): ele mede a arte do mundo, não o HUD.
