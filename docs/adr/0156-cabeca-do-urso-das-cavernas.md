# ADR 0156 — A cabeça do Urso das Cavernas: focinho comprido, carranca e presas

**Estado:** aceito (sétima fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; terceira das "cabeças por espécie"). Muda só a cabeça na vista de lado (`cavernBear.ts`); a altura do cavaleiro, o corpo, as placas de gelo do dorso e as vistas de frente e de costas (ADR 0148) não mudaram.

## Contexto
A cabeça era uma bola com uma elipse achatada de focinho, um olho minúsculo, orelhas quase escondidas atrás do crânio e quatro dentinhos pendurados abaixo da boca como uma franja. Não lembrava um urso feroz de montaria.

## Decisão
A cabeça passa a ser desenhada de perfil, de trás para a frente:
1. **Duas orelhas** redondas bem à vista no alto da nuca (a de trás mais escura, com miolo escuro).
2. **Crânio** de uma peça só: cúpula da testa, ponte do nariz que desce e **focinho comprido** (passa de 20 de comprimento), mandíbula pesada; focinho mais claro, sombra sob o queixo, rugas na testa e brilho no osso.
3. **Nariz grande** e escuro na ponta, pintas dos bigodes.
4. **Boca num rosnado** com duas presas (a da frente maior), que abre e fecha com o tempo.
5. **Olho de gelo** (íris azul, pupila em fenda, brilho) sob uma **sobrancelha pesada franzida**, que desce em direção ao focinho.
6. **Dois cristais de gelo** na testa, à frente das orelhas (não as cobrem), e **cinco tufos de pelo gelado** de tamanhos diferentes sob o queixo, que balançam.
7. O **bafo gelado** (em `drawCavernBear`) passou a sair à frente do nariz, e não por cima dele.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As cabeças das outras espécies (Grifo, Alce, Cabra, Cavalo, Unicórnio, Hipocampo), as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/cavern-bear-head.test.ts` (5 testes, gravador de chamadas do canvas): um só olho (íris e pupila em fenda) abaixo de uma sobrancelha franzida com traço grosso; contorno que cresce da cúpula ao focinho (≥ 20) e nariz grande à frente; duas orelhas no alto e dois cristais a mais de 3,5 de distância delas; duas presas, a da frente mais à frente e maior, e boca que se mexe com o tempo; cinco tufos que balançam e têm comprimentos variados; bafo à frente do nariz; pelo menos 30 curvas. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (orelha a menos ou pequena, pupila larga ou íris baixa, sobrancelha reta ou fina, nariz pequeno ou recuado, focinho curto, boca parada, presa a menos ou igual, tufos a menos, parados ou do mesmo tamanho, cristal a menos ou sobre as orelhas, bafo sobre o nariz, testa curta): **todos pegos**; na primeira rodada sobreviveu uma presa de trás do mesmo tamanho da da frente, e o teste passou a medir o tamanho; também achei e corrigi um piso de curvas errado antes da rodada valer.
