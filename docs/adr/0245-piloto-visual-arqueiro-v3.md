# ADR 0245 — Piloto visual do Arqueiro V3

**Estado:** experimental, na branch de revisão. Rodrigo aprovou a prévia e autorizou esta integração em teste.

A branch depende da base de renderização do [PR #164](https://github.com/Softdown-prog/Terrania/pull/164), no commit `946a1319afb3ff0b8d12fcebf8a6e9fb2a178521`. Revisar o delta do Arqueiro contra essa base. Quando a base entrar em `main`, atualizar a branch de revisão para que o delta continue restrito ao Arqueiro.

O render canônico usa as duas folhas originais RGBA de 1280×640, com oito colunas, quatro vistas independentes, pivô (80, 123) e escala de 2 px por unidade. A fase da passada seleciona os seis passos. A puxada lê o tempo do tiro que já vem da simulação. A coluna de soltura começa no limite de `Player.consumeStrike` e vem sem flecha encaixada. A reserva procedural também oculta a flecha encaixada a partir desse instante. O voo continua a cargo de `ArrowFlights` na superfície e na caverna.

O piloto representa o visual inicial do conjunto Couro Cru completo com o Arco de Caça. Equipamento divergente, montaria, queda, golpe diferente, reação durante o tiro e folha indisponível ou com dimensões inválidas acionam o desenho procedural. O inventário continua usando as peças reais do save. A recoloração experimental usa os IDs R/G/B das máscaras originais para gibão, mangas/calça e faixa. Arco, aljava, flechas, pele e metal ficam fora da tintura.

O manifesto, a receita, os metadados e o relatório de hashes originais ficam em `scripts/sprites3d/heroes`. Hash SHA-256 do ZIP corrigido: `d83a51ec2972d519becd9824a8e3fdf903ff8e3f7df66b1933a9911428af67ac`. Os 31 hashes internos conferem com o ZIP. As versões paletizadas, a folha menor e as imagens de recoloração do handoff são referências de revisão. A comparação de pixels das recolorações prontas revelou diferenças fora dos IDs ativos das máscaras finais. O jogo usa as folhas e máscaras oficiais e aplica a sua própria tintura pelos IDs têxteis. O leitor e a lista de exceções dos validadores de arte permanecem os mesmos.

`npm run test:browser -- archer-v3.spec.ts archer-gear.spec.ts archer-bows.spec.ts archer-shot.spec.ts` testa o Canvas em 1× nas duas cenas e o efeito de trocar equipamento durante a partida, além do disparo real com alvo no Chromium desktop e no perfil Android Pixel 5.

- [Partida em desktop e Android](../screenshots/archer-v3/partida-desktop-android.png)
- [Sequência 1× em desktop](../screenshots/archer-v3/desktop-superficie-caverna-1x.png)
- [Sequência 1× em Android emulado](../screenshots/archer-v3/android-superficie-caverna-1x.png)
- [Recorte de `npm run art:preview`](../screenshots/archer-v3/reserva-procedural.png)

A normalização de 70 px da silhueta em repouso, decidida pelo dono, usa o mesmo fator uniforme do ADR 0260 também nas duas folhas do Arqueiro, preservando pivô, máscara e dados originais. As capturas anteriores são históricas.
