# ADR 0202 — Mais lagos congelados no Norte

**Estado:** aceito. Fatia da Região Norte (visão do dono: lagos congelados; `docs/PLANO_DAS_REGIOES.md`, seção 10). Continua o ADR 0187 (arte do gelo) mexendo no **terreno**.

## O que se achou
Medido em três faixas de 1000×1000 tiles do polo (semente 842136): o lago congelado ocupava ~10,7% do chão, em ~90 a 150 manchas, a maior com ~5 600 tiles (cerca de 75×75). O dono pediu lagos **maiores e mais numerosos**.

## Decisão
1. Novo arquivo `src/world/north/lakes.ts` (só importa `world/random`), fonte única do terreno e dos testes:
   - **Lagoas** (`pondNoise`, escala de 9 tiles + recorte de 4): abaixo de `POND_THRESHOLD = 0,14` o tile é lagoa. Muitas, pequenas, em todo o Norte forte (peso do Norte ≥ 0,6).
   - **Grandes lagos** (`greatLakeNoise`, escala de 52 tiles + recorte de 11): abaixo de `GREAT_LAKE_THRESHOLD = 0,2` o tile é parte de um grande lago, só no coração do polo (peso ≥ 0,78).
2. `src/world/terrain.ts`: a água do frio extremo passa a ser `terrain < 0,22` (o ruído antigo, intocado) **ou** `isNorthLake(...)`. O centro, as vias principais (que continuam caminho) e a terra limpa em volta da capital seguem como antes; a geleira só nasce em neve seca, então nunca fica dentro d'água.
3. A arte (`frozenLake`) e os monstros dos lagos (morsa, foca, banshee, espírito, lobo) não mudam: eles já olham o bioma `frozen-lake`.

## Efeito medido
Água do polo de ~10,7% para ~16,5% (faixa mais fria: ~25%); manchas de ~150 para ~1 000 por 1000×1200 tiles; maior mancha de ~5 600 para ~7 500 tiles. Na faixa de transição (0,6 a 0,78) só entram lagoas, para o gelo não engolir a borda com o Centro.

## Fora desta fatia
Bando de corvos, lotes L2 a L6 de monstros, cidade, cavernas, masmorra e missões do Norte.

## Verificação
`tests/regions/north-lakes.test.ts` (14 testes): constantes e valores de referência dos ruídos; lagoa e grande lago em pontos conhecidos; limites de peso; nenhum lago extra fora do Norte; só lagoas na transição (1 171 tiles); contagem exata numa faixa de 1000×100 (10 689 extras, 25 443 de água, 0 geleira na água); água acima de 20% e ao menos 1,4 vez o ruído antigo; lagos antigos preservados; estrada livre; centro sem água; sem importar de outras regiões. Mutação à mão (21 variações em `lakes.ts`): 20 mortas; a que sobrevive troca `<` por `<=` no limiar, equivalente num ruído contínuo.
