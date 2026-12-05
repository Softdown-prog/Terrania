# ADR 0187 — Lago congelado do Norte (arte do gelo)

**Estado:** aceito. Segunda fatia da Região Norte (visão do dono: lagos congelados e geleiras; `docs/PLANO_DAS_REGIOES.md`, seção 10).

## O que se achou
Os lagos congelados (11% do Norte medido) eram desenhados como água comum pintada de azul-claro: costa em **escada de tiles**, **ovais escuras repetidas** em grade, **vitórias-régias**, **ondas** e **espuma** animadas (água corrente num lago de gelo), e **juncos verdes** na margem de neve. Nada lembrava gelo. O lago negro do Sul já tinha uma camada própria (ADR 0039); o Norte não.

## Decisão
1. Nova pasta do Norte `src/render/north/terrain/frozenLake/` (palette, coverage, shade, layer, index), no mesmo molde do lago negro, mas **sem importar do Sul** (as regiões não se importam, `tests/region-boundaries.test.ts`).
2. `shadeFrozenLake` (pura): uma amostra a cada 4 px, ampliada com suavização. Costa orgânica que passa pela borda do tile (a colisão não muda) com ondulação limitada; gelo opaco de 0,5 de cobertura para dentro, com manchas de gelo grosso e fosco sobre gelo fino e azul; **rachaduras** (`cracksAt`: fios quase retos, uma rede clara e outra escura, quebrados em trechos) só longe da borda; brilhos de geada raros; **monte de neve** translúcido na margem; **fio branco** na linha d'água.
3. Em `src/render/terrain.ts`: a camada entra depois do lago negro e antes dos detalhes por tile; o lago congelado **não pinta mais** a água genérica (ovais, onda, vitória-régia) nem o junco da margem.
4. Em `src/render/WorldRenderer.ts`: o gelo **não ondula nem faz espuma**.
5. O terreno não muda: onde há lago congelado, a colisão e os monstros que vivem nele (`frost-banshee`, `frost-spirit`, `glacial-wolf`) ficam como estavam.

## Fora desta fatia
Geleiras (paredes e blocos de gelo na borda do polo), lagos congelados maiores e mais numerosos, pedras sem musgo na neve, os monstros do Norte, a cidade e as missões.

## Verificação
`tests/regions/north-frozen-lake.test.ts` (18 testes): arquivos no lugar; chunks de exemplo; cobertura e ondulação limitada; cores; pureza e semente; gelo opaco, azulado e com manchas; rachaduras claras e escuras (frequência, redes diferentes, efeito no brilho, só longe da borda); costa perto da borda do tile; monte de neve só na margem; fio branco; emenda entre chunks; camada nula sem gelo e sem Canvas; ligação no terreno e no renderizador. Mutação à mão (19 variações em `shade.ts`): 18 mortas; a que sobrevive só mexe na faixa de transição da trava de rachaduras (0,62 → 0,55), sem efeito visível. Conferido a olho no jogo (captura do lago em −2506, −7000): costa orgânica, gelo com gradiente e fios de rachadura, neve na margem.
