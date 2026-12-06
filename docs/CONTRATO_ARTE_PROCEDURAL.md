# Contrato de arte procedural

Vale para **qualquer autor, humano ou IA** (Claude, ChatGPT, Codex, outro). Existe para que duas IAs entreguem a mesma qualidade sem que uma refaça o trabalho da outra. As regras que uma máquina consegue conferir estão em `tests/art-contract.test.ts` e rodam em `npm test`; o resto depende de revisão visual e está marcado como tal.

## O princípio: qualidade são camadas, não linhas

Em arte procedural, desenhos ricos costumam ter muitas linhas, mas **linhas não são o objetivo**: 500 linhas de repetição são pior que 80 bem escolhidas. O que separa um desenho acabado de um esboço é um conjunto de camadas, sempre na mesma ordem. Um item de 30 linhas quase sempre falha por *pular camadas* (sem contorno, sem sombra, uma cor só), não por ser curto. Por isso o contrato exige as camadas e fixa pisos mínimos; ele não pede volume por si.

**Peça de referência:** [`src/render/reference/barrelReference.ts`](../src/render/reference/barrelReference.ts) (~110 linhas, comentadas por camada). Copie a **estrutura**, não os números. É auditada como qualquer peça do jogo.

## Exceção de árvore verde 3D pré-renderizada (ADR 0243, 2026-12-06)

O dono aprovou visualmente a árvore verde produzida pelo Blender e autorizou sua integração ao Terrania. **Somente** a copa verde comum (não pinheiros, gelo, edifícios, nem o resto do cenário) passa a preferir o PNG de `public/scenery/broadleaf-3d.png`. O caminho permanece centralizado no leitor existente `src/render/sprites/spriteSheet.ts`; a lista fechada de arquivos com permissão para carregar imagens **não é ampliada**. O renderizador preserva o `paintBroadleaf` e `paintTrunk` originais como fallback, mantém os pés no mesmo ponto, o vento, o espelhamento determinístico e as mesmas regras de colisão no mundo.

O PNG é produzido por geometria Blender genuína com receita em `scripts/scenery3d/`, resolução 2× para 82×87 unidades do mundo, fundo transparente e teto de 80 KiB. Os testes verificam dimensões, contrato de fallback e que pinheiros não usam o novo sprite. A aprovação do A/B isolado não substitui smoke real no navegador desktop/Android nem autoriza trocar outros objetos sem revisão.

## Piloto de revisão do Arqueiro V3

O [ADR 0245](adr/0245-piloto-visual-arqueiro-v3.md) registra a autorização experimental para o Arqueiro na branch de revisão do piloto de heróis. As duas folhas passam pelo leitor existente e o desenho procedural do Arqueiro continua registrado e sujeito aos mesmos pisos. A lista fechada de carregadores permanece intacta.

## As nove camadas (nesta ordem)

1. **Sombra de contato** — `softShadow` antes de qualquer forma, para ancorar a peça no chão.
2. **Silhueta orgânica** — caminho com curvas (`quadraticCurveTo`, `arc`, `ellipse`). Retângulo e círculo puros só para o que é de fato reto.
3. **Volume** — gradiente atravessando a forma, indo de luz para base e sombra.
4. **Detalhe de material, recortado na silhueta** — `clip()` e então tábuas, escamas, costuras, veios. Cada elemento com tom próprio derivado de `shade()`.
5. **Peças secundárias com acabamento de 3 passadas** — contorno, cor base e fio de luz (como os aros do barril).
6. **Oclusão ambiente** — escurecer onde a forma encontra o chão ou outra peça.
7. **Contorno escuro único** — separa a peça de qualquer fundo.
8. **Detalhes de profundidade** — o que dá leitura 3D (tampa vista de cima, aro interno, olhos, fivelas).
9. **Brilho especular por último**, sempre do lado da luz.

## Paleta e luz

- Cada material é uma **rampa de 3 tons**: `light`, `base`, `dark`. Variações vêm de `shade(base, ±0.1)` e `mix()` (`src/render/draw.ts`), não de hex novo solto.
- A luz vem da **esquerda e de cima**, em todas as peças.
- Contorno: `#142a2a`. Brilho: `#fff6dc`. Reutilize; não invente um preto puro.
- Reutilize as primitivas de `draw.ts` (`ellipse`, `limb`, `pill`, `softShadow`, `rgba`, `shade`, `mix`) antes de escrever as suas.


**Luz comum das criaturas e montarias ([ADR 0090](adr/0090-luz-comum-e-cache-de-quadros.md)):** toda criatura (as três molduras de `render/creatures/shared`) e toda montaria passa por `drawLit`, que acrescenta, só dentro da silhueta, contorno interno escurecido, degradê da luz (alto à esquerda), quinas iluminadas e na sombra, oclusão junto ao chão e brilho de material, e guarda o quadro num cache por degraus de tempo e de passada. **Peça nova de criatura não refaz isso**: desenha os volumes (gradientes e contornos) e deixa a luz para a camada comum. O contrato mede o desenho **sem** a luz (`withFakeDocument` a desliga), então a luz não é desculpa para um desenho fino.

**Anatomia das montarias ([ADR 0091](adr/0091-kit-de-anatomia-das-montarias.md)):** as dez montarias usam o kit de `render/creatures/mounts` (pernas de dois ossos por cinemática inversa, tronco com silhueta, pescoço, crina, cabeça de cavalo, sela comum). Peça nova de montaria **não volta a hastes rígidas**: monta o corpo com `drawQuadruped` e as medidas da espécie, e ganha a altura do cavaleiro em `mountRiderLift`. As peças pequenas do kit entram no contrato como ativos compostos, sem baixar nenhum piso.

**Herói montado ([ADR 0092](adr/0092-heroi-montado.md)):** a montaria recebe o andar do herói (`MountRide`: fase da passada pela distância, movimento e lado) e o herói recebe o mesmo número para sentar, levar a rédea e acompanhar o lombo; os dois leem os mesmos degraus (`stepRide`). **Peça nova de montaria ou de pose do herói não volta a marchar pelo relógio**: usa `ride` quando alguém monta, e o desenho sem `ride` é o do cavalo solto.

**Anatomia e pelagem das criaturas ([ADR 0093](adr/0093-detalhe-das-criaturas-do-centro.md)):** o kit de pernas de dois ossos e de tronco com silhueta é comum a montarias e criaturas (`render/creatures/shared/anatomy`), e a pelagem é feita de mechas que seguem o corpo (`fur.ts`), não de espetos soltos. **Criatura de quatro patas nova monta o corpo com o kit** (`quadrupedLegs`, `drawLeg`, `drawTorso`) e fica parada na pose de apoio quando não anda; o desenho olha para a esquerda (montado para a direita e espelhado).

## Forma da função

- Assinatura: `(ctx, …dados, sx, sy, time?)`. **A origem é o ponto de contato com o chão.**
- `ctx.save()`/`ctx.restore()` **balanceados**. Um `restore` a mais desempilha o estado de quem chamou (esse bug já existiu em `renderSlime`).
- **Determinística:** sem `Math.random`, `Date.now`, `performance.now`. Variação por `hashString(id)` / `hash2`. O mesmo id sai sempre igual. O tempo entra por parâmetro.
- **100 % procedural:** sem imagens, `fetch`, caminhos de arquivo `.png/.svg`. (`document.createElement("canvas")` é permitido apenas para cache de sprite.) **Exceção fechada (ADR 0224 e 0225, aprovada pelo dono em 2026-12-05, só para os monstros):** os arquivos de `PRERENDERED_SPRITE_FILES` em `tests/art-contract.test.ts` carregam folhas de sprites 3D pré-renderizadas (Blender); o desenho por código da mesma criatura continua existindo, registrado e dentro de todos os pisos, como reserva enquanto a folha carrega. Arquivo novo na lista exige ADR.
- Sem estado global mutável; sem ler DOM, Angular, rede ou armazenamento. O render só desenha o que o motor mandou: **nunca decide dano, loot ou regra.**
- Animação é matemática pura e testável (`animation.ts`, `heroPose.ts`), com teste em `tests/`. Respeite a opção de efeitos do jogador.
- Peça alta e estática: pinte uma vez num canvas de cache e carimbe (como `scenery.ts`). Medir no Chromium desktop **e** Android; não presumir desempenho pelo build.

## Portão automático (o que `npm test` confere)

Cada peça registrada em [`tests/helpers/artAssets.ts`](../tests/helpers/artAssets.ts) é desenhada num gravador de chamadas de Canvas e medida. Os pisos são ~80 % do pior caso das peças boas atuais; **a fonte única dos números é o arquivo**, não esta tabela:

| Categoria | Operações de pintura | Cores | Gradientes | Traços | Curvas |
| --- | ---: | ---: | ---: | ---: | ---: |
| `character` (herói, NPC) | 25 | 20 | 2 | 4 | 20 |
| `creature` (slime…) | 14 | 8 | 1 | 2 | 30 |
| `prop` (pedra, barril, item) | 11 | 10 | 1 | 2 | 3 |
| `structure` (casa, árvore…) | 28 | 15 | 1 | 0 | 6 |

Além dos pisos, para **toda** peça: um tom bem escuro (contorno/sombra, luminância ≤ 0,20) e um claro (brilho, ≥ 0,85); `save`/`restore` iguais; desenha algo visível; **mesmas chamadas em duas execuções**. Regras estáticas em todo `src/render` e `CanvasScene.ts`: sem aleatório/relógio/imagem/rede. Todo `render*`/`draw*` exportado precisa estar registrado em `ASSETS` (com categoria) ou justificado em `NOT_AN_ASSET`. Um teste garante que um círculo chapado de uma cor **reprova** em todas as categorias.

**Peça nova = registrar em `ASSETS` na mesma entrega.** Subir um piso exige que todas as peças existentes continuem passando. Baixar um piso para uma peça nova passar não é permitido: melhore a peça.

## O que o portão NÃO mede

Mede estrutura e esforço, **não beleza**. Também **não cobre os ícones SVG** do inventário (`src/app/item-icon.component.ts`): o gravador mede chamadas de Canvas, e o SVG não passa por ele; esses ícones dependem de revisão visual até existir um portão próprio. Dá para enganá-lo repetindo chamadas inúteis, e ele não vê cores que combinam mal, proporção errada ou uma silhueta feia. Por isso a entrega também exige revisão visual (abaixo). Não use o verde do teste como prova de que "ficou bom".

## Sinais de preguiça (rejeitar na revisão)

- Uma forma chapada de cor única; sem contorno; sem sombra de contato.
- Várias cores sem relação de rampa (hex soltos, sem `shade`/`mix`).
- Brilho desenhado antes do contorno, ou luz vindo de lados diferentes na mesma peça.
- Sem `save/restore` ao mexer em `translate`, `scale`, `clip` ou `globalAlpha`.
- Valores copiados da peça de referência sem adaptar à forma.
- Função nova sem registro em `ASSETS`, ou categoria escolhida só para passar nos pisos.
- Resolver uma peça com pouco código e dizer que "o ícone é simples": a pergunta é se as camadas aplicáveis existem.

## Entrega de uma peça (uma peça por PR)

1. Registrada em `tests/helpers/artAssets.ts` com a categoria certa.
2. `npm run architecture:check`, `npm run typecheck`, `npm test`, `npm run build` verdes.
3. **Captura das peças sobre o fundo do jogo**, gerada por `npm run art:preview` (grava `test-results/art-preview/pecas.png` com todas as peças registradas, ampliadas) e anexada ao PR; para uma peça com variante `faded` ou de estado, acrescente uma captura própria. Sem captura, a revisão visual não acontece. Se o navegador do Playwright não estiver instalado, use `CHROMIUM_PATH=/caminho/do/chromium`.
4. Se tem animação ou muda desempenho: medição no Chromium desktop e Android.
5. Uma frase por camada dizendo o que a peça faz em cada uma (ou por que não se aplica).

## Divisão de trabalho entre IAs

O portão é **o mesmo para todos**. A divisão sugerida é por **módulo dono** (`architecture/modules.json`), não por "quem cria e quem refatora": cada IA entrega peças prontas dentro do contrato no módulo em que trabalha, e a revisão é do portão e da captura, não de reescrever o estilo da outra. Quem decide a divisão é o responsável pelo projeto.

## Bloco para colar no início de qualquer pedido de arte

```text
Siga rigorosamente docs/CONTRATO_ARTE_PROCEDURAL.md. Antes de escrever, leia
src/render/reference/barrelReference.ts e src/render/draw.ts.
- Aplique as 9 camadas na ordem (sombra de contato, silhueta com curvas, volume com
  gradiente, detalhe de material com clip, peças secundárias em 3 passadas, oclusão,
  contorno único #142a2a, detalhes de profundidade, brilho #fff6dc por último).
- Rampa de 3 tons por material; variações com shade()/mix(); luz da esquerda e de cima.
- Sem Math.random/Date.now/imagens; variação por hashString(id); origem no chão;
  save/restore balanceados.
- Registre a peça em tests/helpers/artAssets.ts e rode npm test até passar. Não baixe
  pisos nem edite as regras do contrato para passar.
- Entregue com a captura de `npm run art:preview` (e uma extra para estados/variantes) e uma frase por camada.
Não diga que está pronto sem mostrar a saída do teste e a captura.
```

## Fiscalização de peças subterrâneas (correção da brecha)

`src/render/cave.ts` continua sendo uma **composição** de mundo e atlas;
a exceção em `NOT_AN_ASSET` não cobre formas físicas desenhadas dentro dela.
As formações rochosas, raízes, cristais e escadas agora pertencem a
`src/render/caveDetails.ts`, onde cada tema tem dois pintores classificados
como `prop` em `tests/helpers/artAssets.ts`. Não baixar `FLOORS.prop`.

Além dos pisos normais, `tests/cave-art-contract.test.ts` exige `clip()`
nas peças (detalhes do material recortados na silhueta), caminho com volume
e diversidade de cores, `save/restore` balanceados e determinismo em **seis
temas**. O mesmo teste observa as composições completas de caverna e atlas
com o gravador, sem chamar de "prop" uma planta de 42×30 tiles. A lista de
exceções está agora travada no teste: qualquer nova exceção pede alteração
revisável no portão, não apenas uma string arbitrária no registro.

Limitação honesta: esses testes ainda não certificam beleza, composição
artística, direção de luz por pixel nem desempenho no aparelho físico. A
galeria `cavernas-regionais.png` e os testes de navegador continuam sendo
etapas obrigatórias de revisão; jamais aprovar só por métricas.

### Evidência adicional do relevo

A captura inicial das seis cavernas enquadra apenas a posição inicial perto
da escada e pode esconder completamente as paredes, produzindo uma imagem
enganosamente homogênea. `npm run art:preview` agora gera também
`cavernas-paredes.png`: cada uma das seis regiões é fotografada junto a uma
parede **real**, escolhida pela planta transitável da própria caverna. Não
aprovar a qualidade ambiental usando somente o retrato perto da escada.

### Faces de parede auditadas

As bordas de rocha deixaram de ser apenas retângulos e linhas dentro de
`paintFloor`. `drawCaveWallFace` fornece uma silhueta de pedra facetada,
sombra de contato, veios recortados, fenda em três passadas e contorno
irregular, para bordas ao sul e leste. Cada orientação de cada bioma é
registrada como peça `prop`; os pisos do portão permanecem intactos.
