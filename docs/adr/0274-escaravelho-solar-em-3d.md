# ADR 0274 — Escaravelho Solar pré-renderizado

Usar a carapaça de bronze e ouro aprovada, com sulcos no dorso e disco
solar. As seis pernas alternam o apoio em dois tripés; o ciclo não
duplica a oscilação de marcha do jogo. As quatro vistas são renderizadas
separadamente, sem espelhar. A folha mantém a largura de célula de 89
unidades da prévia e inclui seis quadros de locomoção e dois de preparo.

O Canvas original permanece como alternativa enquanto a folha carrega
ou se estiver indisponível. IA, pulso solar, atributos e saque não mudam.

- Receita: `scripts/sprites3d/recipes/solar-scarab.recipe.json`.
- Render: `python scripts/sprites3d/south/solar_scarab.py -- <quadros> 360 48 all`, bpy 5.3.0.
- Folha: `python scripts/sprites3d/build_atlas.py <quadros> public/creatures/solar-scarab.png 120`, PNG RGBA.
- Carimbo: `python scripts/sprites3d/stamp_recipe.py solar-scarab 5.3.0`.
