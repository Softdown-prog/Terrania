# ADR 0139 — O companheiro desenhado na tela (C1b)

**Estado:** aceito (fatia C1b de `docs/COMPANHEIROS.md`; só a superfície; as cavernas vêm no C1d).

## Decisão
1. **O mesmo desenhista do herói.** O companheiro é desenhado por `renderHero`, com a figura montada em `src/render/companion/companionView.ts` (`companionView`): vocação, direção, passos, golpe e a arma na mão vêm do `Companion` da simulação, sem copiar o desenhista e sem regra de jogo na arte. Cada vocação segura a arma do catálogo que o nível dele já libera (a arma é o `weaponId` novo de `CompanionProfile`), faz a pose de conjurar, atirar ou golpear só durante o golpe, e veste o conjunto inicial da vocação (`startingGearFor`; o Cavaleiro nasce sem nada). Tem um id interno próprio (`companion`) para as suavizações dele não se misturarem com as do herói.
2. **A marca verde-água** (`src/render/companion/companionMarker.ts`, peça `prop` registrada no contrato de arte): um anel de luz no chão que respira e uma seta que flutua sobre a cabeça, para o jogador nunca confundir o companheiro com o herói nem com um NPC. Duas camadas (`ground` por baixo, `above` por cima), como o brilho de cura; a seta sobe junto se o herói estiver montado (`lift`).
3. **Ligação:** `SurfaceFrame.companion` (opcional) entra em `drawWorldView`, que põe o companheiro na mesma ordem de profundidade dos outros personagens e o desenha só se estiver perto da tela.

## Defeito achado e corrigido nesta fatia
O motor (C1a, ADR 0133) **salvava** o companheiro, mas `loadLocalSave` **descartava** o campo ao carregar: ao recarregar a página ele sumiria. Ainda não aparecia para o jogador (o recrutamento só chega no C1c). `loadLocalSave` agora o devolve normalizado (`normalizeCompanion`); vocação inválida ou lixo continua sendo "sem companheiro". Teste de unidade e de navegador (recarregar a página).

## Fora desta fatia
O companheiro dentro das cavernas (C1d), recrutar nas guildas e a linha dele no HUD (C1c), levar dano e voltar no Templo (C2).

## Verificação
`tests/companion-view.test.ts` (figura por vocação, arma por nível, golpe só durante o golpe, save de ida e volta, marca, ligação), `tests/browser/companion-view.spec.ts` (as quatro vocações, sem companheiro, recarregar; desktop e Android; conta os pixels da marca), contrato de arte. Teste de mutação: 34 trocos, todos pegos depois de 5 lacunas fechadas com testes. Revisão visual: capturas das quatro vocações ao lado do herói (arco do Arqueiro, cajado do Mago, espada do Cavaleiro no nível 100, bordão do Druida).
