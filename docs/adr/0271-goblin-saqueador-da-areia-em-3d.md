# ADR 0271 — Goblin Saqueador da Areia pré-renderizado

O goblin recebe a versão aprovada do CH Blender, com turbante, bolsa,
lenço e adaga. Olhos, orelhas e fio da adaga receberam contraste local
para leitura no tamanho do jogo, sem alterar a escala ou o filtro global.
Quatro direções reais, seis fases do ciclo (a primeira serve de repouso)
e duas poses de preparo do arremesso de areia. O efeito de areia continua
procedural; ficha, dano, fuga, hitbox e saque permanecem inalterados.
O desenho Canvas permanece como reserva para folha ausente ou inválida.

- Receita: `scripts/sprites3d/recipes/sand-goblin.recipe.json`.
- Render: `scripts/sprites3d/south/sand_goblin.py -- <quadros> 288 48 all`, bpy 5.3.0.
- Folha: `build_atlas.py <quadros> public/creatures/sand-goblin.png 96`, RGBA.
- Carimbo: `stamp_recipe.py sand-goblin 5.3.0`.
