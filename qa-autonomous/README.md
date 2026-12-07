# QA autônomo — contêiner isolado (piloto)

Módulo próprio de execução de missões de QA. **Não é o bot definitivo**: esta primeira microtarefa comprova que o contêiner pode reutilizar o cenário real `createQaKnight100` / `runCombatQa(seed, "knight-100")` sem copiar o motor.

## Executar o exemplo

```bash
node --experimental-strip-types qa-autonomous/cli.mjs qa-autonomous/examples/knight-100.json > qa-autonomous-report.json
docker build -f qa-autonomous/Dockerfile -t terrania-qa-autonomous:local .
docker run --rm --network none --read-only --cap-drop=ALL --pids-limit=128 --memory=512m terrania-qa-autonomous:local > qa-autonomous-report.json
```

O JSON identifica a missão, seed, classe e nível 100, cinco encontros de combate **controlados**, gel, equipamento, verificações e limitações. Códigos de saída: 0 = passou; 1 = cenário falhou/incompleto; 2 = entrada/execução inválida. Repetir a mesma seed é determinístico.

## Limites e próximas microtarefas

- O cenário controlado **posiciona monstros de treino** no motor. Não prova respawn natural, caminhada até coordenadas X/Y, renderização, Android, produção ou acesso à VPS. O relatório sinaliza isso explicitamente.
- O cenário de combate continua rejeitando destinos. O cenário de caminhada aceita apenas o objetivo de deslocamento descrito abaixo.
- O contêiner é de execução única, sem rede por padrão no exemplo. Ainda **não** existem fila persistente, watchdog de até 2 horas, cancelamento, monitoramento automático ou deploy. Esses requisitos estão na [Issue #166](https://github.com/Softdown-prog/Terrania/issues/166).
- Não adicionar assets nem alterar lógica do jogo para facilitar o teste. CI verde antes de cada próximo lote; não subir à VPS sem autorização.

## Missão de deslocamento local

Com Node 24, use o exemplo ou passe um arquivo JSON com o mesmo formato:

```sh
node qa-autonomous/cli.mjs qa-autonomous/examples/go-to.json
docker run --rm --network none --read-only --cap-drop=ALL terrania-qa-autonomous:local qa-autonomous/examples/go-to.json
```

Em `go-to`, `target.x` e `target.y` são inteiros seguros em unidades absolutas do mundo (32 por tile). X cresce para a direita e Y para baixo. Informe ambos os eixos, a seed uint32 e `maxTicks` inteiro entre 1 e 3600. O executor rejeita campos extras. Cada tick simula 1/60 s.

O personagem parte do ponto inicial da simulação de superfície. O navegador do motor planeja rotas locais de até 650 unidades, com até três planejamentos se o movimento travar. A chegada exige distância euclidiana de até 7 unidades e segmento livre até o alvo. Um alvo inicial já nessas condições passa em zero ticks. A busca local pode falhar mesmo quando existe um caminho mais longo.

O relatório traz posições inicial e final, destino, distância percorrida, amostras reais a cada 15 ticks e a posição de parada. Somente `arrived` passa. `no-route` indica falha do planejamento local, `stalled` esgota as tentativas, `defeated` encerra na derrota e `tick-budget` esgota os ticks. Todos os quatro motivos retornam código 1.

## Missão no Chromium pelo Atlas

Com o jogo de homologação servido localmente, execute na raiz do checkout com Node 24, Playwright 1.56.1 e um executável Chromium já instalado:

```sh
CHROMIUM_PATH=/usr/bin/chromium node qa-autonomous/browser-cli.mjs http://127.0.0.1:5173 8 0 120
```

Os argumentos são a origem HTTP(S) de loopback do jogo, X, Y e o orçamento total em segundos (1–300, padrão 120). Use o caminho real do binário no ambiente. O Playwright pode ser resolvido pelas dependências do checkout ou pelo diretório de módulos presente em `NODE_PATH`. A versão 1.56.1 referencia Chromium 141. O comando abre um processo headless próprio, com contexto descartável, sem perfil pessoal, credenciais ou vídeo. O save inicial é a fixture do CI, com Cavaleiro na Vila, seed 842136 e posição de mundo (16, 16). O Dockerfile offline continua dedicado ao motor sem navegador.

**Unidade da entrada: tile absoluto**, X para leste, Y para sul. Para converter cada eixo da missão offline, use `Math.floor(mundo / 32)`: −1 unidade pertence ao tile −1, −32 também, e −33 pertence ao tile −2. O centro de um tile é `32 * tile + 16`; (8, 0) corresponde ao centro (272, 16). Esta etapa seleciona destinos visíveis nos Arredores (128 tiles de lado). A tolerância é zero tiles em ambos os eixos, na resolução exibida pelo HUD.

O JSON informa o destino solicitado e o lido no Atlas, as posições inicial e final observadas no HUD, o último aviso, a versão do navegador, o tempo decorrido em milissegundos e o código de saída. Antes da primeira leitura, posições aparecem como `null`. Somente a seleção correta seguida do aviso de chegada, viagem encerrada e tile final exato produz `arrived` (0). Obstáculo ou falta de rota produz `blocked`, expiração produz `timeout`, chegada em outro tile produz `wrong-destination` e falha de interação ou interrupção produz `navigation-failed` (todos 1). Entrada inválida retorna 2.

Para reproduzir o bloqueio com a mesma fixture, troque os argumentos finais por `-35 30 120`. O Atlas aceita o tile e o jogo recusa a viagem por água ou obstáculo.

A regressão direcionada executa ambas as missões pela CLI e confere os relatórios e os códigos dos processos:

```sh
CHROMIUM_PATH=/usr/bin/chromium node qa-autonomous/checks/browser-journey.mjs http://127.0.0.1:5173
```
