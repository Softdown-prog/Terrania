# ADR 0239 — Conversão candidata dos monstros do Oeste pelo CH Blender

**Estado:** trabalho solicitado pelo dono; modelos e prévias candidatos,
integração das folhas condicionada à revisão visual e aos testes no jogo.

## Escopo e motivo

Converter o catálogo inteiro de `src/monsters/west/index.ts`: Golem de Basalto,
Draconato das Escarpas, Grifo das Cumeadas e Salamandra de Magma. O módulo dono
da mudança visual é `renderer` (ativo), entrada `regionalCreatures.ts` e painters
individuais em `src/render/creatures/west/`. Catálogo, atributos, IA, colisão,
spawn, loot, save e protocolo não são alterados por esta conversão.

O jogo recebe folhas V2 8×4: seis quadros de caminhada e dois de preparo em cada
vista frente/costas/leste/oeste. Oeste é renderizado a -90 graus, sem flip. O
kit e o estúdio canônicos vêm do Terrania
`fdcaca5b5f9c49c500ce16ee97c6372c9382f993`; câmera e luz não mudam.

## Produção e revisão

Os quatro modelos e receitas vivem individualmente em
[`Ch_blender/tools/terrania/handoffs/`](https://github.com/Softdown-prog/Ch_blender/tree/feat/west-creatures-v2/tools/terrania/handoffs).
O [executor candidato V2](https://github.com/Softdown-prog/Ch_blender/blob/feat/west-creatures-v2/tools/terrania/candidate_v2.py)
usa a imagem Blender 5.3.0 já fixada pelo CH e confere a geometria avaliada de
32 poses antes de qualquer render. Não dispara a fila histórica nem usa cache V1.
Prévia: quatro vistas paradas, 16 amostras. Final: 32 renders reais, 64 amostras,
três vezes a célula, redução pelo empacotador canônico. Hashes, rotação, fase e
preparo ficam no relatório. Teto de 250000 bytes por folha, respeitando também
o limite mais restrito do estúdio; nenhuma redução automática de qualidade.

As larguras procedurais medidas foram 77,5 / 76 / 86,3 / 84 unidades,
respectivamente. A prancha de comparação usa os painters reais e o `renderHero`
na mesma escala. Ela é uma **prévia estática**, não captura de gameplay.
Enquadramento e proporções são corrigidos antes da revisão. O relatório verde
confere estrutura, não acabamento ou aceitação artística.

O final exige registro explícito de revisão ligado ao SHA da prévia e ao
fingerprint de fontes, receita, kit e validadores. Mudança nas fontes invalida o
aceite. A publicação do PNG no jogo não é automática.

## Validação e integração pendentes

`tests/creatures/walk-audit.test.ts` agora cobre nascimentos naturais das quatro
espécies do Oeste: movimento com colisões, orientação, prazo de respawn,
distância do herói, vida cheia e ponto original. A lista é comparada ao catálogo
oeste para não omitir uma espécie.

Após o aceite das prévias: renderizar os 32 quadros de cada espécie, verificar
integridade, recorte, variação e limites; copiar modelo/receita/PNG para os
caminhos canônicos do Terrania e carimbar; registrar `layoutVersion: 2` e ligar
`renderSpriteCreature` no painter existente, preservando a reserva procedural.
Conferir as quatro vistas, caminhada e preparo ao lado do herói no jogo,
desktop e Android; executar arquitetura, tipagem, suíte completa, build e
orçamento. Só então a conversão poderá ser declarada integrada e aceita.
