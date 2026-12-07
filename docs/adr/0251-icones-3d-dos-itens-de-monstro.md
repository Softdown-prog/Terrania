# ADR 0251 — Ícones 3D pré-renderizados dos itens de monstro

**Estado:** implementado; pedido do dono em 2026-12-06 ("passa esses itens para 3D pré-renderizado no CH Blender").

## Contexto
Os itens que os monstros deixam (presa, couro, carne, frasco, cristal... 154 nomes) tinham ícones procedurais em SVG (ADR 0239). O dono pediu que eles também sejam 3D pré-renderizados, como os monstros (ADR 0224), e que o trabalho passe pelo CH Blender.

## Decisão
- **A regra de aparência não muda** (ADR 0239): nome do item -> forma (44) + paleta de três tons. O que muda é o desenho: cada forma ganhou um modelo 3D de verdade em `scripts/sprites3d/loot_icons.py` (Blender por código, reaproveitando o `kit.py`: mesma câmera de 28 graus e mesma luz das criaturas, materiais do kit, cores em espaço linear).
- **Um ícone por combinação forma + paleta que o jogo usa** (115 combinações para os 154 nomes), não um por nome: `scripts/sprites3d/dump-loot-looks.mts` lê o catálogo e a função `lootLook()` e grava `scripts/sprites3d/loot/looks.json`. O Blender pinta o modelo da forma com as três cores da paleta (principal, sombra e brilho viram os três materiais do modelo; vidro, líquido, gel, metal e madeira são materiais próprios).
- **Folha única** `public/loot/loot-icons.png`: células de 64 px (render em 192 px, redução por LANCZOS com pré-multiplicação, igual às criaturas), 12 colunas x 10 linhas, 375 KB. `scripts/sprites3d/build_loot_atlas.py` monta a folha e gera `src/app/loot-icon-atlas.ts` (chave `forma|a|b|c` -> posição). Com `palette` a folha cai para 228 KB mas aparecem manchas nos géis e vidros, então ficou sem redução de cores.
- **No jogo:** `app-loot-icon` mostra o ícone 3D (fundo CSS na folha) quando `lootAtlasCell(look)` acha a combinação; senão desenha o SVG de reserva (item novo ainda sem render). Nenhuma regra de jogo mudou (nome, quantidade, venda e descrição são os mesmos).
- **Trava:** `tests/loot/loot-icon-atlas.test.ts`: tamanho e formato da folha, todo item de monstro com ícone 3D, nenhuma combinação sobrando e `looks.json` igual à tabela. Item novo pede novo render (`loot_icons.py` + `build_loot_atlas.py`).

## Como refazer
```
node --experimental-strip-types scripts/sprites3d/dump-loot-looks.mts > scripts/sprites3d/loot/looks.json
python -m bpy-env scripts/sprites3d/loot_icons.py -- <pasta> 192 48          # python que tem bpy 5.3
python3 scripts/sprites3d/build_loot_atlas.py <pasta> public/loot/loot-icons.png 64 --ts src/app/loot-icon-atlas.ts
```
Teste rápido de uma forma: `... loot_icons.py -- <pasta> 160 24 <looks.json> fang,vial` (filtro por nome da forma).

## CH Blender
O mesmo script roda no CH Blender pelo workflow `terrania-loot-icons.yml` (disparo manual, kit do Terrania fixado por commit, mesma imagem de render sem rede), que devolve a folha como artefato com SHA-256, no molde do bake de criaturas (ver `tools/terrania/handoffs/loot-icons/` no Ch_blender).

## Pontos de atenção
- Ícones lidos a 44 a 60 px: modelos simples, silhueta clara e brilho forte. Fios finos (teia, corda, colares) ficam finos e dependem do tamanho.
- Itens de mesma forma e mesma paleta compartilham o ícone (como já era), e a cor do ícone vem da paleta, não do nome.
- Não cobre os desenhos próprios de poções, comidas e equipamentos (`app-item-icon`) nem os loots raros do Sul.

Execucao no CH (run 47607505062, `kit_ref` 17e5ad1f): 115 icones, folha 768x640, 376.139 B, mesmas posicoes do atlas (`loot-icon-atlas.ts` identico). Os bytes da folha nao batem com a publicada (48 amostras aqui; 64 no CH) e, mesmo com 64 amostras, o Blender nao repete byte a byte entre maquinas (re-render local: 375.308 B). Por isso `identicalToPublishedSheet` sai falso e nao e criterio de aprovacao: a folha do jogo continua a gerada no repositorio, e o CH serve de prova de que o kit renderiza sozinho, sem rede, e de segunda fonte visual.
