# ADR 0146 — O Alce Imperial e o Unicórnio de Prata andam de frente e de costas

**Estado:** aceito (terceira e quarta montarias com as vistas do [ADR 0144](0144-montaria-de-frente-e-de-costas.md); o dono pediu em 2026-12-03 seguir com esses dois). A mecânica é a mesma; esta fatia só **acrescenta dois pares de desenhos** ao registro `AXIAL_MOUNTS`.

## Decisão
1. **Alce Imperial** (`imperialElkAxial.ts`, `drawElkFront`/`drawElkRear`). Corpo alto e estreito de cervídeo, com pernas longas de casco fendido (medidas de `IMPERIAL_ELK_BODY`) e o cavaleiro sentado alto (`mountRiderLift`, 45). **De frente:** o peito com o papo de pelo, a cabeça comprida e estreita com as orelhas largas abertas, os olhos nos lados e o focinho escuro; a **galhada dourada em ramos** nasce da testa e abre para os dois lados do cavaleiro, que é o que mais aparece. **De costas:** a garupa com a **mancha clara**, o rabo curto que balança, o pescoço e a galhada por trás dos ombros.
2. **Unicórnio de Prata** (`silverUnicornAxial.ts`, `drawUnicornFront`/`drawUnicornRear`). É um cavalo esguio, então **não há um desenho novo**: o desenho do Cavalo de Batalha passou a aceitar opções (`EquineOptions`: cor da crina e da cauda, escala, chifre, freio) em `equineFront`/`equineRear`, e o unicórnio usa **crina e cauda de seda clara, escala 0,95, sem freio e com o chifre**. De frente o chifre aponta para quem olha, então na tela ele **desce da testa sobre o rosto**, com brilho e o espiral em faixas; de costas não há chifre para ver. Sem opções, `equineFront`/`equineRear` são exatamente o Cavalo de Batalha (teste).
3. **Patas** do kit comum (`axial.ts`): só levantam, uma de cada lado, nada quando parado. Há agora um teste que confere **qual lado levanta primeiro**, em todas as montarias com as vistas.

## Fora desta fatia
As montarias sem as vistas (a Cabra e o Urso vieram no [ADR 0147](0147-cabra-e-urso-de-frente-e-de-costas.md); restam Grifo Sombrio, Lagarto das Areias, Besouro de Carga, Hipocampo das Marés) e as diagonais.

## Verificação
`tests/mounts/axial.test.ts` (18 testes, os de desenho agora por montaria): registro e pares frente/costas certos, opções do corpo de cavalo, unicórnio, e o lado da pata que levanta. Os seis desenhistas novos (`drawElkFront/Rear`, `drawUnicornFront/Rear`, `equineFront/Rear`) estão em `tests/helpers/artAssets.ts`, pisos intactos. Teste de mutação nas opções do cavalo, no registro, no unicórnio e na pata do alce: **todas pegas** (uma troca equivalente foi removida do código; uma real, a pata do alce, ganhou o teste do lado).
