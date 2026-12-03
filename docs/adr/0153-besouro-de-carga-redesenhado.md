# ADR 0153 — O Besouro de Carga redesenhado: élitros, cabeça e bagagem de verdade

**Estado:** aceito (quarta fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03). Muda só o desenho de lado do Besouro de Carga (`cargoBeetle.ts`); a altura do cavaleiro (19), o corpo-base e a caixa da montaria não mudaram.

## Contexto
O besouro carregava duas caixas retas e quadradas amarradas ao casco, o casco era uma casca lisa com poucas marcas, e a cabeça era um bloco com um chifre curto. Parecia uma mula com caixotes, não um inseto de carga.

## Decisão
1. **Élitros** (as asas-casca): cinco estrias longas, uma sutura no meio, um brilho radial (raio 15) e sete rebites ao longo da faixa de bronze, que acompanham a curva do casco.
2. **Cabeça**: olho composto grande (elipse 4,6 × 3,6), duas pinças (mandíbulas) curvas na frente, **chifre** que sobe e termina em ponta (fim perto de (48, −45)) com dois dentes finos, e **antena** que balança com o tempo e termina em clava de três lâminas.
3. **Cilhas**: duas cintas de couro ao redor do casco, uma na frente e uma atrás do cavaleiro, com fivela dourada.
4. **Bagagem**: as caixas viraram **bolsas de couro** feitas só de curvas (bolsa de trás com rolo de dormir por cima; bolsa da frente com cantil), levemente inclinadas, com correia e fivela dourada. As bolsas balançam um pouco com o passo.

Os únicos retângulos que sobram são fivelas e correias finas (nenhum com mais de 7 de largura).

## Fora desta fatia
As cabeças das outras espécies, as vistas de frente e de costas do besouro (ainda sem) e as diagonais.

## Verificação
`tests/mounts/cargo-beetle.test.ts` (7 testes, gravador de chamadas do canvas): duas bolsas com inclinação e tamanho próprios, a da frente curta o bastante para não passar da cabeça; nenhum retângulo largo e pelo menos 90 curvas; quatro fivelas douradas; cinco estrias, sutura, brilho radial e sete rebites; ponta do chifre dentro da faixa e dois dentes; olho e duas pinças; antena e bolsas balançando com o tempo, clava de três lâminas. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (bolsas espelhadas, trocadas de lugar, mais largas ou mais baixas, fivela sem ouro, cilha a menos, estria ou rebite a menos, brilho menor, chifre torto ou comprido, olho menor, pinça comprida, antena parada, clava com lâmina a menos): **todos pegos**; as duas "sobreviventes" da rodada eram mutações que não mudam o resultado.
