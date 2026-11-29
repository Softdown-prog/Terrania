# Reduzir mais o tamanho do mapa

**Proposta** do dono (2026-11-29). **Nada disto está feito ainda:** este documento junta o pedido, os números de hoje e o que falta decidir. **Todos os números e escolhas abaixo são propostas que o dono ajusta.**

## O pedido
O mapa foi feito para ser grande, mas ficou **grande demais**: há muitas áreas onde simplesmente não tem nada, e inventar coisas para encher esses espaços só pioraria a velocidade do jogo. O dono pediu para **reduzir mais um pouco o tamanho geral do mapa**.

## Onde estamos (ADR 0059)
O mapa já foi reduzido **uma vez, pela metade em cada lado** (a área caiu a um quarto). Os números moram em um lugar só, `src/world/mapSize.ts`, em tiles a partir da Vila da Travessia:

| O quê | Hoje (tiles) |
| --- | ---: |
| Parede invisível, por eixo (para cada lado) | 15.625 |
| Fim da região central / começo da mistura | 1.900 |
| Fim da mistura / região de fora pura | 4.850 |
| Costa do Leste: começa / mar aberto | 3.550 / 11.500 |
| Pântano do sudeste | 4.500 |
| Poço Negro, ao sul da Vila | 7.756 |

Para ter ideia do tamanho: o herói anda cerca de **3,9 tiles por segundo** a pé, então **do centro à parede leva mais de uma hora** e **da Vila ao Poço Negro cerca de 33 minutos** (a montaria encurta). O mapa tem uns 31 mil tiles de lado.

## O que a redução faz e o que não faz (sendo honesto)
- **Ajuda:** tira a obrigação de preencher espaço vazio, aproxima os lugares que existem (Vila, capital, Poço Negro, cavernas, as regiões que faltam: Leste, Oeste e Norte) e deixa a viagem menos cansativa.
- **Não acelera o jogo sozinha:** o mundo é gerado **aos poucos, um pedaço por vez, só perto do herói**, então o tamanho total do mapa não pesa no quadro. As travadinhas vêm do que há **na tela** (monstros, prédios, desenho), e foram tratadas à parte ([ADR 0132](adr/0132-travadinhas-iluminacao-espalhada.md)). O ganho aqui é de conteúdo e de ritmo, não de desempenho.

## Como foi feito da primeira vez (e serve de molde)
O ADR 0059 trocou os números em `mapSize.ts` na mesma proporção (as regiões ficaram **idênticas às de antes, na metade da distância**), manteve a **Vila e a capital onde estavam**, aproximou o **Poço Negro** pela mesma estrada (ajustado para cair na mesma grade de chunks), e criou uma **migração de save** (`mapMigration.ts`, `MAP_VERSION`): quem estava na cidade antiga é levado ao mesmo ponto da nova, e quem ficou além da nova parede volta ao ponto inicial.

## Proposta de nova redução
- **Mais uma metade em cada lado** (a área cai de novo a um quarto): parede em **~7.812 tiles**, região central até ~950, mistura até ~2.425, costa do Leste de ~1.775 a ~5.750, pântano em ~2.250 e **Poço Negro a ~3.878** (cerca de 16 minutos a pé da Vila). Mesmo molde de antes: as regiões idênticas na metade da distância, Vila e capital onde estão, Poço Negro mais perto pela mesma estrada, **`MAP_VERSION` 3** e migração de save.
- **Alternativa mais suave:** ×0,7 (parede em ~10.900), se a metade parecer demais.
- **Uma auditoria antes**, porque nem tudo depende só de `mapSize.ts`: os **pontos de montaria** (`mountLocations`), os **marcos e cavernas** (`landmarks`, `caves`, `entrances`), as **ruínas e torres do Sul**, a **capital** (~800 tiles ao norte da Vila) e as regras de **dificuldade por região** (`regionDifficulty`) podem ter distâncias fixas. A fatia começa listando o que fica fora da nova parede, o que muda de lugar e o que precisa de ajuste.

## Perguntas que precisam da decisão do dono (com a minha sugestão)
1. **Quanto reduzir?** Sugestão: **mais uma metade por lado** (mesmo caminho de antes); se achar demais, ×0,7.
2. **Vila, capital e Poço Negro?** Sugestão: **a Vila e a capital ficam onde estão** e o **Poço Negro chega mais perto** pela mesma estrada, como da outra vez.
3. **Quem estiver no que sair do mapa?** Sugestão: **volta ao ponto inicial (a Vila)**, e quem estiver no Poço Negro vai ao mesmo ponto da cidade nova (a migração de save que já existe).
4. **O que fazer com o que ficar além da nova parede** (cavernas, marcos, locais de montaria)? Sugestão: **a auditoria lista tudo**; o que sai do mapa é **trazido para dentro** quando for conteúdo importante (uma quest, por exemplo), e **simplesmente some** quando for só um marco solto.

## Decidido por enquanto
Nada além do pedido (reduzir mais o mapa). A ordem proposta: **auditoria**, depois a **troca dos números** com a migração de save e os testes das regiões, depois a conferência no jogo (as cidades e as cavernas nos lugares certos).
