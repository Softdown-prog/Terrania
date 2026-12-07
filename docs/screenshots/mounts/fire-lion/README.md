# Leão do Fogo — prévia 002 para revisão

Render real do CH: [47719609459](https://github.com/Softdown-prog/Ch_blender/actions/runs/47719609459),
fonte `775fdcbe09305ac3c2a77af1a54d75674c954956`, Blender 5.3.0. São doze
renders a 16 amostras, após medir as 104 poses. Não é atlas final nem gameplay.

- [Comparação ao painter nas oito vistas](comparison.png).
- [Cavaleiro em repouso e quatro fases laterais](rider-walk.png).
- [Quatro classes nas oito vistas](riders-eight-views.png).
- [Quatro classes em repouso e passada lateral](riders-walk.png).

As quatro classes usam `renderHero`, equipamento real e a pose procedural
montada atual. Os pacotes novos de herói cobrem estados a pé; estas pranchas
não apresentam poses 3D montadas inexistentes. Sela, mãos, pernas, sobreposição
e proporções precisam de aceite visual. A composição atual não tem máscara
de profundidade. Repouso é estático; chamas variam durante a passada.

## Medidas e origem

| Medida | Painter → prévia 002 |
| --- | --- |
| Largura lateral | 96 → 93 unidades (−3,1%) |
| Frente | 47,5 → 45 unidades |
| Costas | 51,5 → 45 unidades |
| Diagonais de frente | 71 → 75,5 unidades |
| Diagonais de costas | 72 → 75 unidades |
| Altura lateral acima do chão | 65 → 60/61 unidades |
| Assento | −37 → −37,000022 |

Mesma célula candidata 224 a 2 px/unidade, câmera, luz, AgX e kit canônicos.
Desvio máximo entre bob da sela e do herói: 0,00000153 unidade nas amostras.
Conferidos digest do ZIP do GitHub, 33 insumos contra blobs fixados, doze hashes
de frames, pixels RGBA sem recorte, geometria e soquetes das 104 poses.
Hashes das imagens, scripts e bundles reais ficam em `comparison.json`,
`riders-review.json` e `provenance.json`; `proxy-report.json` é o recibo original.

A prévia 001, run `47718864808`, passou tecnicamente, mas foi rejeitada na
inspeção interna por juba plana e cabeça pequena. A 002 acrescenta volume,
reforça cabeça/tronco e conserva a escala geral. Nenhuma foi aprovada pelo dono
até este registro. Oito regressões novas, 55 testes de montarias e 108 gerais
do CH passaram; verificação estrutural não substitui revisão artística.

## Reprodução e próxima etapa

Após baixar e conferir o artefato `mount-preview-fire-lion` do run acima:

```sh
node scripts/sprites3d/mounts/review_board.mjs <artefato>/proxy <nova-pasta>
node scripts/sprites3d/mounts/review_riders.mjs <artefato>/proxy <nova-pasta>
```

O [contrato de montarias](../../../MONTARIAS_3D.md) exige prévia aprovada antes
do final de 104 quadros a 64 amostras e depois captura real desktop/Android.
O Leão continua procedural no jogo. Sem merge, deploy ou VPS nesta etapa.

Tipagem, arquitetura, build e orçamento passaram. A suíte Windows terminou
em 3293/3300, com as sete falhas herdadas de portabilidade, sem enfraquecer
contratos. [Saída resumida e hashes dos logs](validation.json) e
[captura contratual da reserva procedural](procedural-art-preview.png).
