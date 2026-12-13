# ADR 0273 — Diabrete de Miragem pré-renderizado

Diabrete de fogo dourado, sem pés nem asas, com chamas deformadas em
3D e brasas visíveis em quatro direções reais. A folha inclui seis
fases do ciclo e duas poses de preparo. A oscilação vertical do corpo
é feita pelo jogo, não duplicada no sprite; as pontas das chamas e as
brasas se movem dentro da folha. O desenho Canvas anterior continua de
reserva. Faíscas do ataque, cegueira, IA, atributos e saque não mudam.

- Receita: `scripts/sprites3d/recipes/mirage-imp.recipe.json`.
- Render: `scripts/sprites3d/south/mirage_imp.py -- <quadros> 306 48 all`, bpy 5.3.0.
- Folha: `build_atlas.py <quadros> public/creatures/mirage-imp.png 102`, RGBA.
- Carimbo: `stamp_recipe.py mirage-imp 5.3.0`.
