# ADR 0254 — Ipê-amarelo 3D na transição Centro–Norte

**Data:** 2026-12-06. **Decisão:** autorização do dono para integrar na `main`, condicionada à validação de build, testes, Playwright desktop/Android e qualidade visual.

## Origem e reprodução

- A7 Forge 2D: `Softdown-prog/A7-forge-2D-/tools/visitor_forge_2d/examples/park_tree_ipe_amarelo_01.json` (blob `484ebb16aaa5f6d6da384466140b870bbaaad1aa`, seed 73191).
- CH Blender: branch `art/terrania-ipe-amarelo-preview-20261206`; workflow run [47687203247](https://github.com/Softdown-prog/Ch_blender/actions/runs/47687203247), Blender 5.3; PNG RGBA 164×174 px, 35.551 bytes, hash SHA256 `a10593721575cb681627a72bb47ea10279dee9fcd0b290f1ae48fee1ff3ebf09`.
- Receita de produção versionada em `scripts/scenery3d/ipe-amarelo.recipe.json`, gerador `scripts/scenery3d/ipe_amarelo.py` e exportador `scripts/scenery3d/export_ipe_amarelo.py`. A referência dimensional e de câmera segue ADR 0243; não há Blender em runtime.

## Local e funcionamento

Somente árvores do mundo já geradas em `ground=forest` e bioma `woodland`/`meadow`, a norte da região central, na faixa de mistura (Y negativo, `REGION_BLEND_START_TILES` a `REGION_BLEND_END_TILES`), perto do eixo Centro–Norte (|X| ≤ 1250). A influência efetiva do Norte deve ser ≥ 0,04 e ≤ 0,30, e a do Centro ≥ 0,60; 38% das árvores elegíveis viram ipê por hash determinístico de coordenadas e seed.

A escolha modifica **apenas** `Scenery.kind` na lista visual de `WorldRenderer`, nunca `getTile`, `isWalkable`, spawn, save, vegetação de neve, frutos ou colisão. Pintura regional `north-ipe` cadastrada no registro do Norte, com fallback Canvas amarelo enquanto o PNG não carrega ou falha. Render na mesma ordenação de props existentes.

## Segurança e validação

O arquivo é um PNG nativo pré-renderizado, carrega no loader compartilhado, com tamanho máximo 80 KiB, 164×174 RGBA, base dos pés medida em (81,04; 165,48) e projeção com 82×87 no Canvas. Manter a árvore verde 3D e a arte dos pinheiros intactas. Conferir testes de seleção determinística, fallback, arquitetura, tipagem, build e Playwright Chromium desktop/Android antes de mesclar; **não promover se um check falhar**.
