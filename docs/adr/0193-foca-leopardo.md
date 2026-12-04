# ADR 0193 — Foca-Leopardo

**Estado:** aceito. Oitava fatia da Região Norte; fecha o lote L1 do bestiário (`docs/BESTIARIO_NORTE.md`: lebre, raposa, corvo, morsa e foca).

## Decisão
1. **Ficha** (`src/monsters/north/seals/leopard-seal.ts`): Foca-Leopardo, 130 de vida, golpe de 22, 85 de experiência, velocidade 92 (bem mais veloz que a morsa, 62), alcance 28, golpe a cada 1,1 s. Habitat da ficha: lago congelado; nunca em caverna. Saque: **Pele Manchada** (60 %) e **Dente de Foca** (25 %, o raro; item novo, escolhido por este ADR).
2. **Jeito de andar**: desliza (`slither`), **investe direto** (`rush`) e **volta para a água** (foge) com **25 % da vida ou menos**. Combina com o texto do bestiário, "investida no gelo fino".
3. **Nascimento**: o mesmo da morsa (ADR 0192, `northShoreSpawns`): entra em `NORTH_COAST_KINDS`, e o sorteio por bloco divide os dois bichos de modo parecido (testado: entre 30 % e 70 % de focas). Nenhum código novo de nascimento.
4. **Desenho** (`src/render/creatures/north/seals/leopardSeal.ts`): corpo comprido de fuso, cinza-azulado no lombo e claro na barriga, com **38 manchas escuras** de posição estável por indivíduo; cabeça chata de réptil com boca larga, dentes de cima à mostra e, quando abre, os de baixo; olho amarelado de pupila escura; nadadeiras da frente pequenas; as de trás em leque. **Ao andar o corpo ondula** (`bodyWave`: onda de até 2,4 unidades que corre da cabeça para a cauda; parada, fica reta) e a cabeça acompanha a onda. **Na bocada** a cabeça avança 3,4 e a mandíbula desce. Arranhões nas costas a partir de 35 % de ferida (mais riscos acima de 60 %). Olha para a esquerda e é espelhada.
5. O catálogo passa de 46 para 47 espécies regionais (48 com o slime).

## Fora desta fatia
Colônias (grupos) de focas e morsas; lagos maiores; "gelo fino" como mecânica própria (hoje a investida é só o jeito de perseguir); melhorar os seis monstros antigos; usar a escada de dificuldade (ADR 0185).

## Verificação
`tests/regions/north-leopard-seal.test.ts` (17 testes): ficha e catálogo, e que é mais veloz que a morsa; saque estável e com as chances certas; jeito de andar e fuga com 25 % (exatamente 25 e 25,4); ferida foge, inteira investe e chega mais perto que a morsa; o povoamento comum não a cria e a margem cria as duas espécies, em proporção equilibrada; lado do desenho e registro; onda do corpo (parada reta, faixa de 2,4, proporcional ao movimento, sentido cabeça→cauda); pose muda com onda, bocada e ferimento (leve não aparece); cabeça avança 3,4 e cinco dentes de baixo só aparecem com a boca aberta; cabeça acompanha a onda; cicatrizes 3 e 5; paleta; manchas estáveis por indivíduo e 48 elipses no total; espelhamento; vida cheia igual à da ficha. Contadores de espécies (46 → 47, catálogo 48, tabela de lados 22) e o contrato de arte atualizados, sem baixar nenhum piso. Mutação: ficha e comportamento, 15 de 15 mortas; desenho, 23 de 25 mortas (sobrevivem o balanço de respiração da cabeça de 0,3 unidade e a semente das manchas, enfeites conferidos a olho em quatro poses).
