# ADR 0256 — Moradores (NPCs) em 3D pré-renderizado

Data: 2026-12-06. Segue o ADR 0252 (jogo 2D com arte pré-renderizada no Blender; ordem: monstros → prédios e cenário → montarias e NPCs → camadas do herói → terreno) e o pedido do dono: "passe os NPCs pelo CH Blender e depois commit na main".

## O que entrou

Os 33 moradores com aparência própria (vila, capital, Sul, Norte etc.) viram folhas 3D pré-renderizadas no mesmo formato V2 das criaturas (8 colunas × 4 linhas: frente, costas, leste e oeste de verdade). O desenho por código de `src/render/npcs.ts` continua como reserva (folha carregando, falha de rede ou NPC sem folha).

- **Um modelo, 33 folhas:** `scripts/sprites3d/npc.py` monta o corpo do kit (`biped.py`) e veste cada NPC a partir de `scripts/sprites3d/npcs/roster.json` (cores da túnica, barra, adereço, pele, cabelo, barba, avental, espécie e largura, as mesmas de `NPC_LOOKS`). Cabelo curto, longo, coque e careca; orelhas de duende, elfo e orc; presas de orc e troll; chifres do diabrete; capuz da Mira; oito adereços na mão direita do desenho (cajado, pergaminho, martelo, adaga, balança, frasco, chicote, lanterna).
- **Receita única:** `scripts/sprites3d/npcs/npc.recipe.json` (estúdio, enquadramento, registro, resolução, paleta e carimbo de cada folha com bytes e sha256, gravado por `stamp_npcs.py`).
- **Quadros:** colunas 0 a 5 caminhada (0 = parado), 6 e 7 aceno com a mão esquerda do desenho. O jogo mostra o aceno, alternando 6 e 7, quando o jogador está ao alcance da conversa; mostra a caminhada só quando o NPC anda (`npcPositionAt(...).walking`); a vista segue o lado para onde o NPC olha (para o jogador), como já era no desenho por código.
- **Registro único** (`src/render/sprites/npcSprites.ts`): célula 96, 1,45 px por unidade, pés em (48, 79), sombra 13 (multiplicada pela largura do NPC até 1,4). Altura do corpo ≈ 42 unidades, a do desenho antigo. Nome, "!" de conversa e missão continuam sendo desenhados por código por cima.
- Folhas em `public/creatures/npcs/<id>.png` (pasta própria para não passar de 200 arquivos em `public/creatures`), originalmente geradas com limite de 250 KiB cada, carregadas sob demanda quando o NPC aparece. **Atualização posterior (ADR 0261):** novas folhas têm teto de 1 MiB em RGBA completo, sem reescrever as 33 imagens históricas.

## Testes

`tests/creatures/npc-sprites.test.ts`: roster = lista do jogo = NPCs com aparência; registro do jogo = receita; cada folha existe, 768×384, RGBA 8 bits/canal, ≤1 MiB (ADR 0261) e bate com o carimbo; escolha de vista e de quadro; pintura só com a folha certa (senão devolve `false` e o desenho por código assume).

## Refinação das silhuetas e passagem pelo CH Blender (2026-12-07)

Pedido do dono: os moradores ainda pareciam clones. O modelo ganhou variação por papel no `roster.json` (altura 0,70 a 1,12, largura, tamanho da cabeça, curvatura das costas, barriga, ombreiras de aço, saia longa, capa, chapéu de aba, de mago, boné, mitra, lenço e turbante). Ex.: Pip e Zinha baixinhos de cabeça grande, Gorrak largo com ombreiras, Mirage curvada, Mestra Arcana e Sacerdotisa de saia longa com chapéu de mago e mitra.

As 33 folhas foram renderizadas no **CH Blender do GitHub** (`Softdown-prog/Ch_blender`, branch `claude/terrania-npc-bakes`): um pedido V2 por morador (`<id>.npc-v2.001`), kit fixado em `16b52ce1`, Blender 5.3.0, 64 amostras, preflight de 32 poses com margem de 2 px, verificação de movimento e orçamento V2. Os 33 passaram. As folhas e as evidências (relatório e manifesto com SHA-256) foram publicadas no branch `terrania-bake-output` do Ch_blender; `scripts/sprites3d/install_ch_npcs.py` confere pedido, kit, Blender, amostras e SHA-256 de cada folha contra o relatório e o manifesto, reduz a folha do CH (sem paleta) a 80 cores e grava em `public/creatures/npcs/`. A receita guarda a origem em `chBake` e os hashes das folhas instaladas em `outputs.sheets`.

O CH recusou duas coisas que o preview local não pegava, e as duas foram corrigidas no `npc.py`: o cajado do Gorrak e do Khemet saía do quadro (cortava o topo do sprite; agora o comprimento é limitado, e o Gorrak ficou em 1,12 porque o braço do aceno encostava no topo) e a caminhada de 6 quadros só tinha 3 poses distintas (agora 5).

## O que NÃO foi verificado

- Nenhuma captura do jogo de verdade (desktop e Android, com o herói ao lado) para medir a escala dos NPCs ao lado do herói e das casas; o tamanho veio do desenho antigo (≈ 44 px do chão ao topo do cabelo), não de medição no jogo.
- A folha entregue pelo CH não tem paleta (150 KB em média); a redução a 80 cores é do jogo e não passa pelo validador do CH. O CH marca todas como `candidate-not-approved`: a aprovação visual no jogo continua pendente.
- Adereços pequenos (frasco, lanterna, adaga) têm poucos pixels; o rosto tem poucos pixels no tamanho do jogo.
