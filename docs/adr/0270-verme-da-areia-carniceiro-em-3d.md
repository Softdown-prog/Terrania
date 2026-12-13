# ADR 0270 — Verme da Areia Carniceiro pré-renderizado

O Verme da Areia Carniceiro usa a geometria e a iluminação aprovadas na
prévia do CH Blender. A folha PNG RGBA tem quatro vistas renderizadas
separadamente, com seis fases de ondulação e duas poses de preparo. O
pivô é fixo; a cauda fica junto ao chão e os anéis acompanham a onda.
A troca é só visual. A mordida subterrânea, as verificações de colisão,
os atributos e os saques continuam no jogo como antes. O desenho
procedural é mantido como reserva enquanto o PNG carrega ou se falhar.

- Receita: `scripts/sprites3d/recipes/carrion-sandworm.recipe.json`.
- Render: `scripts/sprites3d/south/carrion_sandworm.py -- <quadros> 444 48 all` com bpy 5.3.0.
- Folha: `build_atlas.py <quadros> public/creatures/carrion-sandworm.png 148`.
- Carimbo: `stamp_recipe.py carrion-sandworm 5.3.0`.
