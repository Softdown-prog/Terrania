# ADR 0149 — O Lagarto das Areias anda de frente e de costas

**Estado:** aceito (oitava montaria com as vistas do [ADR 0144](0144-montaria-de-frente-e-de-costas.md); o dono pediu em 2026-12-03 seguir com as montarias). A mecânica é a mesma; esta fatia **acrescenta um par de desenhos** ao registro `AXIAL_MOUNTS`.

## Decisão
1. **Lagarto das Areias** (`sandBasiliskAxial.ts`, `drawBasiliskFront`/`drawBasiliskRear`). É um réptil de ventre baixo, então o tronco é largo e rente ao chão e as **quatro pernas abrem para fora** (o `splay` do kit `axial.ts` é bem maior que o das montarias de pernas retas: 5 e 6), como num lagarto de verdade; o cavaleiro senta baixo (`mountRiderLift`, 29). As cores são as do desenho de lado (`C` e `PALETTE` de `sandBasilisk.ts`, que passaram a ser exportadas), para as três vistas serem o mesmo bicho; por isso os desenhos de frente e de costas não usam a paleta recebida.
2. **De frente:** o tronco com a malha de losangos de escama, o peito mais claro, os espinhos do dorso, o **leque de espinhos** lima e dourado em volta do rosto (uma função só, usada nas duas vistas), a cabeça larga que afila até o focinho, os olhos dourados de pupila em fenda com a sobrancelha, as narinas e a boca com os dentes. **De costas:** a nuca com o leque aparecendo por trás dos ombros, a fileira de espinhos da coluna, a garupa com as dobras de pele e a **cauda grossa** que desce para o chão balançando, afinando, com os anéis de pele e os espinhos pelo meio.
3. **Patas** do kit comum: só levantam, uma de cada lado, nada quando parado, com os mesmos testes das outras (lado que levanta, de frente e de costas, e a diagonal das quatro patas).

## Fora desta fatia
As duas montarias sem as vistas (Besouro de Carga, de seis patas e casco, e Hipocampo das Marés, de corpo de peixe e sem pernas) e as diagonais.

## Verificação
`tests/mounts/axial.test.ts` (19 testes): registro, pares frente/costas, figura própria por montaria, lado da pata que levanta (de costas, de frente atrás e de frente na frente). Os dois desenhistas novos estão em `tests/helpers/artAssets.ts`; o contrato de arte pediu mais curvas ao Lagarto de costas, e elas vieram como detalhe (anéis da cauda e dobras de pele), sem baixar piso. Teste de mutação (troca frente↔costas, troca do lado de cada par de patas, passada zerada): **todos pegos**. O teste da montaria "sem vistas" passou a usar o Besouro de Carga.
