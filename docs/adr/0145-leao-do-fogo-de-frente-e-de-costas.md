# ADR 0145 — O Leão do Fogo anda de frente e de costas

**Estado:** aceito (segunda montaria com as vistas do [ADR 0144](0144-montaria-de-frente-e-de-costas.md); pedido do dono em 2026-12-03). A mecânica (escolha da vista, cache, pernas do cavaleiro, ligação na cena) já existia; esta fatia só **acrescenta um par de desenhos** ao registro `AXIAL_MOUNTS`.

## Decisão
1. **De frente** (`drawLionFront`, `src/render/creatures/mounts/fireLionAxial.ts`): o peito e o tronco largos, as quatro patas (as dianteiras na frente, as traseiras mais escuras e abertas atrás), a **juba em chamas em duas camadas** em volta do **rosto de frente** (bochechas, orelhas de brasa, olhos de fogo que piscam, focinho claro com nariz e boca, bigodes).
2. **De costas** (`drawLionRear`): a juba aparece por trás dos ombros, o dorso e a garupa musculosa com a divisão no meio, as duas patas traseiras e a **cauda** que cai balançando e termina no **tufo de fogo**.
3. **Patas.** As do kit `axial.ts` (só levantam, uma de cada lado, nada quando parado), com o pé de **almofada** (`paw`) que o kit já sabia desenhar. As medidas vêm do corpo de lado (`FIRE_LION_BODY`), então o leão continua mais baixo e atarracado que o cavalo; o cavaleiro senta na altura própria dele (`mountRiderLift`, 31).
4. **Kit.** `blob` e `muscle` saem do desenho do cavalo e viram `axialBlob`/`axialMuscle` em `axial.ts`, para as próximas montarias reusarem; o cavalo passa a importá-los (nada muda no desenho dele).

## Fora desta fatia
As outras montarias sem as vistas (o Alce e o Unicórnio vieram no [ADR 0146](0146-alce-e-unicornio-de-frente-e-de-costas.md); restam Cabra, Urso, Grifo Sombrio, Lagarto, Besouro, Hipocampo) e as diagonais.

## Verificação
`tests/mounts/axial.test.ts` passa a rodar cada teste de desenho por montaria com as vistas (figura própria de frente e de costas, passada, independência do espelho e chamada do desenho certo). Os cinco desenhistas novos estão em `tests/helpers/artAssets.ts` (contrato de arte, pisos intactos). Teste de mutação das mesmas trocas do ADR 0144, agora também no leão.
