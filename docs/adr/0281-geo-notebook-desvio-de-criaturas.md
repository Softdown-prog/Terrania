# ADR 0281 — Geo Notebook como auxiliar de desvio das criaturas

Data: 29/12/2026. Status: integração na main; correção de regressões em validação.

## Decisão
Usar o subset matemático do Geo Notebook, commit 9fc102f824bb15d71ed4e852fff206ffd08f4799, em TypeScript sem workers Node, rede, dependência npm ou treinamento de IA. A origem e a licença estão em `src/engine/geometry/geo-notebook/`.

Após detectar o primeiro empaque de uma sequência (regra ADR 0205), `RegionalMonster.update` pede a `geoDetourSide` duas sondas laterais de alcance 12–96 px. O `clearPath` existente rejeita caminhos bloqueados; quando as duas rotas completas são viáveis, Geo compara exatamente suas somas de raízes, com margem de 1 px e precisão limitada a 128 bits. Um lado viável pode substituir o bloqueado, e empate/inconclusivo preserva o lado original. O movimento continua em `moveBody`, com as mesmas regras de colisão, proteção da vila, ritmo, atributos e eventos. A implementação não é A* nem substitui o motor; a IA matemática não roda a cada frame. Não há alterações em save, API, combate, arte ou Slime comum.

## Correção após CI
O seletor passa a viver em `src/engine/movement/geoDetour.ts`, preservando a dependência unidirecional do bestiário. A decisão geométrica inicial é mantida durante as tentativas posteriores: a recuperação clássica aumenta a duração e alterna o lado conforme ADR 0205, sem ser sobrescrita por nova sondagem. A versão inicial falhava no Cogumelo Andante e no Elemental de Gelo; o teste com as mesmas paredes e os mesmos IDs confirma que ambos contornam com a correção. O cálculo de rotas continua auxiliar e não autoriza atravessar colisão.

## Validação local
Node 24.24.0, teste original do módulo (8 casos) e regressões novas (6 casos): 14/14. O teste do Golem de Neve usando `RegionalMonster.update` falha na revisão sem a integração e passa com a integração. Em um cenário sintético controlado (parede, única saída lateral), primeira movimentação lateral maior que 1 px: 3,10 s → 0,35 s de tempo simulado; ultrapassar a parede x=30: 4,80 s → 1,85 s. Sem violação do validador de posição nos 100 passos de cada execução. Estes não são benchmarks de FPS nem do jogo completo.
O kit matemático foi portado a partir de fontes originais de Rodrigo Lopes; a comparação de trajetos produz somente recomendação, não permissão de travessia. Ainda faltam build Angular, checagem TypeScript completa, bateria integral e navegação desktop/Android antes de promover.
