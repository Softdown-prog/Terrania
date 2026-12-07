# 0262 — Caminhada local por coordenadas no executor de QA

A missão experimental `go-to` usa coordenadas absolutas do mundo, o ponto inicial da simulação e o planejador local do motor. A execução mede o movimento após cada atualização e exige proximidade com passagem livre para aprovar. O orçamento em ticks torna comparáveis as execuções com a mesma seed. O contrato e os motivos de parada estão no [guia do executor](../../qa-autonomous/README.md).
