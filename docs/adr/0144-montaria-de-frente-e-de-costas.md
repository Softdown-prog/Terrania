# ADR 0144 — A montaria anda de frente e de costas (Cavalo de Batalha primeiro)

**Estado:** aceito (primeira fatia; pedido do dono em 2026-12-02: "melhorar o caminhar das montarias que atualmente andam somente de lado"). Fecha o item "a montaria olhando para cima ou para baixo" que o [ADR 0092](0092-heroi-montado.md) deixou fora.

## Problema
Montada, a montaria só tinha dois desenhos: virada para a direita ou para a esquerda (o espelho). Andando para baixo ou para cima da tela ela deslizava de lado, com o herói sentado em cima olhando para a frente.

## Decisão
1. **Três vistas.** `MountRide` ganha `view?: "side" | "front" | "back"`. Sem `view` (ou `"side"`) tudo continua como antes: o desenho de lado e o espelho. `stepRide` só guarda `front` e `back`; qualquer outro valor vira "de lado", e assim a chave do cache de quadros (ADR 0090) não muda para quem anda de lado.
2. **Qual vista.** `rideOf` (`src/render/hero/ride.ts`) escolhe pelo olhar do herói: quase reto para baixo (`|x| < 0,45` e `y > 0,55`) é **de frente**; quase reto para cima (`y < -0,55`) é **de costas**; `|x| > 0,6` ou `|y| < 0,4` é **de lado**. Na faixa do meio fica a vista de antes, para o joystick passar por valores intermediários sem piscar. A memória é por herói (como a do lado em que olha) e `resetRideMemory` a zera. As diagonais continuam de lado nesta fatia (o corpo já está girado para o lado em que andam).
3. **Só quem tem as vistas.** `rideOf(player, id, time, axial)`: com `axial` falso a vista é sempre de lado. A cena pergunta `mountHasAxialView(mount)` (registro `AXIAL_MOUNTS`, `src/render/creatures/mounts/axialMounts.ts`); hoje **só o Cavalo de Batalha**. As outras nove montarias seguem de lado até receberem o seu par de desenhos, sem quebrar nada.
4. **Desenho.** Kit comum `src/render/creatures/shared/anatomy/axial.ts`: `axialLifts` (de frente ou de costas a pata não balança para a frente e para trás; ela só **sobe e desce**, um lado de cada vez, e nada quando parado) e `drawAxialLeg` (osso afilado com joelho e casco, que encolhe ao levantar). `warhorseAxial.ts` tem `drawWarhorseFront` (peito, pescoço com crina pelos dois lados, cabeça de frente com orelhas, olhos, focinho e freio) e `drawWarhorseRear` (garupa, coxas, manta da sela, cauda). O corpo sobe e desce com o lombo (`mountBob`), como no desenho de lado, e a luz comum de pré-renderizado vale igual.
5. **Cavaleiro.** Com `view`, `renderHero` desenha **as duas pernas**, uma de cada lado do tronco do animal (joelhos abertos e pés nos estribos, com o balanço de `riderPose`), e a mão livre fica no centro em vez de deslocada para o lado em que a montaria olha. A cena não desloca mais o herói para o lado da sela (`mountRiderShiftX`) nessas vistas, pois a sela está no meio.

## Fora desta fatia
As outras montarias (o Leão do Fogo veio no [ADR 0145](0145-leao-do-fogo-de-frente-e-de-costas.md); restam Cabra da Montanha, Alce Imperial, Urso das Cavernas, Unicórnio de Prata, Grifo Sombrio, Lagarto das Areias, Besouro de Carga, Hipocampo das Marés), a vista de três quartos nas diagonais e a rédea desenhada até a cabeça de frente.

## Verificação
`tests/mounts/axial.test.ts` (14 testes: registro, `stepRide`, escolha da vista com folga e limites, memória por herói, entradas ruins, pernas, desenho próprio de frente e de costas e a passada, independência do espelho, montaria sem vistas, pernas e mãos do cavaleiro, ligação na cena e no cache) e as atualizações de `tests/rider-motion.test.ts`. Registro dos três desenhistas em `tests/helpers/artAssets.ts` (contrato de arte, pisos intactos). Teste de mutação: 14 trocas nos limites da vista, na memória, nas pernas, no cache, na escolha frente/costas, no cavaleiro e na cena, **todas pegas** (duas sobreviveram à primeira rodada e ganharam teste).
