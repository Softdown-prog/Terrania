# ADR 0253 — Executor de QA autônomo isolado

**Estado:** piloto (apenas combate controlado do Cavaleiro nível 100) · **Data:** 2026-12-06

## Contexto

O bot de QA não deve exigir que um assistente movimente o personagem ou intervenha a cada passo. O dono pediu pasta própria, contêiner Docker na VPS, tarefas por coordenadas X/Y e execução de até duas horas.

## Decisão

Criar `qa-autonomous/`, separado de `src/qa/` e de gameplay/UI. O executor chama APIs já existentes, começando com `runCombatQa(seed, "knight-100")`, executa um contrato de missão validado e emite JSON verificável. Docker usa Node 24, sem dependências extras nem serviços, com usuário sem privilégios. O exemplo de execução explicita `--network none` e `--read-only`.

**Não disfarçar trabalho futuro como pronto.** Este piloto tem monstros controlados, não spawns naturais. O contrato recusa coordenadas X/Y, outros objetivos e opções de timeout enquanto a navegação, fila persistente e watchdog não estiverem implementados. Fases futuras constam da Issue #166 e exigem novos testes.

## Restrições

Sem deploy na VPS, merge na `main`, assets ou mudanças nas regras do motor. Qualquer missão que falhe retorna status de falha e exit code não zero; o relatório declara limites de cobertura.
