# ADR 0147 — A Cabra da Montanha e o Urso das Cavernas andam de frente e de costas

**Estado:** aceito (quinta e sexta montarias com as vistas do [ADR 0144](0144-montaria-de-frente-e-de-costas.md); o dono pediu em 2026-12-03 seguir com as montarias). A mecânica é a mesma; esta fatia **acrescenta dois pares de desenhos** ao registro `AXIAL_MOUNTS`.

## Decisão
1. **Cabra da Montanha** (`mountainGoatAxial.ts`, `drawGoatFront`/`drawGoatRear`). Corpo compacto e peludo de casco fendido, o cavaleiro senta baixo (`mountRiderLift`, 32). **De frente:** a cabeça comprida em cunha, as orelhas abertas para os lados, os **chifres em anéis** que nascem do alto da cabeça e abrem para os dois lados, os olhos com a pupila horizontal, o focinho claro e a barba que balança; o pelo cai em tufos finos pelo peito. **De costas:** a garupa peluda, o rabinho empinado que balança e os chifres por trás do pescoço.
2. **Urso das Cavernas** (`cavernBearAxial.ts`, `drawBearFront`/`drawBearRear`). Corpo maciço e largo, com patas grossas de garras (`mountRiderLift`, 36). As **placas de gelo** do dorso são uma função só (`icePlates`), em leque, que serve para as duas vistas. **De frente:** o crânio largo e baixo entre os ombros, as orelhas redondas, o focinho claro com o nariz escuro, a boca com os dentes, os olhos de gelo e o **bafo gelado** que desce vindo na direção de quem olha. **De costas:** a garupa enorme, o coto de rabo e o leque de placas.
3. **Patas** do kit comum (`axial.ts`), como nas outras: só levantam, uma de cada lado, nada quando parado. O teste de qual perna levanta ganhou uma segunda parte que confere as **patas da frente** (as de perto), que o teste anterior não via: de frente, a diagonal se alterna (o que um lado apoia numa fase é o que o outro apoia na fase oposta).

## Fora desta fatia
As montarias sem as vistas (o Grifo veio no [ADR 0148](0148-grifo-sombrio-de-frente-e-de-costas.md); restam Lagarto das Areias, Besouro de Carga, Hipocampo das Marés), que têm corpos bem diferentes (asas, seis patas, cauda de peixe), e as diagonais.

## Verificação
`tests/mounts/axial.test.ts` (19 testes): registro e pares frente/costas, desenho próprio por montaria, o lado da pata que levanta (de costas, de frente atrás e agora de frente na frente). Os quatro desenhistas novos estão em `tests/helpers/artAssets.ts`, pisos intactos. Teste de mutação (troca frente↔costas no registro, troca do lado das patas de trás e da frente, passada zerada): **todos pegos**; o da pata da frente só foi pego depois de acrescentar a segunda parte do teste, e vale agora para as seis montarias.
