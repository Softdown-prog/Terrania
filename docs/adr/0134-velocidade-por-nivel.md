# ADR 0134 — A velocidade de caminhada cresce com o nível

**Estado:** entregue em 2026-11-29, a pedido do dono ("um leve aumento na velocidade gradual da caminhada conforme o nível do personagem aumentar").

## O que mudou
- **A conta** (`src/engine/character/walkSpeed.ts`): **+0,1% por nível**, em linha reta, de **0 no nível 1 até +9,9% no nível 100** (cerca de +10%, o teto que o dono não contestou). Números propostos: o dono ajusta lá (`WALK_SPEED_BONUS_PERCENT_PER_LEVEL`). Nível inválido conta como 1; acima do nível máximo vale o do máximo.
- **Vale para as quatro vocações, em cima da velocidade da própria vocação:** o multiplicador do herói é `speedPercent da vocação / 100 × (1 + bônus do nível)`. O Arqueiro continua mais ágil que os outros (1,10 no nível 1 e 1,10 × 1,099 no nível 100).
- **Onde entra:** em `Player.speedScale`, que a caminhada **na superfície** (por tiles) e **na caverna** (passo livre) já multiplicam, junto com a lentidão de efeitos e a montaria. O motor passa a defini-la **pelo nível**: ao criar o herói do save, ao renascer, **e na hora em que o herói sobe de nível** (dentro de `grantExperience`, que serve o herói da superfície e o da caverna; a caverna copia o valor de quem entra e devolve ao sair).
- **Não é salvo:** sai sempre do nível, então saves antigos e novos são iguais, e um herói de nível alto que carrega o save já anda mais depressa.
- **O companheiro** ([ADR 0133](0133-companheiro-c1a-motor.md)) acompanha pela corrida de alcance que ele já tem (quanto mais longe do herói, mais depressa), então não precisou de mudança.

## Medido
Em um segundo andando em linha reta, o nível 100 anda **9,9% a mais** que o nível 1 (por tiles e no passo livre), o nível 50 fica no meio e o Arqueiro segue na frente.

## Testes
`tests/walk-speed.test.ts` (6): a fórmula (0, 0,1 por nível, 9,9 no 100, nível inválido e acima do máximo, sempre crescente, o teto é o nível máximo do jogo); a velocidade da vocação vezes o bônus; o herói do mundo (nível do save, mundo novo, renascer, e nada de novo no save); **subir de nível acelera na hora** (o `grantExperience` do herói, do Arqueiro e de quem não tem o campo, e um abate que sobe o nível num mundo de verdade); a **distância andada em um segundo** (cerca de 9,9% a mais no 100, o 50 no meio, o Arqueiro na frente, e o passo livre da caverna); e a ligação no código (sem sorteio nem relógio). **Mutações:** 12 tentadas (a taxa, o nível menos 1, o teto, o nível máximo, a velocidade da vocação, a divisão por cem, a subida de nível, o nível antigo e o novo, o campo opcional, e as duas pontas no mundo: criar e renascer), todas pegas.

## O que fica de fora
- **Mostrar o bônus na tela** (por exemplo, "Velocidade +5%" na ficha do herói): não foi pedido; fica como ideia.
- **A velocidade dos monstros** não muda (o dono pediu só a do jogador).
