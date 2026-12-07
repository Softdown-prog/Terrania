# ADR 0255 — Ícones 3D pré-renderizados dos itens do inventário do jogador

**Estado:** implementado; pedido do dono em 2026-12-07 ("itens do inventário do jogador que ainda faltam passar no CH Blender... depois faz merge na main").

## Contexto
O ADR 0251 passou para 3D os itens que os monstros deixam. Faltavam os ícones de `app-item-icon` (espadas, cajados, bordões, arcos, equipamentos de cada vocação, poções, comidas, moedas e raridades do Sul), 82 ao todo, ainda em SVG. Segue o ADR 0252: o jogo continua 2D, a arte é 3D pré-renderizada no Blender por código, e o desenho por código fica de reserva.

## Decisão
- **Um modelo 3D por ícone**, em `scripts/sprites3d/item_icons.py` (reaproveita `loot_icons.py` e o `kit.py`: mesma câmera de 28 graus e mesma luz). As cores vêm de `scripts/sprites3d/items/palettes.json` (até 4 cores por id, extraídas dos próprios SVG para o ícone 3D manter a identidade do desenho antigo: o Cajado Brasa continua vermelho, a Espada de Cobre continua cobre).
- **Folha única** `public/loot/item-icons.png`: células de 64 px (render em 192 px, 48 amostras, LANCZOS com pré-multiplicação), 10 colunas x 9 linhas, ~260 KB. `scripts/sprites3d/build_item_atlas.py` monta a folha e gera `src/app/item-icon-atlas.ts` (a posição de cada ícone é o índice do seu id).
- **No jogo:** `app-item-icon` mostra o 3D (fundo CSS na folha, `.i3d`) quando o id está na folha **e** a peça não pertence a um conjunto de roupas do Mago com cor própria (`set`): nesse caso o SVG continua, porque o tingimento do conjunto (ADR 0080) vem de variáveis CSS que só o SVG usa. Sem ícone na folha, o SVG de reserva aparece. Nenhuma regra de jogo mudou.
- **Trava:** `tests/loot/item-icon-atlas.test.ts` (tamanho e formato da folha, todo `@case` do componente com 3D e nenhum 3D sem SVG, `palettes.json` com os mesmos ids na mesma ordem da folha). Ícone novo pede novo render.

## Como refazer
```
python scripts/sprites3d/item_icons.py -- <pasta> 192 48 [filtro]      # python que tem bpy 5.3
python3 scripts/sprites3d/build_item_atlas.py <pasta> public/loot/item-icons.png 64 --ts src/app/item-icon-atlas.ts
```

## Limites honestos
- Render feito localmente com Blender 5.3; o CH Blender (pino 4.2.3) **não** foi executado para este lote, só foi usado o mesmo kit. O workflow `terrania-loot-icons.yml` pode ser apontado para `item_icons.py` depois, como segunda fonte.
- Ícones fracos mas aceitos pelo dono do projeto na prévia: peitoral, escudo e ferrão. Sem captura real do inventário no jogo (desktop/Android) nesta entrega.
- Conjuntos de cor do Mago continuam em SVG.
