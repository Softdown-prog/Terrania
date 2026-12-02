# ADR 0142 — A ordem Esperar/Seguir do companheiro (C2a)

**Estado:** aceito (primeira fatia do C2 de `docs/COMPANHEIROS.md`: "ordens simples do jogador").

## Decisão
1. **Duas ordens.** `CompanionOrder` (`companionOrder.ts`) é `follow` (padrão: segue o herói e luta ao lado dele, como no C1) ou `wait`. Quem fica com a ordem é o próprio `Companion` (`order`), e a simulação a alterna por `toggleCompanionOrder()` (devolve a nova ordem, ou `null` sem companheiro).
2. **Esperando, ele não anda.** Fica onde está: não segue o herói, não corre atrás de monstro e **não reaparece junto do herói** quando este se afasta mais de 16 tiles (só uma coordenada inválida o recoloca). Isso serve para guardar uma porta, uma escada ou uma passagem enquanto o herói explora.
3. **Esperando, ele ainda luta, mas só perto de si.** A procura de alvo passa a ser em volta **dele mesmo** (e não do herói), e o alvo que o herói marcou não o puxa. Ele golpeia o que chega ao alcance da arma e ignora o resto.
4. **A ordem acompanha o herói pelas escadas.** `joinHero` (entrar e sair de caverna, trocar de andar) leva o companheiro para perto do herói, mas **mantém a ordem**: quem esperava continua esperando no ponto onde chegou.
5. **Não vai para o save.** Ao recarregar a página ele volta a seguir (o mais seguro: ninguém perde o companheiro parado num lugar esquecido). Dispensar e recrutar de novo também voltam ao padrão.
6. **Tela.** Um botãozinho **Esperar/Seguir** ao lado da linha "Companheiro: …", que ganha "(esperando)"; só existe com companheiro recrutado. O HUD só repassa o clique (`onCompanionOrder`); a regra mora no motor.

## Fora desta fatia
Levar dano, cair e voltar no Templo, recuar quando fraco, curar (C2b+); a ordem "atacar o alvo"; mais de um companheiro (C3).

## Verificação
`tests/companion-order.test.ts` (11 testes: padrão, seguir como controle, ficar parado, não reaparecer, golpear ao alcance, não perseguir, não ser puxado pelo herói nem pelo alvo marcado, `joinHero` mantém a ordem, simulação, ligação do jogo/HUD/tela), `tests/browser/companion-order.spec.ts` (botão e linha no jogo de verdade; desktop e Android). Teste de mutação: 7 trocas na `Companion.update` pegas (as 5 guardas de espera, `waiting = false` e `waiting = true`).
