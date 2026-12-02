# ADR 0141 — O companheiro dentro das cavernas (C1d)

**Estado:** aceito (fatia C1d de `docs/COMPANHEIROS.md`).

## Decisão
1. **O mesmo companheiro, ligado à sala.** O `Companion` da simulação (o que foi recrutado e vai para o save) não é copiado: a sala da caverna (`CaveRoom`) recebe o mesmo objeto por `joinCompanion(companion, heroLevel)` e o move a cada quadro, dentro de `update`, **antes** do golpe do herói (os caminhos do arco e do cajado terminam o quadro com `return`; depois deles o companheiro nunca andaria). Ele usa os monstros, a colisão e o alvo marcado pelo herói da própria sala, com `safeZone: false` (caverna não é zona segura).
2. **Mesmo caminho de recompensa.** O que o companheiro derruba entra em `CaveRoom.defeat`, o mesmo ponto onde cai o que o herói derruba: sai da sala, deixa saque no chão e vai para a lista de vitórias que `applyCaveVictories` entrega à simulação (experiência, materiais, missões e o abate no save). Nenhuma regra de recompensa nova.
3. **Acompanha por todo o caminho.** O jogo (`Game`) o traz ao entrar na caverna e ao trocar de andar (`bringCompanion`: ele chega junto do herói, no ponto livre mais perto) e o devolve à superfície ao sair (`OfflineSimulation.regroupCompanion`). `Companion.joinHero` zera o alvo, o golpe e o movimento do lugar de antes. O nível que decide a arma é lido da simulação a cada quadro (`heroLevel`), então subir de nível dentro da caverna já troca a arma dele.
4. **Desenho.** Um ajudante único na cena (`drawCompanion`, em `CanvasScene.ts`) desenha a marca no chão, o mesmo desenho do herói e a marca sobre a cabeça; a superfície e a caverna usam o mesmo, e na caverna ele entra na fila de profundidade dos baús e do saque.

## Fora desta fatia
Levar dano, cair e voltar no Templo (C2); mais de um companheiro (C3); a guilda do Druida.

## Verificação
`tests/companion-cave.test.ts` (chegada, luta, recompensa ao herói, seguir, alvo marcado, nível, zona segura, voltar à superfície, ligação do jogo e da cena), `tests/browser/companion-cave.spec.ts` (entrar de verdade na Gruta dos Slimes com o companheiro, e sem ele; desktop e Android). Teste de mutação: 28 trocos pegos; 1 equivalente (zerar o relógio de procura em `joinHero`: sem alvo ele já procura de novo, e o alvo já é zerado).
