# 0278 — Serpente Abissal da Tempestade em 3D pré-renderizado

A Serpente Abissal da Tempestade do Leste passa a usar a folha aprovada no CH Blender. A coluna flexível em S leva junto as placas da barriga e os cristais; a câmera fixa do estúdio gera frente, costas e os dois perfis sem espelhamento. A largura do perfil na escala do jogo fica próxima à do desenho Canvas.

A folha RGBA V2 usa 8×4 células de 160 px. A coluna 0 é repouso; as colunas 1–5 amostram as fases 0, 2, 5, 7 e 10 de 12 do GIF aprovado. As colunas 6 e 7 repetem o repouso. O indicador de conjuração compartilhado e o ataque elétrico do jogo continuam, sem uma animação nova de ataque. O desenho Canvas permanece como reserva.

Receita: `scripts/sprites3d/recipes/storm-serpent.recipe.json`. A ficha, o nascimento, a locomoção, os ataques e o saque não mudam.
