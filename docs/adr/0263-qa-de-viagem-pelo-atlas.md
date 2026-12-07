# 0263 — Verificação de viagem pelo Atlas no navegador

A missão de navegador recebe tiles absolutos porque essa é a unidade que o Atlas seleciona e o HUD informa. Ela usa o save descartável dos testes de navegador e aciona a viagem pelo inventário. O aviso de chegada do jogo pode se referir a um ponto caminhável próximo quando o destino cai sobre um obstáculo. Por isso a verificação exige também o tile solicitado no seletor e no HUD final, com a viagem encerrada.

O processo usa o Chromium indicado pelo operador e uma origem explícita de loopback. A CLI offline continua com seu contrato em unidades do mundo. O [guia do executor](../../qa-autonomous/README.md) descreve a conversão, os limites e a reprodução local.
