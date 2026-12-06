# Experimento isolado — cenário verde pré-renderizado

**Status:** protótipo e render real da árvore verde executados no GitHub Actions, com comparação A/B entre o sprite extraído do Canvas e a árvore 3D genuína. **Ainda não aprovado artisticamente e não integrado ao jogo.**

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

## Árvore verde — teste visual e regressão (2026-12-06)

O workflow [experimental-world-blender.yml](../../.github/workflows/experimental-world-blender.yml) usa Node 24 e Playwright para extrair uma árvore **real** do renderizador do Terrania. Depois renderiza `tree_identity_blender.py` com geometria 3D independente e publica três PNGs: referência do jogo, modelo 3D e painel lado a lado com escala nativa.

A correção após o commit `95e6b5f` mantém o tronco parcialmente exposto e substitui folhas compridas e pontiagudas por folhas mais largas e próximas da copa. A geometria recebe ondulações suaves para quebrar o efeito de bolas perfeitas. A rodada seguinte adicionou 234 tufos foliares arredondados, feitos de malhas 3D sobre as copas, e reduziu de 1008 para 504 as folhas pontiagudas que prejudicavam a silhueta. Os tufos usam variação de luz no topo/esquerda e sombras internas, seguindo as diferenças de cor observadas no sprite original; a qualidade artística precisa ser reavaliada no novo render. `validate_tree_render.py` verifica os pixels marrons visíveis na parte inferior do **render efetivo** e falha se a folhagem voltar a esconder o tronco completamente. Isso é apenas uma regressão visual objetiva; não substitui inspeção humana dos PNGs.

Para reproduzir localmente, após exportar a referência com `node experiments/world-prerender/export_native_world.mjs /tmp/terrania-native`, execute:

```sh
blender -b -t 2 --python-exit-code 1 --python experiments/world-prerender/tree_identity_blender.py -- /tmp/terrania-broadleaf-3d.png
python3 experiments/world-prerender/validate_tree_render.py /tmp/terrania-broadleaf-3d.png  # requer Pillow
```

**Portão de decisão:** comparar a árvore renderizada ao lado da referência em 1:1 antes de aprovar ou pensar em integrar. A mudança continua restrita à branch experimental, sem alteração de gameplay, colisões ou assets de produção.
