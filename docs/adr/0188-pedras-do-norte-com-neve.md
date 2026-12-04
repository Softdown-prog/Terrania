# ADR 0188 — Pedras do Norte com neve

**Estado:** aceito. Terceira fatia da Região Norte (`docs/PLANO_DAS_REGIOES.md`, seção 10). Fecha a observação deixada na ADR 0186.

## O que se achou
Na tundra, na neve profunda e nos lagos congelados, as pedras eram a pedra comum do jogo: cinza-esverdeada, com **musgo verde no pé**. Num campo de neve isso destoava, e o dono pediu que cada região tenha o seu tipo de pedra (o Oeste, mais adiante, vai ter vários).

## Decisão
1. Novo estilo de pedra `frost`, ao lado de `moss` e `sandstone` (ADR 0035): rocha azul-acinzentada com neve em cima, nas faces e no pé, um brilho de gelo na quina e **nenhum verde**.
2. O pintor `drawFrostRock` mora em `src/render/north/rocks/` (um arquivo, como a pedra do deserto mora na pasta do Sul). Mesmo tamanho e contorno geral da pedra comum, seis formatos pelo mesmo balanço de vértices, então colisão, sombra e variação por posição não mudam.
3. `rockStyleFor` devolve `frost` para `tundra`, `snowfield` e `frozen-lake`; o deserto segue com arenito e o resto com musgo. A cena (`scenery.ts`) usa o pintor do Norte e um sprite em cache próprio (`rock-frost-N`).
4. Nada muda no terreno: onde há pedra, a quantidade e a colisão são as de antes.

## Fora desta fatia
Pedras maiores e variadas do Norte (blocos de gelo, lajes), as geleiras, os monstros, a cidade e as missões do Norte. As pedras do Oeste (vários tipos, bem espaçadas) entram quando a região for trabalhada.

## Verificação
`tests/regions/north-frost-rock.test.ts` (6 testes): arquivos no lugar; seis formatos diferentes, estáveis, equilibrados (saves/restores) e **sem cor esverdeada**; neve clara e rocha azulada presentes e nenhuma cor mais vermelha que azul; o estilo só vale nos três biomas gelados; o renderizador de mundo põe `frost` nas pedras do Norte e a variação segue a posição; a cena usa o pintor e o sprite certos. `tests/rocks.test.ts` atualizado (a regra por bioma agora tem três estilos). Mutação à mão (9 variações): 8 mortas; a que sobrevive só troca a ordem de dois conjuntos de biomas que não se cruzam (equivalente). Conferido a olho no jogo (captura da neve e do lago em −2506, −7000): pedras brancas e azuladas, sem musgo.
