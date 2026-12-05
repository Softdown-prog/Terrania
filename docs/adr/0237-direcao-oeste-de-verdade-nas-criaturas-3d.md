# ADR 0237 — A direção oeste de verdade nas criaturas 3D (4ª linha da folha)

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224). Pedido do dono em 2026-12-05: "gerar a direção oeste para todas as criaturas que estão sem até agora, num lote só".

## Contexto
Desde o piloto (ADR 0224) a folha tinha 3 linhas: frente, costas e lado olhando para a direita. Quando a criatura andava para o oeste o jogo espelhava a linha do lado. O dono notou que as criaturas do Norte "só têm 3 direções". O espelho inverte a luz (o sol fica do lado errado) e troca o lado de tudo que é assimétrico (escudo, arco, espinhos brilhantes do yeti, mão da arma).

## Decisão
- A folha passa a ter **8 colunas × 4 linhas**: a linha 3 é o **oeste**, a criatura olhando para a esquerda, renderizada de verdade no Blender (mesmo estúdio, mesma luz, mesmos 6 quadros de caminhada e 2 de preparo).
- **Estúdio:** `terrania_creature_studio_v1.json` ganhou a vista `west` (giro do root −90°, oposto ao `side`) e `sheet.rows = 4`. O `kit.run` renderiza as 4 vistas; o novo modo `west` renderiza só a 4ª (o `ice_giant.py`, que tem pipeline próprio e gira ao contrário, ganhou o mesmo modo com +90°).
- **Sem refazer o resto:** `scripts/sprites3d/add_west.py` junta a linha nova às 3 de antes, que ficam pixel a pixel como estavam; o `build_atlas.py` já monta 4 linhas para criaturas novas.
- **Jogo:** `spriteCell(..., hasWest)` usa a linha 3 quando a criatura anda ou prepara o golpe para a esquerda de lado; `renderSpriteCreature` liga `hasWest` quando a imagem tem altura de 4 células. Folha antiga de 3 linhas continua espelhando (não quebra espécie nenhuma).
- **Escopo (num lote só):** as **28 folhas**: as 24 do Norte, as 3 do Centro deste PR (nasceram já com o oeste) e o Caranguejo de Coral do Leste.
- **Peso:** a linha nova custou em média ~35 KB. Duas folhas passariam de 250 KB (Yeti Boreal e Mamute da Tundra), então foram reduzidas a 256 cores (como as demais já eram); ficaram com 171 e 172 KB. Total das folhas: ~4,3 MB (teto de 12 MB).

## Verificação
`check_sheet.py` (agora 8x4, 32 células) aprova as 28 linhas do oeste (a única falha é antiga: o preparo do arremesso do Gigante de Gelo encosta no topo da linha 2, coluna 7). Testes: `sprite-registry` (linha 3 para o oeste, fallback espelhado para folha de 3 linhas) e `north-ice-giant-sprite`. A prévia (`preview.mjs`) ganhou duas colunas: oeste andando e oeste preparando o golpe.

## Pontos de atenção
- **Validador do CH Blender** (`tools/terrania/runtime_contract.py`, outro repositório) ainda exige 8x3; as 28 folhas passam nele recortando as 3 primeiras linhas (exceto o pivô antigo do Gigante de Gelo). Atualizar o contrato por lá é um PR separado.
- O Gigante de Gelo (piloto) tem pivô e preparo fora do contrato desde o início; não foi mexido aqui.
- Criaturas novas: rode as 4 vistas (o kit já faz isso) e monte com `build_atlas.py`.
