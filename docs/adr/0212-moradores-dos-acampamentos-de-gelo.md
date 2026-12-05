# ADR 0212 — Moradores dos acampamentos de gelo do Norte (fatia 2)

**Estado:** aceito. Segunda fatia dos **acampamentos de gelo** (ADR 0211 entregou o cenário). Agora os cinco povos do gelo do lote L2 (esquimó caçador, xamã, bárbaro da neve, berserker e arqueiro) **moram** nos acampamentos: nascem em volta das tendas.

## Decisão
1. **Quem mora onde** (`CAMP_RESIDENTS`, `src/actors/northCampSpawns.ts`), três por acampamento, na ordem:
   - **Acampamento de Caça:** Esquimó Caçador, Esquimó Caçador, Esquimó Xamã.
   - **Aldeia do Totem:** Esquimó Xamã, Esquimó Caçador, Bárbaro da Neve.
   - **Posto Guerreiro:** Bárbaro da Neve, Bárbaro Berserker, Arqueiro Bárbaro.
   Cada povo aparece onde combina com o cenário: esquimós na caça e na aldeia, só guerreiros no posto da paliçada.
2. **Onde nascem:** de 2 a 6 tiles do centro do acampamento (ângulo e distância sorteados pelo acampamento, pela semente e pelo número do morador), só em chão onde se anda (a colisão é a mesma da arte, então ninguém nasce dentro de tenda, fogueira, totem, varal ou estaca). Dois moradores nunca ficam no mesmo tile nem em tiles vizinhos. Até 20 tentativas por morador. Não há checagem de zona protegida: não existe vila no Norte forte.
3. **Sistema próprio**, no molde do bando de corvos (ADR 0203) e dos moradores do Sul (ADR 0027): `northCampSpawns(cx, cy, semente)` devolve os moradores dos acampamentos cujo centro está no bloco; sem relógio, só o sorteio decide. Entra no povoamento por bloco do motor (`OfflineSimulation.spawnNearby`), ao lado dos demais do Norte.
4. **Ids estáveis** `north-camp-folk:<semente>:<célula>:<n>`: o derrotado só volta pelo prazo normal da simulação (ADR 0029 — prazo vencido e herói longe), no mesmo lugar e com a vida cheia, como qualquer criatura.
5. **Sem mexer na dificuldade:** os cinco povos já têm o degrau do Norte forte (ADR 0204 a 0210). Os acampamentos só os concentram: um acampamento é uma luta de três de uma vez, mais perigosa que um esquimó solto.

## Fora desta fatia
O **acampamento seguro de viajante** (onde o herói pode descansar ao fogo, no extremo do Norte, conforme o plano das regiões) e moradores que reagem em grupo (um grita, os outros vêm). Variações por povo na planta.

## Verificação
- `tests/regions/north-camp-residents.test.ts` (11 testes): a gente de cada planta e a regra de só ter povos do gelo; contagem exata numa faixa do Norte (semente 842136: 197 acampamentos, 591 moradores, três em cada; por espécie 218 caçadores, 142 xamãs, 121 bárbaros, 55 berserkers e 55 arqueiros; por planta 76, 66 e 55); ids estáveis e únicos; mesmo mundo para a mesma semente; distância de 2 a 6 tiles, chão livre e fora das peças sólidas; a distância varia de verdade; sem tiles colados; entrada inválida e bloco sem acampamento; ligação no motor; no jogo de verdade, chegar perto faz os três aparecerem e o derrotado não volta na hora.
- **Caminhada e respawn** (regra do dono), em `tests/creatures/walk-audit.test.ts`: os moradores entram na amostra do mundo de verdade, há um teste só deles (cercados de tendas e estacas, todos se mexem quando o herói chega) e um respawn só deles (não volta antes do prazo, não volta na cara do herói, volta com o herói longe e no mesmo lugar).
- Mutação à mão em `northCampSpawns.ts`: todos os estragos foram detectados (os equivalentes — a última coluna do bloco nunca tem acampamento — e a checagem de zona protegida, que não fazia nada no Norte, foram deixados ou removidos do código).
