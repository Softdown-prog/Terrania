# ADR 0224 — Piloto 3D: o Gigante de Gelo como sprite pré-renderizado

**Estado:** aceito como **piloto de uma só criatura**, a pedido do dono (2026-12-05: "tá muito cara de Paint"). Decide se o jogo passa a usar arte pré-renderizada em 3D; não converte mais nenhuma criatura. **O dono aprovou o caminho para os monstros: ver o ADR 0225** (formato único, registro de folhas, orçamento e ordem de conversão; o tamanho do gigante também foi corrigido lá).

## Contexto
O desenho por código (formas e degradês no Canvas) tem um teto de qualidade: sem volume de verdade, sem luz e sombra vindas de um modelo. Mostrei ao dono um teste fora do jogo (modelo 3D do Gigante de Gelo, feito por código no Blender 5.3, ao lado do desenho atual) e ele aprovou o piloto dentro do jogo. Isto muda a premissa "tudo é arte procedural" (`docs/CONTRATO_ARTE_PROCEDURAL.md`): por isso há uma exceção fechada, descrita abaixo.

## Decisão
1. **A folha** `public/creatures/ice-giant.png` (1024 × 384, 177 KB): 8 colunas × 3 linhas de células de 128 px. Linhas: 0 de frente, 1 de costas, 2 de lado (olhando para a direita). Colunas 0 a 5: a caminhada (o quadro `n` é a fase `n/6` do ciclo, a mesma `sin(fase)` do desenho); 6 e 7: o preparo do arremesso (braço no meio do caminho; braço no alto com o bloco de gelo). Mesma câmera nos 24 quadros (ortográfica, 28° de elevação, luz fixa no canto), então os pés ficam sempre em (64, 112) da célula.
2. **Como nasce:** `scripts/sprites3d/ice_giant.py` modela o gigante por código (formas suavizadas, gelo com subsuperfície e relevo, pelo, chifres e pingentes de cristal, saia de pele, cinto de ossos com caveira, punhos com espinhos) e renderiza os 24 quadros com o Cycles do Blender (`pip install bpy==5.3.0 pillow`; `python scripts/sprites3d/ice_giant.py -- <pasta> 256 64 all`). `scripts/sprites3d/build_atlas.py` reduz para 128 px (com alfa pré-multiplicado, sem halo) e junta na folha. Cerca de 1 minuto no total, numa CPU de 4 núcleos.
3. **O desenho no jogo:** `renderIceGiantCreature` pergunta a `renderIceGiantSprite`; se a folha já chegou, pinta **um `drawImage`** da célula certa (`paintSpriteFrame`, `src/render/creatures/shared/spriteFrame.ts`) com a mesma sombra, o mesmo gingado de passo, o mesmo clarão de golpe, o mesmo anel de preparo e a mesma barra de vida das criaturas desenhadas (os três avisos agora vivem em `creatureOverlays.ts`, usados também por `wave3Frame`). **Não passa pela luz comum** (`drawLit`): a luz já vem assada no 3D. O carregamento é preguiçoso (`src/render/sprites/spriteSheet.ts`); **sem a folha (carregando, falha de rede, testes em Node) vale o desenho por código de antes, inteiro**, registrado e dentro de todos os pisos do contrato de arte.
4. **A vista de quem anda:** o motor ganhou `RegionalMonster.vertical` (-1 de costas, 0 de lado, 1 de frente; `src/actors/heading.ts`, regra pura: vertical só domina quando passa de 1,2 vezes o horizontal). É dado só para o desenho: não decide movimento nem golpe. O lado esquerdo é a folha espelhada. Parado diante do herói, vira para ele.
5. **Exceção fechada ao "100 % procedural":** `tests/art-contract.test.ts` ganhou `PRERENDERED_SPRITE_FILES` (hoje 2 arquivos); só eles podem citar imagem e `.png`. Aleatório e relógio continuam proibidos para eles. Arquivo novo na lista exige ADR e o aval do dono. O contrato de arte foi atualizado com a exceção.
6. **Peso:** a folha é um arquivo à parte (não entra no orçamento de JS). `tests/regions/north-ice-giant-sprite.test.ts` limita a folha a 250 KB.

## O que se perde (sem rodeio)
- **Ferimento no corpo:** o desenho por código perdia pingentes da barra e espinhos dos punhos conforme a vida caía; **o sprite não** (a barra de vida e o clarão do golpe continuam). Se o dono aprovar o caminho, dá para assar variantes "ferido".
- **Só três vistas** (frente, costas, lado), sem diagonais. **Só 6 quadros** de caminhada; o estado visual do jogo arredonda a fase em 8 passos, então dois dos 6 quadros duram um passo a mais (imperceptível, mas existe).
- **Ainda não visto no jogo completo:** conferi o gigante pelo renderizador do jogo num navegador de teste (três vistas, caminhada, preparo, espelho, barra e anel), não numa partida de verdade.
- O gelo ainda lembra massinha em vez de cristal; as pernas ficaram curtas; a costas é um manto branco liso. Dá para melhorar com mais tempo de modelagem.

## Custo projetado (se virar padrão)
Esta folha: 177 KB para 24 quadros. Para as 60 criaturas regionais com 3 vistas, algo como **10 MB** (comprimindo as cores, talvez metade; não testado). O orçamento de JS (3.000 KB) não muda, mas será preciso carregar por região, só quando o jogador chega lá. Cada criatura nova é um modelo 3D novo (partes de pelo, chifres e gelo se reaproveitam).

## Fora desta fatia
Converter as outras criaturas; variantes de ferimento; diagonais; levar o mesmo processo às montarias, ao herói e às construções; uma folha por região com carga sob demanda; luz que reage ao dia e à noite (a luz assada é fixa).

## Verificação
- `tests/regions/north-ice-giant-sprite.test.ts` (12 testes): regra da vista (limiar 1,2, valores inválidos), a criatura que anda guarda a vista nos quatro sentidos e olha para o herói parada, a célula (linha pela vista, coluna pela passada e pelo preparo, limiares exatos, fase negativa e de várias voltas), espelho só de lado e só à esquerda, **um `drawImage` com a célula e a posição certas**, flip desfeito, avisos (barra, clarão, anel, sombra), **o desenho de reserva sem a folha** e a folha (assinatura PNG, 1024 × 384, RGBA, até 250 KB).
- Mutação à mão: 36 estragos nas quatro peças (vista, célula, desenho do quadro, motor); três sobreviveram na primeira rodada (valor inválido só no vertical, limite de movimento comparado à própria constante, sombra do sprite) e viraram asserções; todos pegos.
- **Caminhada e respawn:** `ice-giant` já estava na amostra do mundo e na lista do respawn de `tests/creatures/walk-audit.test.ts`; o movimento não mudou (só ganhou o campo `vertical`).
- Contrato de arte e luz: `tests/art-contract.test.ts` (exceção fechada) e `tests/lighting.test.ts` (as molduras seguem pintando a barra e o clarão depois do corpo iluminado).
