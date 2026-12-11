# ADR 0263 — Slime comum em 3D pré-renderizado

O Slime inicial (`slime`, não o `moss-slime`) usa a folha nativa criada com o estúdio Terrania.
A prova visual foi aprovada pelo dono em 11/12/2026. O restante do bestiário não muda.

- Fonte: `scripts/sprites3d/slime.py` e `recipes/slime.recipe.json`; CH Blender `0dc197e`, bpy 5.3.0, Cycles em CPU com OIDN, 64 amostras, 288 px por render.
- A folha RGBA tem 768 × 384 px, células de 96 px, pivô (48, 71), 116.590 bytes e 32 renders independentes: sul, norte, leste e oeste. Seis poses de salto e duas de preparo por linha, sem espelhar.
- O pré-teste do CH Blender passou nas 32 poses, com margem geométrica mínima de 35,3881 px antes da redução; a auditoria da folha não emitiu alertas. Largura frontal em repouso: 27,36 unidades no jogo.
- O renderer usa a fase de pulo já calculada e olha na direção do herói. O desenho original continua disponível se a folha falhar, durante o primeiro carregamento e durante a reação ao golpe. Vida, dano, colisão, saque e nascimento não mudam.
- A cópia local do jogo desenhou a folha em encontros naturais nas quatro direções, em desktop e Android emulado. Ambos percorreram também as duas poses de preparo na vista sul.

O SHA-256 da folha fica carimbado na receita. Para reproduzir, rodar o modelo no bpy 5.3.0 com `-- <quadros> 288 64 all`, empacotar com `build_atlas.py` sem paleta e executar `check_sheet.py <folha> 96`.
