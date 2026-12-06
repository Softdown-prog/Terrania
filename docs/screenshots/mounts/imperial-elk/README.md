# Alce Imperial — prévia para aceite

Prévia real [47680691944](https://github.com/Softdown-prog/Ch_blender/actions/runs/47680691944),
fonte `70a989da2c644a428d18998e49ffac7a29afaa5d`, Blender 5.3.0.
`comparison.png` compara o painter e o Alce 3D, sozinhos e com o herói, nas
oito direções. `rider-walk.png` mostra repouso e quatro fases laterais.
São pranchas estáticas com `renderMount`/`renderHero` reais, não gameplay.

**Prévia aprovada pelo dono com “Aprovo o visual”.** O recibo
`scripts/sprites3d/mounts/approvals/imperial-elk.preview-001.json` prende o aceite
às imagens e fontes revistas. Estes doze renders continuam sendo prévia a 16
amostras. O final [47682521952](https://github.com/Softdown-prog/Ch_blender/actions/runs/47682521952)
terminou com quatro partes e coletor aprovados: 104 quadros a 64 amostras,
RGBA 3328×2048, 1834226 bytes PNG. A integração e as [capturas no jogo](game/README.md)
foram verificadas em desktop e Pixel 5 emulado, separadamente destas pranchas.

Verificação independente: 27 insumos contra os blobs dos commits fixados,
doze hashes de quadros, PNGs, geometria, articulações e soquetes. As 104 poses
passaram no preflight. A fonte permanece igual após conciliar o CH com a main
`8e2ad04`; os executores aceitos do cavalo e do bode não foram alterados.

| Medida | Painter → Blender |
| --- | --- |
| Largura lateral | 83,5 → 84 unidades |
| Largura frontal | 43 → 43 |
| Altura lateral acima do chão | 90 → 95,5 |
| Altura frontal | 90 → 82,5 |
| Assento | −51 → −51,00003 |

A galhada tem haste e seis ramificações por lado, conectadas e simétricas.
Pernas longas com IK, focinho claro, papo de pelo e sela/manta próprios.
O desvio máximo medido entre bob da sela e do herói é 0,0000092 unidade.
Proporções e oclusão ainda exigem o aceite visual; as métricas não o substituem.

Autoria e dependências no [CH #12](https://github.com/Softdown-prog/Ch_blender/pull/12).
O PR #8 anterior foi mesclado na antiga base do Oeste depois que ela já havia
entrado na main; o #12 leva as dependências ausentes à main atual, sem refazer
os merges anteriores. Nesta tarefa não houve merge ou deploy.

Reprodução: `node scripts/sprites3d/mounts/review_board.mjs <artefato>/proxy <nova-pasta>`.
Os hashes das pranchas e do bundle ficam em `comparison.json`; o relatório
original e a conferência independente acompanham as imagens. Novos heróis
ainda não recebidos; a prévia não certifica a compatibilidade deles.
