# ADR 0228 — Leste: Caranguejo de Coral Gigante em 3D

**Estado:** integração na main autorizada pelo dono; validação visual e CI final ainda pendentes. O dono autorizou iniciar os monstros do Leste em paralelo ao Norte (2026-12-05). A antiga branch de geografia está defasada; não misturar transporte/mapa com esta conversão visual.

## Decisão
- Modelo individual em `scripts/sprites3d/east/coral_crab.py`, receita em `scripts/sprites3d/recipes/coral-crab.recipe.json` e PNG individual no contrato existente `public/creatures/coral-crab.png`. Não mover as pastas compartilhadas nem modificar o estúdio, motor, colisão, atributos, loot ou IA. O painter procedural continua integral como fallback.
- Fonte: [CH Blender, run 47539061672](https://github.com/Softdown-prog/Ch_blender/actions/runs/47539061672), kit Terrania fcf46d2, bpy 5.3.0, Cycles 64 samples, 480 px por quadro, folha RGBA 1280×480 de 169034 bytes, SHA256 542c4ce5236984278879c1d4e467ccb02ddd2462a5cfbf34d2c34f8464c4e27e. Bytes recuperados do artefato aprovado e hash Git conferido, não recriados.
- Três vistas, seis quadros de caminhada (0 parado), dois de preparo; lado esquerdo espelhado pelo jogo. Célula 160, pivô (80,106), 1,5 px/unidade, sombra 25, barra -45. Largura antiga ~90 é estimativa do desenho (pinças ±45), não medição rasterizada. Frente da folha ~84 unidades, lateral ~51; confirmar escala na prévia e captura do jogo antes de fechar o ADR. Se a lateral parecer pequena, ajustar modelo/receita e re-renderizar, sem alterar alcance.
- Auditoria em terreno real do Leste: caminhada e respawn de 285s, mais os portões genéricos de sprite e receita. Regenerar índices; executar Node 24, testes, build, bundle e prévia pelo painter real. A captura do jogo é exigida antes da promoção.

## Aceite ainda pendente

A aprovação estrutural do CH Blender não substitui os checks do Terrania, comparação visual com o herói e aprovação da integração em jogo. Nenhum deploy solicitado nesta fatia. A próxima espécie prevista é Serpente da Tempestade.
