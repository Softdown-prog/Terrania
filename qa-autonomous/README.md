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
- **X/Y e outros objetivos são rejeitados** até existir um executor que os cumpra; nunca declarar sucesso ignorando parâmetros.
- O contêiner é de execução única, sem rede por padrão no exemplo. Ainda **não** existem fila persistente, watchdog de até 2 horas, cancelamento, monitoramento automático ou deploy. Esses requisitos estão na [Issue #166](https://github.com/Softdown-prog/Terrania/issues/166).
- Não adicionar assets nem alterar lógica do jogo para facilitar o teste. CI verde antes de cada próximo lote; não subir à VPS sem autorização.
