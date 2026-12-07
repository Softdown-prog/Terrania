# ADR 0261 — RGBA completo e limite de 1 MiB por spritesheet

**Data:** 07/12/2026. **Decisão do dono:** elevar o limite individual de folhas pré-renderizadas sem sacrificar a qualidade das cores. Escopo: criaturas e NPCs do Terrania.

## Nova regra (vale para próximos renders)

1. Teto de **1 MiB = 1.048.576 bytes por PNG** em `public/creatures/` e `public/creatures/npcs/`. O limite anterior de 250 KiB foi substituído nos testes desses assets.
2. **PNG RGBA completo 8 bits/canal**: 24 bits RGB + 8 bits alpha (32 bits por pixel), não uma paleta limitada a 256 cores nem 16 bits por canal. Preservar cor, transparência, degradês, silhueta e antialias.
3. **Otimização PNG sem perda**. Não aplicar quantização por padrão nem automaticamente ao estourar o orçamento. `palette` e `palette=N` em scripts legados só com solicitação explícita, revisão lado a lado e motivo documentado.
4. **Teto de 8 MiB de RGBA decodificado por atlas**; manter 8 colunas e 4 linhas, direções independentes, pivôs e tamanhos de célula aprovados.
5. **Teto total atual de 12 MiB para todas as folhas de criaturas e NPCs**, sem aumento nesta decisão. Um sprite pode ter até 1 MiB, mas o conjunto não ganha carga total ilimitada. Preservar carregamento sob demanda conforme a espécie aparece e fallback procedural.
6. Qualquer futura elevação do teto total depende de inventário, bytes transferidos e cache, memória decodificada, Playwright Chromium desktop e Android, e, quando possível, teste em celular físico. Nunca sacrificar combate, IA ou colisão para caber no orçamento.

## Evidência

O piloto [CH Blender PR #19](https://github.com/Softdown-prog/Ch_blender/pull/19) comparou 160, 256 cores e RGBA em renders verdadeiros. Caranguejo de coral RGBA ~191,5 KiB, serpente da tempestade RGBA ~318,6 KiB, NPC Rukh RGBA ~131,8 KiB: todos cabem no novo teto individual. Reduzir a 256 cores pode degradar gradientes e alterar bordas com alpha. As medições do piloto **não comprovam FPS no Android físico** nem autorizam aumentar o orçamento total.

## Execução e compatibilidade

- Fonte única: `scripts/sprites3d/atlas_policy.json`; portões: `tests/creatures/sprite-registry.test.ts` e `tests/creatures/npc-sprites.test.ts`.
- `build_atlas.py` e `add_west.py` falham acima de 1 MiB/8 MiB decodificados **antes de salvar**, sem degradar automaticamente a paleta.
- **Não regerar nem modificar** sprites atuais ou suas receitas e hashes. Receitas históricas que usaram `render.palette` continuam válidas como registro, sem valer como padrão para assets futuros.
- O CH Blender tem contratos próprios (inclusive limite experimental de 250.000 bytes em exportadores antigos). **Esta decisão no Terrania não atualiza automaticamente o CH Blender, os workflows, o container VPS ou o deploy**; sincronizá-los é uma tarefa separada antes de qualquer promoção que dependa de um limite maior.
- Novos renders exigem prévia, revisão in-game e CI com arquitetura, testes, build, desktop/Android e checks pertinentes. `main` só recebe alterações validadas.
