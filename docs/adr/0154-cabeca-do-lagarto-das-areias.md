# ADR 0154 — A cabeça do Lagarto das Areias: crânio de lagarto, olho à vista e leque de verdade

**Estado:** aceito (quinta fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; primeira das "cabeças por espécie"). Muda só a cabeça na vista de lado (`sandBasilisk.ts`); a altura do cavaleiro (29), o corpo, a cauda e as vistas de frente e de costas (ADR 0149) não mudaram.

## Contexto
A cabeça era um bloco em cunha, sem pescoço, com uma "folha" de triângulos verdes e dourados em cima que cobria o olho. O olho ficava escondido sob o leque e a boca era um recorte reto: lia-se como uma pedra com dentes, não como um réptil.

## Decisão
A cabeça (`head`) passa a ter, de trás para a frente:
1. **Leque da nuca** (`frill`): sete espinhos de osso em arco (cerca de 1,55 rad), de 12 a 18 de comprimento, ligados por uma **membrana** dourada e verde que balança com o tempo. Fica atrás do olho.
2. **Pescoço** grosso de réptil, com escamas em losango recortadas na forma, ligando o ombro ao crânio.
3. **Papo** (`dewlap`) dourado sob a mandíbula, com cinco nervuras, que respira.
4. **Boca**: fundo escuro e **mandíbula de baixo** que gira entre 0,05 e 0,10 rad com o tempo; cinco dentes em cima e quatro embaixo.
5. **Crânio** de uma peça só (testa, focinho que desce, narina) com escamas recortadas e sombra sob o focinho; **sobrancelha óssea** em arco; **olho dourado de pupila em fenda** com pálpebra e brilho; abertura do ouvido; **dois espinhos** na bochecha para trás e para baixo.

Nada novo é exportado, então o contrato de arte continua igual (o Lagarto das Areias já está registrado como "acabamento").

## Fora desta fatia
As cabeças das outras espécies (Leão de Fogo, Urso das Cavernas, Grifo, Alce, Cabra...), as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/basilisk-head.test.ts` (5 testes, gravador de chamadas do canvas): íris e pupila em fenda, com o leque inteiro a mais de 4 de distância do olho e a sobrancelha em arco, desenhada antes do olho; leque em arco (abertura entre 1,2 e 1,8 rad, ordenado, todos para cima, comprimentos de 11 a 19 e variados), seis fatias de membrana, balanço no tempo; mandíbula que gira, 5 dentes em cima e 4 embaixo; papo que pende e respira, dois espinhos de bochecha para trás e para baixo; dois recortes de escama, narina e pelo menos 180 curvas (eram 151). Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (leque fechado, aberto, curto, comprido, sem balanço ou com seis espinhos; membrana reta; pupila redonda; íris menor; boca parada ou escancarada; dente a menos; papo parado ou alto demais; espinho de bochecha a menos ou deitado; narina menor; sobrancelha fina ou reta; sem recorte de escama; sem leque): **todos pegos**; na primeira rodada sobreviveram o recorte do crânio e do pescoço, a sobrancelha reta e o balanço do leque, e os testes passaram a medir esses quatro.
