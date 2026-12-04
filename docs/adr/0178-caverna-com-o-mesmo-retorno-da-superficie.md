# ADR 0178 — Dentro da caverna: anel no alvo e retorno visual do golpe, como na superfície

**Estado:** aceito (relato do dono em 2026-12-04: dentro das cavernas o dano que se leva "não aparece" com a animação de fora, e o monstro escolhido não fica circulado).

## O que se achou
A superfície, a cada quadro, chama `Effects.update` (faíscas do golpe, números de dano `−N` sobre o monstro e sobre o herói, manchas de gel, tremor de tela quando o golpe acerta e quando o herói é ferido) e desenha o anel dourado `drawCombatTarget` aos pés do alvo escolhido. A caverna (`tickCave` / `CanvasScene.renderCave`) só andava a **magia** (`effects.spells.update`) e não desenhava mais nada disso: o golpe e o dano não davam retorno e o alvo não ficava marcado.

## Decisão
1. `tickCave` passa a chamar `effects.update(dt, herói, monstros)` (que já anda a magia dentro), no lugar de `effects.spells.update`, e pede o mesmo tremor de tela da superfície: 0,25 quando o golpe fere um monstro e 0,65 quando o herói é ferido.
2. `renderCave` recebe o `Effects` inteiro (antes só `SpellBolts`) e o id do alvo escolhido: depois da vista da caverna desenha o anel dourado no monstro-alvo (se ele está na caverna) e então as manchas, as faíscas, os números e a magia (`renderGround`, `render`).
3. Como `Game` já chama `effects.reset()` ao entrar e ao sair da caverna, o histórico de vida dos monstros da superfície não vaza para dentro.

## Fora desta fatia
A montaria que some ao entrar na caverna (próxima fatia); a explicação do que servem os cogumelos e coletáveis das cavernas (outra fatia, de texto e missões); mais erros nas cavernas, a levantar com o bot de QA.

## Verificação
`tests/monsters/cave-feedback.test.ts` (6 testes), com o `tickCave` real: o golpe que fere o monstro treme a tela com 0,25; o dano no herói treme com 0,65 e, sem dano, não treme; com a pausa nada anda; a magia do Mago continua ferindo; e o `renderCave` real (num contexto gravado) pinta o anel tracejado do alvo escolhido e nada a mais quando não há alvo ou o alvo não está na caverna. Três dos testes **falham sem a mudança** (conferido). O auxiliar `tests/helpers/caveModeHost.ts` agora usa o `Effects` verdadeiro e anota os tremores.
