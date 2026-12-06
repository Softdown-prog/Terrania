# Experimento isolado — cenário verde pré-renderizado

**Status:** script de geração preparado; render real e comparação visual ainda não executados. **Não integrado ao jogo.**

## Objetivo

Comparar um pequeno recorte verde com trilha, árvores, pedras e vegetação em render 3D do Blender com a linguagem visual procedural do Terrania. É uma **composição de teste inspirada no bioma verde**, não uma captura fiel de coordenadas, geometria, colisões ou semente do mundo existente. A etapa seguinte deverá selecionar coordenadas reais e extrair a disposição dos elementos para comparação 1:1.

## Execução

Requer Blender com suporte a Cycles. Na raiz do repositório:

```sh
blender -b -t 2 --python experiments/world-prerender/green_slice.py -- /tmp/terrania-green-slice.png
```

Saída esperada: PNG RGBA 1024×1024, fundo transparente, 64 samples, câmera ortográfica e luz fixa. O script usa semente determinística. Não modifica `src/`, `public/`, receitas de criaturas, build, registro, CI, motor ou deploy.

## Critérios de avaliação

1. Renderizar no Blender e verificar saída e logs; sem render real, não declarar protótipo visual aprovado.
2. Capturar um trecho real do Terrania no mesmo bioma para comparação.
3. Comparar orientação de câmera, escala em relação ao herói, tileabilidade, bordas, sombras, materiais e contraste.
4. Medir bytes do PNG, tempo de render e memória; depois testar composição de múltiplos recortes sem emendas.
5. Avaliar impacto de obstáculos, sobreposição do herói e objetos interativos antes de qualquer proposta de integração.
6. Se aprovado artisticamente, propor ADR e um pipeline separado; **não fazer merge nem publicar** nesta fase.

A decisão atual do projeto mantém cenário procedural. Esta branch apenas investiga uma alternativa, sem alterar essa decisão.
