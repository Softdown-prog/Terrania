# Bestiário do Norte (o gelo: gigantes e dragões de gelo, yetis, esquimós, bárbaros e fantasmas)

**Proposta** do dono (2026-11-26): a região de gelo, com gigantes e dragões de gelo, yetis, esquimós hostis, bárbaros da neve, fantasmas das montanhas frias e tudo o mais (hoje há 6 criaturas). **Todos os números e nomes são propostas que o dono ajusta.** **Nada está feito ainda.** Mesmo molde do Leste: **um arquivo por criatura** em `src/monsters/north/<espécie>/`, painter em `src/render/creatures/north/...`, entrada no contrato de arte. Escala: comum, médio, elite, chefe (a do [Leste](BESTIARIO_LESTE.md)).

## As 26 criaturas (6 que já existem + 20 novas)
| # | Criatura | Tier | Vida | Dano | XP | Ataque e efeito | Onde | Saque |
| ---: | --- | --- | ---: | ---: | ---: | --- | --- | --- |
| 1 | Lobo de Cristal Glacial *(existe; desenho refeito, ADR 0197)* | médio | 140 | 25 | 110 | mordida rápida | tundra, caverna | Presa de cristal |
| 2 | Urso Polar Rúnico *(existe; desenho refeito, ADR 0196)* | elite | 340 | 34 | 260 | congela | gelo | Garra rúnica |
| 3 | Yeti Boreal *(existe; desenho refeito de perfil, ADR 0194)* | elite | 380 | 36 | 280 | bola de neve, congela | montanhas | Pelo de yeti |
| 4 | Mamute Blindado da Tundra *(existe; desenho refeito, ADR 0195)* | elite | 450 | 40 | 340 | pisão que atordoa | tundra | Presa de mamute |
| 5 | Banshee da Geada *(existe; desenho refeito, ADR 0198)* | médio | 155 | 37 | 185 | gelo espectral, deixa lento | neve, lago congelado, cavernas | Ectoplasma Congelado |
| 6 | Espírito da Geada *(existe; desenho refeito, ADR 0199)* | médio | 160 | 32 | 150 | lança gelo, atrasa os golpes | neve, lago congelado, cavernas | Essência de Gelo |
| 7 | Lebre da Neve *(existe, ADR 0189)* | comum | 30 | 5 | 12 | foge aos saltos (com 60 % da vida ou menos) | tundra e campo de neve | Pelo Branco, Carne de Lebre |
| 8 | Raposa Ártica *(existe, ADR 0190)* | comum | 45 | 9 | 20 | morde pelos lados e foge com 35 % da vida ou menos | tundra e campo de neve | Pele de Raposa, Cauda Felpuda |
| 9 | Morsa Brutal *(existe, ADR 0192)* | médio | 180 | 20 | 90 | pancada com as presas, lenta, nunca foge; nasce na margem do lago congelado | costa gelada | Presa de Morsa, Gordura de Morsa |
| 10 | Foca-Leopardo *(existe, ADR 0193)* | médio | 130 | 22 | 85 | investe em linha reta, veloz; volta para a água com 25 % da vida ou menos; nasce na margem do lago congelado | costa gelada | Pele Manchada, Dente de Foca |
| 11 | Esquimó Caçador *(existe, ADR 0204; só na neve profunda, ainda sem acampamentos)* | médio | 110 | 20 | 80 | lança curta (6 tiles) | vilas e acampamentos de gelo | Lança de osso |
| 12 | Esquimó Xamã *(existe, ADR 0206; só na neve profunda, ainda sem acampamentos)* | médio | 95 | 22 | 110 | chama o frio do totem (6 tiles, congela o herói por 1,1 s); o totem cura 24 de vida dos aliados a 5 tiles, a cada 4 s | acampamentos | Totem de Osso, Pele de Foca, Cristal de Geada |
| 13 | Bárbaro da Neve *(existe, ADR 0207; só na neve profunda, ainda sem acampamentos)* | médio | 170 | 24 | 100 | machado de gelo: investida 30 % mais veloz acima de 70 px e empurrão de 22 px; nunca foge | acampamentos | Machado de Gelo, Pele de Foca, Carne Gorda |
| 14 | Bárbaro Berserker *(existe, ADR 0208; só na neve profunda, ainda sem acampamentos)* | médio | 150 | 28 | 115 | enlouquece com 50 % da vida ou menos: golpe 50 % mais forte (42) e corrida 30 % mais veloz, mas a defesa cai de 5 para 0; nunca foge | acampamentos | Colar de Dentes, Pele de Foca, Carne Gorda |
| 15 | Arqueiro Bárbaro *(existe, ADR 0210; só na neve profunda, ainda sem acampamentos)* | médio | 105 | 24 | 95 | arco (7 tiles) com flecha de gelo (deixa o herói lento por 3 s); mantém a distância e recua com 35 % da vida | acampamentos | Flecha de Gelo, Pele de Foca, Corda de Tendão |
| 16 | Corvo da Nevasca *(existe, ADR 0191; o bando, ADR 0203)* | comum | 35 | 8 | 16 | voa e mergulha direto; foge com 30 % da vida ou menos | tundra e campo de neve | Pena Negra, Olho de Corvo |
| 17 | Golem de Neve *(existe, ADR 0213)* | médio | 210 | 22 | 110 | soco pesado que empurra 30 px; lento (46); defesa 10; leva 1,5 vez o dano de fogo (golpe e queimadura) | tundra | Núcleo de Neve, Neve Compactada |
| 18 | Troll do Gelo *(existe, ADR 0214)* | médio | 200 | 27 | 125 | cacete que atordoa 0,5 s; regenera 3 de vida por segundo depois de 3 s sem apanhar, e o fogo (queimadura) estanca a cura | campo de neve e cavernas de gelo | Dente Gelado, Pele Gelada de Troll, Cacete de Gelo |
| 19 | Elemental de Gelo *(existe, ADR 0215; só nas cavernas de gelo)* | elite | 330 | 33 | 270 | flutua e atira estilhaços (150 px, 25 de dano, deixa o herói lento por 2,5 s) mantendo 70 px de distância; ao morrer se estilhaça (22 de dano a quem está a menos de 80 px); imune a congelamento (magia de gelo e golpe de gelo não o deixam lento) | cavernas de gelo | Cristal Elemental, Estilhaço Eterno |
| 20 | Fantasma da Montanha *(existe, ADR 0217; campo de neve)* | médio | 150 | 24 | 135 | paira e rodeia o herói; o toque deixa lento (2,5 s); **some e reaparece**: 5,5 s sólido, 1 s esmaecendo, 1 s voltando a 90 px do herói; intangível enquanto esmaece ou volta *(atravessar pedras baixas ficou para depois)* | campo de neve | Névoa Engarrafada (50%), Lençol Gelado (30%) |
| 21 | Espectro do Nevoeiro *(existe, ADR 0218; campo de neve)* | elite | 280 | 32 | 260 | paira a 70 px e lança a nuvem (140 px, 24 de dano, **cega por 3,5 s**); de perto o grito **atordoa 0,5 s** (a menos de 54 px) | campo de neve *(vales de névoa ainda não existem)* | Essência de Nevoeiro (50%), Véu Gelado (30%) |
| 22 | Cavaleiro Congelado *(existe, ADR 0219; campo de neve, as ruínas existem desde o 0220 e os guardas delas vieram no 0221)* | elite | 400 | 35 | 300 | espada e **escudo**: de frente leva metade do dano, pelas costas inteiro; imune a lentidão | campo de neve *(ruínas geladas depois)* | Elmo Congelado (50%), Escudo de Gelo Rachado (25%), Lâmina Gélida (15%) |
| 23 | Gigante de Gelo *(existe, ADR 0222; campo de neve e cavernas de gelo)* | elite | 470 | 42 | 360 | arremessa blocos (192 px, 32 de dano); o **pisão** atordoa 0,5 s a menos de 64 px; lento (44), não foge | campo de neve, cavernas de gelo *(vales depois)* | Bloco de Gelo Eterno (50%), Colar de Presas Geladas (25%), Lasca de Gelo Azul (65%) |
| 24 | Dragão de Gelo Jovem *(existe, ADR 0223; campo de neve)* | elite | 440 | 40 | 350 | paira a 70 px e solta o **sopro em cone** (35° de cada lado da mira gravada no começo do preparo; 30 de dano, **lento por 3,5 s**); quem sai de lado escapa; o toque de perto bate 40 | campo de neve *(montanhas depois)* | Escama de Gelo (60%), Presa de Dragão Jovem (25%), Coração Gélido (8%) |
| 25 | Gigante de Gelo Ancião | elite | 520 | 44 | 400 | blocos e tremor de área | masmorra do Norte | Coroa de gelo |
| 26 | **Dragão Boreal** | chefe | 1500 | 60 | 1200 | sopro em cadeia, tempestade de gelo | masmorra do Norte | baú de Cripta Coin, Coração de Gelo |

## Os povos
- **Esquimós** e **bárbaros da neve** vivem em acampamentos e vilas de gelo; **hostis aos humanos** nas bordas, e mais ao norte há os que tolerem comércio (a cidade do Norte, em proposta própria).
- **Fantasmas, espectros e o cavaleiro** assombram **ruínas e vales de névoa**.
- **Gigantes e dragões** no alto das montanhas; **a masmorra de vários andares do Norte** (tema `glacial`) termina no Dragão Boreal.

## Os lotes (proposta)
1. **L1:** fauna comum (lebre, raposa, corvo), morsa e foca (7 a 10, 16). **Feito:** a lebre (ADR 0189), a raposa (ADR 0190) o corvo (ADR 0191) e a morsa (ADR 0192) e a foca-leopardo (ADR 0193); o lote L1 está completo.
2. **L2:** esquimós e bárbaros (11 a 15) e os acampamentos de gelo. **Feito:** o Esquimó Caçador (ADR 0204) o Esquimó Xamã (ADR 0206) o Bárbaro da Neve (ADR 0207) o Bárbaro Berserker (ADR 0208) e o Arqueiro Bárbaro (ADR 0210), **com o que os cinco do lote L2 estão feitos**; os acampamentos de gelo estão feitos em duas fatias (ADR 0211: o lugar, a colisão e a arte; ADR 0212: os moradores, três por acampamento; o acampamento seguro de viajante está feito no ADR 0216).
3. **L3:** golem de neve, troll do gelo, elemental (17 a 19). **Feito:** o Golem de Neve (ADR 0213), o Troll do Gelo (ADR 0214) e o Elemental de Gelo (ADR 0215), **com o que os três do lote L3 estão feitos**.
4. **L4:** fantasma, espectro e o cavaleiro congelado (20 a 22), com as ruínas. **Feito:** o Fantasma da Montanha (ADR 0217), o Espectro do Nevoeiro (ADR 0218) e o Cavaleiro Congelado (ADR 0219); as ruínas (cenário, ADR 0220) e os guardas delas (ADR 0221). **O lote L4 está completo.**
5. **L5:** gigante e dragão jovem (23, 24). **Feito:** o Gigante de Gelo (ADR 0222) e o Dragão de Gelo Jovem (ADR 0223). **O lote L5 está completo.** O Gigante de Gelo é também o piloto da arte 3D pré-renderizada (ADR 0224).
6. **L6:** a masmorra do Norte (3 andares), o gigante ancião e o Dragão Boreal.
Cada lote: ficha, painter, arte no contrato, saque, testes, e o bot de QA ganha as criaturas. **Sempre**: conferir o caminhar da criatura nova (anda para o herói, olha para onde anda, faz ronda, não empaca em obstáculo, respawn regular): a auditoria `tests/creatures/walk-audit.test.ts` cobre toda espécie do catálogo (ADR 0205); se o lote mexer em nascimento, conferir também no mundo de verdade.
