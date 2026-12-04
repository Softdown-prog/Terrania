# ADR 0143 — O companheiro leva dano, cai e volta (C2b)

**Estado:** aceito (segunda fatia do C2 de `docs/COMPANHEIROS.md`). O dono decidiu em 2026-11-29 que os companheiros "caem e voltam no Templo"; os números abaixo são **propostos** e ficam em `companionHealth.ts` (o dono ajusta num lugar só).

## Decisão
1. **Vida.** O companheiro tem `hp` e `maxHp`. A vida máxima é **70%** da de um herói da mesma vocação e nível (`companionMaxHp`: a conta do herói, com o `hpPercent` da vocação, vezes 0,7): ajuda, mas é mais frágil que o herói. Subir de nível aumenta o máximo e dá a diferença de vida. A vida **não vai para o save**: ao carregar, ele volta inteiro.
2. **Golpe de contato, sem mexer nos monstros.** Os monstros continuam mirando só no herói. O companheiro é quem confere, a cada passo, se um monstro vivo está colado nele (28 px) e à vista; se está, leva o **golpe de contato do catálogo** (`Slime.contactPower`, um acessor novo e só de leitura, que serve também as espécies regionais). Vale o golpe **mais forte** entre os colados (não soma todos), no máximo um a cada 1,2 s. A defesa do herói não vale para ele. Na zona segura (a vila) ele não leva golpe.
3. **Recuperação.** Sem golpe por 6 s, ele recupera 3% da vida máxima por segundo, devagar, sem passar do máximo. Qualquer golpe zera a contagem.
4. **Cair.** Com a vida em zero ele **cai**: perde alvo, golpe e movimento, não anda, não ataca, e **some da tela** (a superfície e a caverna não o desenham). Continua recrutado (a linha da tela diz "caiu").
5. **Voltar (o "Templo").** Duas saídas: (a) o herói **renasce** (no Templo ou onde for o ponto dele): o companheiro volta inteiro junto dele (`OfflineSimulation.respawn`); (b) o herói fica **5 s em zona segura** com ele caído: ele volta inteiro, junto do herói (descansou). Fora disso, caído, ele não volta (nem ao sair da caverna), para a queda ter peso.
6. **Tela.** A linha passa a "Companheiro: Cavaleiro 52/70" (ou "(caiu)", e "(esperando)" quando for o caso), e uma **barrinha de vida** fina aparece sobre ele só quando falta vida (verde, âmbar abaixo de 50%, vermelha abaixo de 25%); é um desenho simples de retângulos na cena (função não exportada, fora do contrato de arte). O HUD só troca o sinal quando algo mudou (a vida muda a cada quadro).

## Fora desta fatia
Recuar quando fraco, curar (o Druida), o aviso na tela "seu companheiro caiu" e o "atacar o alvo" (C2c+); levar dano de golpes à distância e de efeitos (veneno, queimadura): hoje só o contato; mais de um companheiro (C3).

## Verificação
`tests/companion-health.test.ts` (14 testes: vida por vocação e nível, intervalo entre golpes, alcance, parede, morto, golpe mais forte, recuperação, queda, volta em zona segura, contagem reiniciada, zona segura sem dano, nível, renascer, desenho e ligações) e as atualizações de `companion-recruit.test.ts`, `tests/browser/companion-order.spec.ts`. Teste de mutação: 17 trocas na regra de vida/queda/volta, na simulação, na conta e na vista, **todas pegas**.
