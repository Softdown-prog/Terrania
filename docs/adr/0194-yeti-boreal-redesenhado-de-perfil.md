# ADR 0194 — Yeti Boreal redesenhado de perfil

**Estado:** aceito. Primeira fatia de "melhorar a aparência dos seis monstros antigos do Norte" (`docs/BESTIARIO_NORTE.md`). A ficha, o saque e o jeito de andar **não mudam**; só o desenho.

## Problema
O Yeti era uma figura **de frente**, feita de blocos e cacos (`organic` e `shard` do kit antigo), sem passada, sem golpe visível, sem ferimento e sem lado: parecia um urso de pelúcia de olhos de óculos.

## Decisão
1. **Desenho novo** (`src/render/creatures/north/yetis/borealYeti.ts`), com o mesmo molde das espécies novas: de **perfil**, montado olhando para a direita e espelhado (olha para a esquerda); entra na tabela `NATURAL_FACING` (de 22 para 23 espécies). Escala geral `BODY_SCALE = .86`, para o gigante caber na moldura das outras criaturas.
2. **Corpo**: gigante curvado de ombros altos e costas arqueadas; **braços tão longos que o punho quase toca o chão** (punho em `[22, −5]` parado); pernas curtas e grossas de pé largo e peludo; pelagem branco-azulada em mechas pesadas; **rosto escuro e chato** de testa saliente, olho de gelo azul brilhante, nariz largo e presas; **três cristais de gelo** nascendo no lombo.
3. **Movimento**: andando, os braços balançam em sentidos opostos (`armSwing`) e o tronco sobe e desce; as pernas acompanham.
4. **Golpe**: no arremesso da bola de neve o **braço da frente sobe sobre a cabeça** (`armPoints`, `throwRaise`), a bola aparece com mais de 30 % do arremesso e cresce até 8 unidades; a cabeça avança 1,6 e a boca abre 3,6 com presas mais compridas. O braço de longe nunca sobe.
5. **Ferimento**: arranhões no lombo acima de 35 % de ferida; mais riscos acima de 60 %.

## Fora desta fatia
Mamute, urso polar, lobo glacial, banshee e espírito da geada (os outros cinco antigos); a bola de neve voando como projétil (hoje o desenho só mostra o arremesso).

## Verificação
`tests/regions/north-boreal-yeti.test.ts` (14 testes): ficha e jeito de andar intactos; lado do desenho e registro; balanço dos braços (zero parado, opostos, proporcional); pontos do braço (punho junto ao chão, sobe no arremesso, o de longe não sobe, ombro de longe mais atrás); pose muda com passada, arremesso e ferimento (leve não aparece); bola de neve só acima de 30 % e crescente; cabeça avança, boca abre e presas crescem; tronco sobe no auge da passada; cicatrizes 3 e 5; 96 traços de pelo e mecha; paleta (branco azulado, rosto escuro, olho azul-gelo); espelhamento e escala; vida cheia igual à da ficha. Contador de lados (22 → 23) atualizado; contrato de arte sem baixar nenhum piso. Mutação: 33 mudanças, todas mortas depois de reforçar os testes (primeira rodada: 27 de 33; as seis sobreviventes foram cobertas por testes novos e mortas).
