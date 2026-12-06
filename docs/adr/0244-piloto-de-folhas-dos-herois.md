# ADR 0244 — Piloto de folhas dos heróis

**Estado:** experimental, para revisão na branch de teste.

O piloto desenha sete folhas RGBA aprovadas para as três vocações no Canvas
canônico de `renderHero`. Reutiliza o carregador de folhas e preserva o
desenhador procedural e seus validadores. As folhas e máscaras originais estão
em `public/hero-sprites`; o manifesto, as receitas, os metadados e os hashes
do handoff estão em `scripts/sprites3d/heroes`. As variantes indexadas e as
provas mencionadas nos metadados pertencem ao experimento de origem. A
produção das máscaras segue como piloto manual sobre a saída do CH Blender.

Cada célula mede 160×160 px, com dois pixels por unidade e pivô em (80, 123).
As quatro linhas são sul, norte, leste e oeste. A passada lê a fase existente
do movimento. As colunas de ataque/conjuração leem o preparo e o tempo
restante que o motor já fornece. O Druida também lê vida e tempo de reação.
Cura e canalização da folha do Druida, e defesa da folha do Cavaleiro, ficam
reservadas a estados visuais explícitos. O brilho de cura existente continua
associado ao estado atual do jogo.

A folha é uma combinação indivisível de corpo, roupa e arma:

- Mago: cajado de Aprendiz, chapéu, túnica, calça e botas de Aprendiz. Livro,
  pingente e anel permanecem no desenho procedural quando equipados.
- Druida: bordão de Galho e conjunto Coelho completo, como visual do kit
  inicial. Os acessórios do Coelho já não tinham camadas individuais no
  desenhador procedural.
- Cavaleiro: espada inicial, elmo, peitoral, escudo, calça e botas iniciais.
  Mochila, pingente e qualquer outra combinação voltam ao procedural.

Montaria, combinação diferente, dados insuficientes, folha ausente ou
incompatível e reação sem cobertura seguem pelo desenho procedural a cada
quadro. O Cavaleiro começa sem armadura e usa o procedural até vestir o kit
coberto. No Mago recém-criado, retire livro, anel e pingente para ver o piloto.

A prova de recoloração usa `experimentalClothTint` no estado de render para
inspeção, sem opção de jogo ou persistência. Altera túnica e capa/chapéu do
Mago (R/G), túnica primária e capa do Druida (R/B), e tecido do Cavaleiro (G).
A cobertura vem do alfa da máscara. Cores protegidas e alfa da imagem-base
permanecem preservados. A cache limita as células recoloridas por folha.

## Revisão visual

`npm run test:browser -- hero-sprites.spec.ts` captura as quatro vistas na
superfície, os seis passos e os estados de combate e reação em caverna. Cada
célula é desenhada em escala 1× pelo Canvas do jogo, com o terreno e a
caverna reais, em um cenário determinístico de teste. A última linha mostra
a prova de tecido. Reação e queda do Mago e do Cavaleiro mostram o fallback.

- [Chromium desktop](../screenshots/hero-sprites/desktop.png)
- [Chromium com perfil Pixel 5](../screenshots/hero-sprites/android-pixel-5.png)

## Escala visual de integração

Por decisão do dono em 2026-12-06, os quatro heróis pré-renderizados passam a ter 70 px de silhueta de referência (sul, repouso), sem alterar a resolução original de 160 px, os hashes, as máscaras ou as receitas de origem. O fator uniforme por vocação deriva da altura medida nos metadados; todas as direções e ações mantêm o mesmo fator e o pivô dos pés. A altura das poses varia naturalmente. Colisão, alcance, inventário e reserva procedural permanecem inalterados. As capturas anteriores a esta mudança são históricas; o CI deve produzir novas evidências.
