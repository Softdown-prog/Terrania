# ADR 0225 — Os monstros passam a ser 3D pré-renderizado (só os monstros)

**Estado:** aceito pelo dono em 2026-12-05, depois de ver o piloto do Gigante de Gelo (ADR 0224) parado e lutando no jogo de verdade. **Só os monstros.** O resto (herói, montarias, cenário, construções, NPCs) continua desenhado por código.

## Decisão
1. **Formato único.** Toda criatura de sprite tem uma folha PNG de 8 colunas × 3 linhas em `public/creatures/<espécie>.png`: colunas 0 a 5 a caminhada, 6 e 7 o preparo do golpe (a meio caminho e no auge); linhas 0 de frente, 1 de costas, 2 de lado (olhando para a direita; a esquerda é o espelho). `src/render/sprites/spriteCell.ts` escolhe a célula (regra pura); `src/render/creatures/shared/creatureSprites.ts` guarda o **registro** (`CREATURE_SPRITES`: arquivo, tamanho da célula, escala, pés, sombra, altura da barra de vida) e pinta (`renderSpriteCreature`); o painter de cada espécie tem **uma linha** que pergunta ao registro e, se a folha não chegou, cai no desenho por código dele.
2. **O desenho por código fica.** Continua registrado em `tests/helpers/artAssets.ts` e dentro de todos os pisos do contrato de arte: é a reserva enquanto a folha carrega, quando a rede falha e nos testes em Node.
3. **Escala do mundo.** 1 px da célula = 1 unidade do mundo (`pxPerUnit: 1`), o herói tem cerca de 37 unidades; o tamanho de cada monstro vem do modelo 3D (o gigante tem ~75, o dobro do herói; no piloto estava do tamanho do herói por erro de escala, corrigido aqui). A barra de vida sobe até a cabeça (`barY` por espécie).
4. **Peso.** Cada folha até 250 KB e **todas juntas até 12 MB** (`tests/creatures/sprite-registry.test.ts`); subir o teto exige motivo neste ADR. Folhas fora do orçamento de JS. Quando passarem de ~4 MB, carregar por região (só quando o jogador chega lá).
5. **Exceção ao "100 % procedural"** continua fechada: `PRERENDERED_SPRITE_FILES` em `tests/art-contract.test.ts` agora é `spriteSheet.ts` + `creatureSprites.ts`; espécie nova de sprite NÃO precisa de arquivo novo na lista, só de uma linha no registro.
6. **Ordem de conversão** (um lote por vez, com prévia lado a lado para o dono aprovar antes de seguir): **Norte** (as 24 espécies já feitas, depois o L6: Gigante Ancião e Dragão Boreal já nascem 3D), depois Centro, Sul, Oeste e Leste. Cada lote: modelo no Blender por código (`scripts/sprites3d`), folha, linha no registro, teste de caminhada/respawn (regra do dono) e captura no jogo.
7. **Kit compartilhado do Blender** (gelo, pelo, osso, couro, olhos brilhantes, câmera, luz, ciclo de caminhada por tipo de corpo: bípede, quadrúpede, voador, serpente, blob): sai do segundo modelo em diante, quando houver dois casos para generalizar bem; o gigante é o primeiro caso.

## O que se perde / limites conhecidos
- **Ferimento no corpo** (pingentes e espinhos que caíam): o sprite não perde; barra de vida e clarão de golpe continuam. Variantes "ferido" são possíveis depois.
- **Três vistas** (sem diagonais), **6 quadros** de caminhada, luz assada (não reage a dia e noite).
- A qualidade do 3D depende do modelo de cada criatura: o gelo do gigante ainda parece massinha; vamos melhorar o kit conforme os lotes.
- Um erro de escala só aparece vendo no jogo: cada lote deve ser conferido numa captura do jogo, ao lado do herói.

## Verificação
- `tests/creatures/sprite-registry.test.ts` (5 testes): formato 8 × 3, o registro só tem espécies regionais de verdade e `/creatures/<espécie>.png`, cada folha existe como PNG RGBA do tamanho exato e até 250 KB, os números do jogo cabem na célula, as folhas juntas até 12 MB e nenhuma folha sem registro.
- `tests/regions/north-ice-giant-sprite.test.ts` (14 testes): a vista, a célula (limiares exatos), o espelho, um `drawImage` com a célula e a posição certas, barra de vida em `barY` e sombra com o raio do registro, avisos do golpe, espécie sem registro intacta e o desenho de reserva.
- Mutação à mão: 11 estragos no registro, na célula e no quadro; os que sobreviveram (espécie sem registro, folha ainda não chegou, raio da sombra) viraram asserções; todos pegos.

## Guia de uso
O passo a passo para converter cada criatura, a ordem dos lotes, os limites medidos e as regras para quem continuar estão em [docs/CRIATURAS_3D.md](../CRIATURAS_3D.md); a decisão do dono está em [docs/DECISOES_TOMADAS.md](../DECISOES_TOMADAS.md).
