# Plano das regiões: Leste, Oeste, Norte, extremos e a dificuldade por profundidade

**Proposta** (4 de dezembro de 2026), escrita a partir do pedido do dono. **Nada daqui está feito.** Todos os nomes, níveis e números são **propostas que o dono ajusta**; ao ajustar, só mudam estas linhas. O que já existe está dito em cada parte. Os bestiários de cada região continuam nos documentos próprios ([Leste](BESTIARIO_LESTE.md), [Oeste](BESTIARIO_OESTE.md), [Norte](BESTIARIO_NORTE.md)); este texto cuida do **resto do ecossistema**: cidades, masmorras, missões, montarias e a escada de dificuldade.

## 1. A regra que organiza tudo: quanto mais longe do centro, mais perigoso

O mapa já tem a medida pronta: a distância até a Vila da Travessia, em tiles ([MAPA_MENOR.md](MAPA_MENOR.md)). A proposta é amarrar o **nível sugerido** a essa distância, em toda a região:

| Faixa (distância da Vila) | Onde fica | Nível sugerido | Como se sente |
| --- | --- | ---: | --- |
| até 1.900 tiles | Terras da Travessia (Vila, capital) | 1 a 20 | seguro, aprende o jogo |
| 1.900 a 4.850 | mistura com as regiões de fora | 20 a 40 | primeiros monstros de elite |
| 4.850 a 9.000 | cada região pura, com a cidade dela | 40 a 70 | região inteira, com masmorras |
| 9.000 a 12.500 | o interior profundo | 70 a 90 | chefes e grupos fortes |
| 12.500 até a borda (15.625) | os **extremos** | 90 a 100 | o mais perigoso do jogo |

Dentro de cada região, **a cidade fica na faixa de 40 a 70**, em lugar seguro (a lei da cidade protege), e os monstros ficam mais fortes a cada passo para fora dela. O Poço Negro (a 7.756 tiles) já segue isso. **Implementação proposta:** uma função pura `levelBandAt(x, y)` que devolve a faixa; cada ficha de monstro ganha um nível sugerido; o mapa e o diário mostram "perigo: baixo, médio, alto, extremo". Sem número mágico solto: a faixa vem da tabela acima.

## 2. Os cantos e o Extremo Sul

Hoje as regiões são cinco (centro, norte, sul, leste, oeste). Os **extremos** ficam na borda do mapa, onde a região é pura e a dificuldade chega ao máximo:

| Extremo | Onde | Tema (proposta) | Criaturas-chave (já existem ou vêm dos bestiários) |
| --- | --- | --- | --- |
| **Extremo Sul** (o mais perigoso) | sul do Poço Negro, até a borda | **Abismo de Fogo**: dragões, demônios, rios de lava, fogo | Salamandra de Magma, Draconato (já existem no Oeste), novos: Dragão Rubro, Demônio de Cinzas, Cão do Inferno, Arauto de Fogo |
| **Extremo Norte** | norte, até a borda | **Coroa de Gelo**: dragão de gelo, gigantes de gelo, tempestade eterna | Yeti Boreal, Urso Polar Rúnico, Mamute (já existem); Dragão de Gelo, Gigante de Gelo |
| **Extremo Leste** | leste, ilhas mais distantes | **Mar Sem Fim**: kraken, ilha amaldiçoada, navios fantasmas | Polvo Abissal, Serpente Abissal (já existem); Kraken, Capitão Fantasma |
| **Extremo Oeste** | oeste, cumes mais altos | **Trono dos Gigantes**: gigantes, dragões de pedra, a montanha oca | Golem de Basalto, Grifo, Draconato (já existem); Gigante da Montanha, Dragão de Pedra |
| **Cantos** (4 diagonais: NO, NE, SO, SE) | onde duas regiões se encontram, na borda | cada um mistura as duas (ex.: **NE** mar congelado, **SO** deserto vulcânico, **SE** pântano profundo, **NO** gelo e rocha) | criaturas das duas regiões, mais fortes, mais um chefe de canto |

**Em cada extremo:** uma masmorra de 5 andares com chefe que deixa o melhor saque da região (Eclipse Crown, peças de nível máximo), 4 a 6 missões longas e um **acampamento seguro** (uma tenda com um viajante), nunca uma cidade. Regra: **nada de extremo** abre antes do herói ter passado pela cidade da região (a viagem rápida só leva a cidades, ver [VIAGEM_REGIONAL.md](VIAGEM_REGIONAL.md)).

## 3. Leste: as ilhas

**Hoje:** 4 criaturas elite (caranguejo, serpente, polvo, tritão), nenhuma cidade, nenhuma masmorra ([BESTIARIO_LESTE.md](BESTIARIO_LESTE.md) tem as 24 propostas).

**Direção aprovada pelo dono (2026-12-05):** arquipélago ligado por transporte pago por NPC em docas, sem estradas no mar. A estrada do Centro termina na doca continental, com navio e condutor pirata/marinheiro. Cada ilha tem doca, navio e condutor com a mesma função: escolher destino, pagar e chegar diretamente à outra doca, inclusive a cidade sobre a tartaruga viva gigante. Não há navegação manual. Ver [ADR 0185](adr/0185-leste-arquipelago-e-transporte-maritimo.md). As quatro áreas e seus níveis abaixo são propostas de conteúdo:
1. **Ilha da Tartaruga** (a cidade, nível 40 a 50): uma tartaruga gigante, mansa, em cujo casco se construiu a vila de pescadores; porto, hospedaria, estábulo marinho (o **Hipocampo**), pescador que dá a missão do Cavalo do Mar. Cidade segura.
2. **Ilha dos Piratas** (nível 50 a 60): fortaleza de piratas hostis; navio encalhado como masmorra (2 andares), capitão como chefe, tesouro enterrado como missão.
3. **Ilha dos Fantasmas** (nível 60 a 75): nevoeiro, navio-fantasma, cemitério marinho; criaturas espectrais; masmorra "Naufrágio" (3 andares), chefe: o Capitão Afogado.
4. **Recifes e fundo do mar** (nível 45 a 70): ilha com doca e acesso às grutas costeiras (mergulho manual não faz parte da primeira entrega), polvos, tritões, serpentes; masmorra "Gruta das Marés" (3 andares), chefe: Rainha Tritão.

**Missões (proposta, 6):** o pescador e o Hipocampo (já descrita nas montarias); o mapa do tesouro do pirata; resgatar o filho do pescador do navio fantasma; limpar os recifes dos polvos; entregar cartas entre as ilhas (ensina o barco); a lenda da tartaruga (história, recompensa de roupa).


### Diagnóstico do terreno e da conectividade do Leste — tarefa 01 (2026-12-05)

Base examinada: `cefdf0fb06209df7a764e831b80fdac24d4769ef`, mapa v2. Auditoria sem alteração de gameplay, da semente, da posição de entradas, dos saves ou de outras regiões.

**O que o código garante:** `terrainProfiles.ts` inicia a influência costeira a 3.550 tiles no eixo X e completa sua transição a 11.500; o limite de colisão é 15.625 tiles por eixo. A classificação depende dos pesos regionais e do ruído. `terrain.ts` transforma partes do mar aberto em ilhas de areia, mas verifica `mainRoute` e `villageTrail` antes do mar: pode formar caminhos de terra sobre água que existiria sem essas regras. `isWalkable` recusa água, árvores e rochas; `SeedCollision.canMove` verifica ainda os quatro cantos do corpo de raio 7 px e os obstáculos do mundo. Não há estação de viagem rápida do Leste. O Farol Abandonado e as entradas costeiras são gerados em chão livre local, sem prova de ligação ao continente. `tests/regions.test.ts` já exige que os eixos cardeais sejam transitáveis no terreno; remover a estrada oceânica sem uma decisão e alternativa de transporte quebraria esse contrato.

**Amostragem exploratória executada:** quatro seeds (0, 42, 842136 e 4294967295), seis janelas de 128 × 128 tiles para cada uma, total de 393.216 tiles. Coordenadas de origem das janelas: (10000,150), (10500,300), (11000,500), (11500,750), (12000,800), (12500,1000). Componentes de terra foram procurados com oito vizinhos, contando toda superfície não aquática, inclusive rocha, árvore e estrada; um componente encerrado dentro da janela, sem tocar seu contorno, está cercado por água nesse modelo conservador. A medição usou as funções de terreno extraídas do código TypeScript e executadas em JavaScript, com retornos neutros para as funções exclusivas da Vila, capital e Sul, fora das janelas examinadas. Não foi uma execução do checkout completo nem um teste do motor de colisão.

| Seed | Maior componente de terra isolado encontrado (tiles) | Janela (X,Y) | Limites do componente (X min..max; Y min..max) |
| ---: | ---: | --- | --- |
| 0 | 680 | 12500,1000 | 12595..12624; 1043..1069 |
| 42 | 168 | 11500,750 | 11546..11562; 860..872 |
| 842136 | 962 | 12500,1000 | 12560..12604; 1010..1037 |
| 4294967295 | 1715 | 11000,500 | 11022..11085; 559..591 |

Em cada uma das quatro seeds, todos os 4.125 tiles amostrados no eixo Y=0, X=11500..15624, eram classificados como mar aberto pelo perfil do bioma, mas devolvidos como caminho por `getTile` (16.500 amostras no total). Isso comprova a prioridade da estrada no gerador, não uma rota integral livre de obstáculos. Os componentes isolados são exemplos, não um inventário completo das ilhas nem confirmação de que uma cidade cabe em qualquer um deles.

**Reprodução no checkout (Node 24, sem dependências de interface):** executar da raiz. Este diagnóstico usa o gerador e a colisão reais, verifica a repetição da amostra e imprime os resultados; não estabelece um contrato para conservar a estrada artificial.

```bash
node --experimental-strip-types --input-type=module <<'JS'
import { getTile, TILE_SIZE } from './src/world/terrain.ts';
import { getBiomeAt } from './src/world/biomes.ts';
import { SeedCollision } from './src/world/collision.ts';
const seeds = [0, 42, 842136, 4294967295];
const windows = [[10000,150],[10500,300],[11000,500],[11500,750],[12000,800],[12500,1000]];
const origins = windows;
const n = 128;
for (const seed of seeds) {
  const collision = new SeedCollision(seed);
  const walk = (x,y) => collision.canMove((x+.5)*TILE_SIZE,(y+.5)*TILE_SIZE);
  let sea = 0, road = 0, walkableRoad = 0;
  for (let x=11500; x<15625; x++) {
    if (getBiomeAt(x,0,seed) !== 'open-sea') continue;
    sea++;
    if (getTile(x,0,seed).ground === 'path') {
      road++;
      if (walk(x,0)) walkableRoad++;
    }
  }
  console.log({seed, sea, road, walkableRoad});
  for (const [x0,y0] of origins) {
    const land = new Uint8Array(n*n);
    for (let y=0;y<n;y++) for (let x=0;x<n;x++)
      land[y*n+x] = getTile(x0+x,y0+y,seed).ground !== 'water' ? 1 : 0;
    const enclosed = [];
    for (let q=0;q<land.length;q++) {
      if (land[q] !== 1) continue;
      const pending = [q]; land[q]=2;
      let count=0, walkable=0, edge=false;
      let minX=n,minY=n,maxX=0,maxY=0;
      while (pending.length) {
        const k=pending.pop(), x=k%n, y=Math.floor(k/n);
        count++;
        if (walk(x0+x,y0+y)) walkable++;
        minX=Math.min(minX,x); minY=Math.min(minY,y);
        maxX=Math.max(maxX,x); maxY=Math.max(maxY,y);
        if (x===0 || y===0 || x===n-1 || y===n-1) edge=true;
        for (let dy=-1;dy<=1;dy++) for (let dx=-1;dx<=1;dx++) {
          const a=x+dx,b=y+dy;
          if(a<0||b<0||a>=n||b>=n) continue;
          const next=b*n+a;
          if(land[next]===1){land[next]=2;pending.push(next);}
        }
      }
      if(!edge && count>=20) enclosed.push({count,walkable,
        minX:x0+minX,minY:y0+minY,maxX:x0+maxX,maxY:y0+maxY});
    }
    console.log({seed,x0,y0,enclosed});
  }
}
JS
```

**Limites e encaminhamento:** o ambiente de auditoria não conseguiu clonar o GitHub (DNS indisponível) e tinha Node 22, não o Node 24 exigido. O comando acima, a colisão completa, o bot de QA, a suíte e o navegador ainda não foram executados. Não declarar conectividade entre cidades nem aprovar posições de ilhas com esta amostra. Para o próximo lote (QA nível 100 regional), aproveitar essas coordenadas como janelas de investigação, selecionar pontos livres com a colisão real, provar as rotas com movimento real (não apenas destinos livres), registrar falhas e separar trechos terrestres de travessias ainda inexistentes. O QA deve conferir acesso e retorno das entradas costeiras, sementes extremas, e impedir que uma derrota seja mascarada. A travessia marítima, o destino do Hipocampo, a geometria das ilhas nomeadas e o futuro das estradas oceânicas são decisões de implementação posteriores; não adicionar pontes fictícias, desbloquear água globalmente nem mudar a geração nesta auditoria.

## 4. Oeste: a cidade dos gigantes e as torres

**Hoje:** 4 criaturas elite (salamandra, draconato, golem de basalto, grifo); sem cidade ([BESTIARIO_OESTE.md](BESTIARIO_OESTE.md) tem 25 propostas).

**Proposta:**
1. **Cidade dos Gigantes, "Pico-Alto"** (nível 45 a 60): uma cidade **grande demais para o herói** (portas altas, mesas do tamanho de casas), mantida por gigantes pacíficos e **anões e gnomos** que vivem nos pés deles. Funções: forja dos anões (armas de nível médio), oficina dos gnomos (engenhocas e **vagonete**, o transporte do Oeste), estábulo de montanha (**Cabra da Montanha** e o **Grifo**, ver montarias), hospedaria.
2. **Três torres** (cada uma é uma masmorra de 3 andares, de nível 55, 65 e 75): a Torre dos Ventos (grifos), a Torre de Basalto (golems) e a Torre do Dragão (chefe: o Dragão de Pedra, também o guardião do caminho ao Extremo Oeste).
3. **Cavernas e minas** (o "dungeon de mina" tem trilhos e vagonetes): Mina Velha (goblins, nível 50), Mina Funda (anões corrompidos, nível 70), a Forja Vulcânica (salamandras, nível 80).

**Missões (proposta, 6 a 8):** a missão da Cabra (já desenhada: Garganta dos Ventos); a missão do **Leão do Fogo** (estátua queimada, nível 55); socorrer um gigante ferido (recompensa: roupa de gigante, a maior do jogo); consertar o vagonete; entregar minério à forja; vencer o chefe da mina; a lenda da Torre do Dragão.

## 5. Norte: a cidade do gelo

**Hoje:** 6 criaturas (lobo de cristal, urso rúnico, yeti, mamute, banshee, espírito), sem cidade ([BESTIARIO_NORTE.md](BESTIARIO_NORTE.md) tem 26 propostas). A missão do Urso das Cavernas já fala na "Vila da Tundra".

**Proposta:**
1. **Vila da Tundra** (cidade, nível 40 a 55): casas de pedra e pele, fogueira central, **xamã** (missão do Urso das Cavernas), caçador (compra a pele e a carne dos monstros do gelo), **trenó** (o transporte do Norte), hospedaria.
2. **Cavernas de gelo** (nível 45 a 70): Caverna do Gelo Azul (lobos e banshees, 3 andares), Gruta do Yeti (chefe: o Yeti Ancestral), Cripta Gélida (fantasmas das montanhas, chefe: o Rei Fantasma).
3. **A Torre de Cristal** (nível 75): torre de gelo de 4 andares, chefe: o Gigante de Gelo; abre o caminho ao Extremo Norte.

**Missões (proposta, 6):** o Gigante Adormecido (Urso, já desenhada); o caçador desaparecido; o fogo da vila (levar madeira na nevasca); a lenda do dragão de gelo; o Grifo Sombrio (picos altos do Norte e Oeste, nível 65); entregar a carne congelada (usa o saque do Yeti).

## 6. As dez montarias: uma missão para cada, com itens de monstros

Hoje **só a do Cavalo de Batalha é jogável**; as outras nove têm roteiro em [`src/world/mountQuests.ts`](../src/world/mountQuests.ts) mas falta o mundo (cidade, NPC, local). A proposta é fechar cada uma com **uma etapa que pede itens de monstros** (dando uso aos itens de [ITENS_DE_SAQUE.md](ITENS_DE_SAQUE.md)) e dizer **de que cidade** ela precisa:

| Montaria | Região | Nível | Precisa de | Etapa nova com saque (proposta) |
| --- | --- | ---: | --- | --- |
| Cavalo de Batalha | Vila | 15 | pronto | (já jogável) |
| Besouro de Carga | Sul | 30 | Poço Negro (já existe) | 5 Carapaças Secas do Escorpião ou Besouro, para o mercador consertar a carga |
| Cabra da Montanha | Oeste | 25 | Pico-Alto | 4 Minérios Brutos dos goblins mineradores |
| Alce Imperial | Noroeste (floresta) | 35 | acampamento no Noroeste | 5 Peles de Lobo para o curandeiro tratar o alce ferido |
| Lagartos / Basilisco da Areia | Sul | 40 | Poço Negro (já existe) | 3 Ferrões Quitinosos do Escorpião para o antídoto |
| Hipocampo das Marés | Leste | 40 | Ilha da Tartaruga | 6 Tentáculos Frescos do Polvo para a isca |
| Urso das Cavernas | Norte | 45 | Vila da Tundra | 4 Pelagens Espessas do Yeti para o xamã |
| Leão do Fogo | Oeste | 55 | Pico-Alto | 3 Glândulas de Magma das salamandras para a estátua |
| Unicórnio de Prata | Leste | 60 | Ilha da Tartaruga ou do Bosque | 5 Frasquinhos de Água Pura (da Fonte) |
| Grifo Sombrio | Oeste e Norte | 65 | Pico-Alto ou Vila da Tundra | 3 Penas de Grifo, entregues ao escalador |

**Regra de balanceamento proposta:** **o item pedido sempre vem de um monstro daquela região e daquele nível** (nunca de outra), e o herói pode **comprar** o item no comprador local se não quiser caçar (mais caro). Assim a missão nunca trava.

## 7. Mais cidades pequenas no Centro e mais funções na capital

**Hoje:** no Centro há a Vila da Travessia e a capital Concórdia. **Proposta:**
- **Três vilarejos** (nível 5 a 25), cada um com **uma coisa só**, um NPC com função e uma missão curta: **Campo do Feno** (agricultores: compram comida, vendem fruta; leva o **Alce** ao Noroeste mais tarde), **Cais do Rio** (pescadores: peixe como comida; carta para as ilhas do Leste), **Pedreira Velha** (mineiros: minério, vagonete de treino; liga ao Oeste).
- **Mais funções na capital** (os terrenos vazios, que o dono decide um a um, ver [CAPITAL_EDIFICIOS.md](CAPITAL_EDIFICIOS.md)): **Mercado dos Povos** (compra o saque de todas as regiões do Centro), **Casa dos Mapas** (vende o mapa de cada cidade nova, libera a estação), **Arena** (lutas por moedas), **Biblioteca** (explica as criaturas já vistas: o bestiário do jogador).

## 8. A ordem que eu proponho (uma fatia pequena por vez)

1. **A escada de dificuldade** (`levelBandAt` e o aviso de perigo no mapa): pequeno, vale para tudo o que vem depois.
2. **O Norte** (cidade, as cavernas de gelo, 6 missões): é a região mais perto de pronta (6 criaturas).
3. **O Oeste** (cidade dos gigantes, torres, vagonete).
4. **O Leste** (ilhas, docas e transporte por NPC). A ordem interna da branch dedicada está no ADR 0185; não depende da execução das outras regiões.
5. **Os extremos**, de dentro para fora; o **Extremo Sul** primeiro (já tem a cidade do Sul como porta de entrada).
6. **As missões das montarias**, uma por vez, à medida que a cidade de cada uma ficar pronta.
7. **Os vilarejos do Centro** podem entrar a qualquer momento (são pequenos e independem das outras regiões).

## 9. O que preciso que o dono decida

1. A **tabela de dificuldade** (seção 1) está boa, ou muda as faixas?
2. Os **extremos**: aprova os temas (Abismo de Fogo no Sul, Coroa de Gelo no Norte, Mar Sem Fim no Leste, Trono dos Gigantes no Oeste, os quatro cantos misturando)?
3. **Leste — direção aprovada:** arquipélago, cidade sobre tartaruga viva, doca continental e transporte pago por NPC entre docas (ADR 0185). Ainda definir grafo, tarifas marítimas, desbloqueios, recuperação sem moedas e detalhes do conteúdo.
4. **Oeste**: a cidade dos gigantes "Pico-Alto" e as três torres, de acordo?
5. A regra de que **o item da missão de montaria também pode ser comprado** (mais caro) para a missão nunca travar, de acordo?
6. Por qual região começar depois da escada de dificuldade: **Norte** (a que sugiro) ou outra?
