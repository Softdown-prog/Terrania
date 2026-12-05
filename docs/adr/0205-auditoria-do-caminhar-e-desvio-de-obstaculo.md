# ADR 0205 — Auditoria do caminhar das criaturas e desvio de obstáculo

**Estado:** aceito. Pedido do dono: "sempre verifica o caminhar das novas criaturas, porque geral da regressão nessa parte: no começo eles andam de lado, não se movimentam, às vezes o respawn está irregular".

## O que se achou
Medido com um teste de mundo de verdade (criaturas nascidas pelos geradores do Norte, herói a 170 px, seis segundos): **uma em cada dez não saía do lugar** (cerca de 8% do Esquimó Caçador, e o mesmo nas outras). Causa: a perseguição é em linha reta e **não contorna nada**; com um pinheiro, uma pedra ou uma geleira exatamente no caminho, a criatura empurrava o obstáculo para sempre. O balanço de lado (`weave`) ainda a fazia parecer viva, mas ela não avançava. Os pinheiros (ADR 0186), as geleiras (0200) e os lagos (0202) deixaram o Norte mais cheio de obstáculos, então o problema apareceu mais.

Por outro lado, o resto estava certo: as 48 espécies andam para o herói dos dois lados e olham para onde andam, todas fazem ronda (exceto as cinco paradas de propósito) e o respawn seguiu o prazo e a distância em todos os tipos de nascimento do Norte.

## Decisão
1. **Desvio de obstáculo** (`src/monsters/detour.ts`, puro): na perseguição, se a criatura quer andar e **avança menos de 20% do que queria na direção do herói** por 0,3 s, vira 90° para um lado durante 0,9 s e volta a perseguir. A medida é a projeção do deslocamento na direção do herói (o balanço de lado não conta como avanço). Empaques seguidos duram mais (+50% cada, até 3 s), ficam do mesmo lado duas vezes e depois trocam de lado, para contornar obstáculo largo; andar de verdade zera tudo. O lado inicial vem do id da criatura. `RegionalMonster` só usa isso no ramo de perseguição; ronda, fuga e ataque não mudam.
2. **Auditoria do caminhar** (`tests/creatures/walk-audit.test.ts`), que vale para **toda** espécie do catálogo sem teste próprio (a espécie nova entra sozinha): (a) anda para o herói dos dois lados e olha para onde anda (a regra do jogo: só vira quando o passo é ao menos 40% de lado); (b) faz ronda com o herói longe e sem andar de lado — só ficam paradas as da **lista fechada** `STATIONARY_ON_PATROL` (verme da areia, plantinha-cacto, raiz, Raiz-Viva e Ent Ancião), e espécie nova parada precisa entrar nela de propósito; (c) dá a volta numa pedra entre ela e o herói; (d) **no mundo de verdade** (árvores, pedras, geleiras, lagos), 12 espécies do Norte saem do lugar quando o herói chega; (e) o respawn é regular: só volta depois do prazo, nunca na cara do herói, e volta com vida cheia no lugar de nascimento, para o Esquimó Caçador, o corvo do bando e a morsa.
3. **Regra de entrega**: todo monstro novo passa por essa auditoria (já é automático) e, quando o lote mexer em nascimento, o autor confere também o caminhar no mundo de verdade. Registrado em `docs/BESTIARIO_NORTE.md`.

## Fora desta fatia
Achar caminho de verdade (a criatura ainda não contorna um lago grande: o desvio resolve árvore, pedra e geleira, não um lago de 80 tiles); a fuga encurralada.

## Verificação
`tests/creatures/detour.test.ts` (8 testes): constantes, lado pela semente, passo girado e tempo gasto, limiar de 20% e de 0,3 s, não conta sem querer andar nem durante o desvio, duração crescente e troca de lado, ligação ao motor. Mutação à mão (22 variações em `detour.ts`): 22 mortas. `tests/creatures/walk-audit.test.ts` (6 testes). Antes do conserto, o teste do obstáculo falhava com o Golem de Basalto e o do mundo real com a morsa; depois, passam todas as espécies.
