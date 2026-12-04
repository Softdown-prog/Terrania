# ADR 0148 — O Grifo Sombrio anda de frente e de costas

**Estado:** aceito (sétima montaria com as vistas do [ADR 0144](0144-montaria-de-frente-e-de-costas.md); o dono pediu em 2026-12-03 seguir com as montarias). A mecânica é a mesma; esta fatia **acrescenta um par de desenhos** ao registro `AXIAL_MOUNTS`.

## Decisão
1. **Grifo Sombrio** (`darkGriffinAxial.ts`, `drawGriffinFront`/`drawGriffinRear`). Corpo de leão com as patas de ave de rapina; o cavaleiro senta no lombo (`mountRiderLift`, 35). O que mais aparece são as **asas abertas** que sobem para os dois lados do cavaleiro: o braço vai do dorso ao pulso e as penas primárias abrem em leque para cima e para fora, com as coberteiras por cima, e batem de leve (a asa de um lado é um pouco mais escura, para dar volume). A função `wing` é uma só para as duas vistas.
2. **De frente:** o peito e o pescoço de penas (fileiras de penas pequenas que se sobrepõem), a cabeça de águia redonda e clara com a crista, os **olhos dourados** nos lados com a sobrancelha, e o **bico em gancho** que desce na direção de quem olha, com o filete no meio e as narinas no alto. **De costas:** a nuca de penas com a crista entre as asas, a garupa e a **cauda felina** que balança e termina num leque de penas, curta o bastante para não esconder as patas de trás.
3. **Patas** do kit comum (`axial.ts`): só levantam, uma de cada lado, nada quando parado, com os mesmos testes das outras (lado que levanta, de frente e de costas, e a diagonal das quatro patas).

## Fora desta fatia
As montarias sem as vistas (o Lagarto veio no [ADR 0149](0149-lagarto-das-areias-de-frente-e-de-costas.md); restam Besouro de Carga e Hipocampo das Marés, de corpos bem diferentes) e as diagonais.

## Verificação
`tests/mounts/axial.test.ts` (19 testes): registro, pares frente/costas, figura própria por montaria, lado da pata que levanta (de costas, de frente atrás e de frente na frente). Os dois desenhistas novos estão em `tests/helpers/artAssets.ts`, pisos do contrato de arte intactos. Teste de mutação (troca frente↔costas, troca do lado de cada par de patas, passada zerada): **todos pegos**. O teste da montaria "sem vistas" passou a usar o Lagarto das Areias, já que o Grifo agora tem as vistas.
