# ADR 0243 — Árvore verde Blender 3D no cenário Canvas

**Status:** aprovado pelo dono para integração em 2026-12-06. **Escopo:** apenas `tree` comum com `variant <= 0.9`. Experimento originário: branch `experiment/world-terrain-blender-prerender-20261205`, commit de aprovação artística `eba7f62b31e7df1f0931c5ca101e00d4f9182700`.

## Contexto

O protótipo de árvore foi criado com geometria Blender real, nove volumes de copa orgânica, 234 tufos e 504 folhinhas, sem textura 2D colada sobre uma árvore falsa. Foi comparado ao sprite extraído do `src/render/scenery.ts` no GitHub Actions; o usuário aprovou a prévia e pediu colocar a árvore no jogo. O motor continua Phaser/Canvas 2D; não há render 3D em tempo real.

## Decisão

1. Preservar todas as regras do motor, spawn, colisões, sementes e interações; mudar apenas o desenho de `tree` comum em `src/render/scenery.ts`.
2. Carregar o arquivo `public/scenery/broadleaf-3d.png` por `src/render/props/broadleaf3D.ts`, usando o leitor já existente `src/render/sprites/spriteSheet.ts`, sem ampliar `PRERENDERED_SPRITE_FILES` do contrato. PNG inclui tronco e copa, desenhados **uma só vez**.
3. Rasterizar a 164×174 pixels com transparência e desenhar a 82×87 unidades, pés em (0, 3), preservando escala por variante, espelhamento por `hash2` e pequena oscilação pelo tempo do jogo. A sombra de contato fica num sprite Canvas com cache 2× e é blitada, evitando gradiente novo por árvore a cada quadro.
4. Enquanto o PNG carrega, falha ou tem dimensões incompatíveis, desenhar a árvore procedural antiga, intacta. `pine` e `winter` permanecem procedurais em todos os casos.
5. Guardar a receita Blender e o exportador em `scripts/scenery3d/`, inclusive teto de 80 KiB; o original é o verdadeiro render, não uma imagem sintetizada por IA. Não gerar Blender no navegador nem por frame.
6. Exigir `architecture:check`, `typecheck`, `npm test`, `build`, cobertura do caminho prerender/fallback e inspeção do jogo no Chromium desktop e Android emulado antes do merge.

## Riscos e rollback

A troca de `null` (carregando) para PNG num frame posterior pode alterar transitoriamente a aparência, mas nunca a física ou posição; falha de rede mantém Canvas. Diversidade da copa diminui para uma geometria base, compensada em parte por seed de escala/flip e oscilação. Para rollback, remover o ramo de imagem sem apagar o original procedural. Não promover o protótipo de terreno 3D inteiro, apenas a árvore aprovada.

## Proveniência e reprodução

Receita: `scripts/scenery3d/broadleaf.py` (copiada da experiência aprovada). Exportador: `scripts/scenery3d/export_broadleaf.py`, requer Python com Pillow. Com Blender instalado:

```sh
blender -b -t 2 --python-exit-code 1 --python scripts/scenery3d/broadleaf.py -- /tmp/terrania-broadleaf-3d.png
python3 scripts/scenery3d/export_broadleaf.py /tmp/terrania-broadleaf-3d.png public/scenery/broadleaf-3d.png
```

O teste mede os bytes, a forma RGBA e o encaixe. Alterações futuras precisam de nova captura real e aprovação artística.
