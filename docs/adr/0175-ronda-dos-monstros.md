# ADR 0175 — A ronda dos monstros (primeira fatia dos refinamentos das áreas)

**Estado:** aceito (pedido do dono em 2026-12-04: "ver todos os monstros da região Sul e ajeitar todos, principalmente nos passos de caminhada e na direção dos movimentos, e ver se isso vale para as outras regiões").

## O que se achou
Lendo `RegionalMonster.update`, a causa de "os monstros do Sul se mexem pouco" é uma só e vale para **todas as 42 espécies das cinco regiões** (e para as das cavernas): a criatura só anda quando o herói está a **menos de 245 px**. Mais longe disso ela fica **parada como estátua**: não ronda, não olha em volta, não anda de lado. O resto (jeito de andar, perseguição, recuo) já é por espécie em `behavior.ts`.

## Decisão
1. **Ronda** (`src/monsters/patrol.ts`, função pura): com o herói a 245 px ou mais, a criatura passeia em volta do **ponto onde nasceu** (`homeX`/`homeY`, guardado no construtor). Cada ciclo (de 3,6 a 6,4 s, conforme a semente da criatura) tem um trecho andado (a primeira metade) e um trecho parado; um ciclo em cada três e pouco é de descanso inteiro. A direção de cada passeio sai da semente e do número do ciclo (`hash2`), sem sorteio de verdade e sem relógio real: o mesmo bicho no mesmo instante faz o mesmo passo.
2. **Alcance:** cada jeito de andar tem um raio de ronda (`PATROL_RADIUS`: de 64 px do rastejar a 170 px do voo; 0 para o enterrado). A espécie pode trocá-lo pelo campo opcional `roam` do comportamento; o Cacto Andarilho, a Raiz-Viva e o Ent Ancião ficam em 0 (parados). Perto da borda o passeio é puxado para casa (a partir de 60% do raio) e **fora do raio a criatura volta direto para casa**: quem foi longe perseguindo volta quando o herói some de vista.
3. **Velocidade:** 38% da velocidade da ficha (`PATROL_SPEED`), bem abaixo da perseguição. A colisão continua sendo do motor (`moveBody`): parede segura a criatura no lugar. A fase do passo (`motionPhase`) e o lado do corpo (`facing`) usam as mesmas contas de sempre, então **a animação de andar e o espelhamento valem na ronda**.
4. Só roda enquanto a criatura é atualizada (a até dois chunks do herói), então não custa nada longe.

## Fora desta fatia
- **Direção do corpo:** `NATURAL_FACING` (`facing.ts`) só lista as espécies desenhadas de perfil que já foram conferidas; as demais do Sul (rato já está, mas escorpião, orc, troll, sapo, besouros, etc.) precisam ser vistas uma a uma na tela para saber para que lado cada desenho olha. Próxima fatia.
- Perseguição com mais variedade (flanquear de verdade, recuar e voltar, desviar de obstáculos) e ataques com mais de um jeito, criatura por criatura do Sul.
- Medir a diferença no bot de QA nível 100.

## Verificação
`tests/monsters/patrol.test.ts` (19 testes): a tabela de raios e a velocidade; determinismo e variedade por semente; passo unitário ou parada; o passo é **exatamente** o da fórmula (refeita no teste); o puxão para casa de 60% a 100% do raio e a volta para casa; entradas ruins (NaN, infinito, raio zero ou negativo); o ciclo de 3,6 a 6,4 s; com o herói longe o Rato das Dunas sai do lugar, fica no raio, anima o passo, para de vez em quando e vira o corpo para onde anda; a ronda nunca passa de 38% da velocidade; quem foi longe volta para casa; as espécies de raio zero ficam paradas e a parede segura a criatura; o limite exato de 245 px. Teste de mutação automático (39 variações): só sobreviveu a equivalente (`hash2` com 0,1 no lugar de 0 dá o mesmo valor).
