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
