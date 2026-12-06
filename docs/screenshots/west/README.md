# Oeste — capturas reais no jogo

As quatro espécies foram inspecionadas junto ao herói em desktop e emulação
Pixel 5. Os PNGs são saídas diretas do navegador, sem edição de pixels. O script
fecha a dica de combate e o painel de missão pela interface para deixar os
modelos visíveis. Só o save posiciona o herói; as criaturas vêm do gerador normal.

Reprodução com Node 24: `npm run dev`, depois
`node scripts/sprites3d/west/capture_game.mjs`. O relatório
[captures.json](captures.json) guarda seed/ID natural, posição do save, colunas
observadas e hashes de cada captura. As imagens de combate mostram a sessão
real; a pose exata fotografada pode variar entre execuções.

32/32 casos de `tests/browser/west-sprites.spec.ts` passaram: quatro espécies,
quatro direções e dois perfis. Conferem caminhada com quadros distintos, oeste
sem flip e os dois preparos de ataque por espécie/perfil. Resumo em
[validation.json](validation.json). Emulação Android não é benchmark de celular.

| Espécie | Desktop | Android | Combate desktop | Combate Android |
| --- | --- | --- | --- | --- |
| basalt-golem | [ver](desktop/basalt-golem-game.png) | [ver](android/basalt-golem-game.png) | [ver](desktop/basalt-golem-combate.png) | [ver](android/basalt-golem-combate.png) |
| cliff-draconid | [ver](desktop/cliff-draconid-game.png) | [ver](android/cliff-draconid-game.png) | [ver](desktop/cliff-draconid-combate.png) | [ver](android/cliff-draconid-combate.png) |
| summit-griffin | [ver](desktop/summit-griffin-game.png) | [ver](android/summit-griffin-game.png) | [ver](desktop/summit-griffin-combate.png) | [ver](android/summit-griffin-combate.png) |
| magma-salamander | [ver](desktop/magma-salamander-game.png) | [ver](android/magma-salamander-game.png) | [ver](desktop/magma-salamander-combate.png) | [ver](android/magma-salamander-combate.png) |

![Reserva procedural preservada](procedural-art-preview.png)

Esta prancha usa as mesmas funções de `tests/helpers/artAssets.ts`, com espaço
para cada silhueta. A execução canônica de `npm run art:preview` também gerou
`artifacts/west/art-preview/pecas.png` e as pranchas regionais, guardadas localmente.
Os desenhos de reserva e os pisos do contrato continuam intactos; a lista fechada
de exceções não foi ampliada. As imagens desta pasta não entram no download do jogo.
