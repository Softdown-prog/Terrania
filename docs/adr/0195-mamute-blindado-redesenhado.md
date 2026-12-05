# ADR 0195 — Mamute Blindado da Tundra redesenhado

**Estado:** aceito. Segunda fatia de "melhorar a aparência dos seis monstros antigos do Norte". Ficha, saque e jeito de andar **não mudam**; só o desenho.

## Problema
O desenho antigo era um amontoado de blobs e cristais (`mass`, `crystal`) sem pernas que pisam, sem tromba que se mexe, sem pisão visível e sem ferimento.

## Decisão
1. **Desenho novo** (`src/render/creatures/north/mammoths/tundraMammoth.ts`): gigante de lombo em cúpula e ombro alto; **quatro pernas-pilar** de pé largo com unhas; pelagem marrom que cai em **franja pesada** de doze mechas; cabeça alta de testa abobadada, orelha pequena, olho fundo; **tromba** que desce em curva e enrola a ponta (balança com o tempo e com a passada); **duas presas** em arco para cima (a de longe mais azulada). O "blindado" do nome vira **cinco placas de gelo** sobrepostas do ombro à garupa.
2. **Lado**: continua **olhando para a direita** (como o lobo, o urso e o grifo; `NATURAL_FACING = 1`, sem mudar a tabela). O painter não espelha ao desenhar, e há teste que garante que nunca espelha. Escala `BODY_SCALE = .8` para o gigante caber na moldura das outras criaturas.
3. **Passada**: as quatro patas pisam **uma de cada vez**, em fases diferentes (`legLift`, cada pata um quarto de volta depois da outra); o corpo balança de leve.
4. **Pisão** (o golpe): a pata da frente de perto sobe 6 unidades (`stompRaise`), a cabeça baixa 4 e avança 2.
5. **Ferimento**: marcas nas placas a partir de 35 % de ferida; mais riscos acima de 60 %.

## Fora desta fatia
Urso polar rúnico, lobo glacial, banshee e espírito da geada (os outros quatro antigos); tremor de tela no pisão.

## Verificação
`tests/regions/north-tundra-mammoth.test.ts` (12 testes): ficha e jeito de andar intactos; lado (direita, sem espelhar) e registro; as quatro patas levantam em fases diferentes e nunca duas ao mesmo tempo, e cada uma na sua vez (confere o pé pintado); pose muda com passada, pisão e ferimento (leve não aparece); no pisão a cabeça baixa 4 e avança 2 e o pé sobe 6; tromba balança com o tempo e com a passada; balanço do corpo; cinco placas claras e azuladas; cicatrizes 3 e 5; paleta; vida cheia igual à da ficha. Contrato de arte sem baixar nenhum piso. Mutação: 28 mudanças; primeira rodada 20 de 28 mortas, reforcei os testes (patas por vez, balanço do corpo e da tromba) e ficaram vivos só dois enfeites (o número de mechas da franja e de pelos do lombo).
