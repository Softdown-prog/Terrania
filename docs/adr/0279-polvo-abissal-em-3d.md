# 0279 — Polvo Abissal dos Recifes em 3D pré-renderizado

O Polvo Abissal do Leste passa a usar o sprite aprovado no CH Blender. O modelo preserva o manto roxo, os olhos amarelos, as ventosas e os oito braços, que alternam o movimento. A escala e a leitura foram comparadas com o desenho anterior e o Cavaleiro.

Uma folha RGBA V2 de 8×4 células de 160 px guarda repouso, cinco fases do GIF aprovado em cada direção e dois quadros de repouso para o preparo. Nenhuma direção usa espelhamento. A tinta de preparo é desenhada por Canvas sobre a folha; o desenho anterior continua como reserva. O ataque, a cegueira, a locomoção, o nascimento e o saque não mudam.

Fonte: `scripts/sprites3d/east/abyssal_octopus.py`. Receita e hash: `scripts/sprites3d/recipes/abyssal-octopus.recipe.json`.
