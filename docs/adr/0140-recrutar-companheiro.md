# ADR 0140 — Recrutar o companheiro nas guildas da capital (C1c)

**Estado:** aceito (fatia C1c de `docs/COMPANHEIROS.md`). Números e nomes são propostas que o dono ajusta: o preço está em `src/engine/companion/recruit.ts`.

## Decisão
1. **Cada guilda entrega o companheiro da sua vocação**, seja qual for a vocação do herói: a Ordem dos Cavaleiros (Cavaleiro), a Academia Arcana (Mago) e a Irmandade dos Arqueiros (Arqueiro). O mapa guilda → vocação mora em `src/npcs/center/capital/companionGuilds.ts` (a camada de NPCs não importa o motor, então a vocação é um tipo local de três valores). O **Druida ainda não tem guilda nem NPC**: o companheiro Druida espera o Círculo dos Druidas ([LOJAS_POR_VOCACAO.md](../LOJAS_POR_VOCACAO.md)).
2. **O Comandante Aldren** é o NPC novo da Ordem dos Cavaleiros (`knightMaster.ts`), na rua ao lado do Salão, na mesma posição relativa da mestra da Academia. Ele só recruta (não vende nada); a fala dele conta como funciona (um por vez, soldo único, dispensar sem custo).
3. **Preço único:** 200 Terrania Gold (2 Cripta Coin), cobrado **só se o companheiro chega**. **Dispensar é de graça**, mas só na conversa com uma guilda: a linha do companheiro na tela **só informa**, para um toque distraído não custar dinheiro (recrutar de novo paga de novo).
4. **Regras** (`src/game/actions/companionActions.ts`, uma função por ação): só com o diálogo aberto, fora de interior, vivo e ao lado de um mestre de guilda; um companheiro por vez (já ter um recusa sem cobrar); sem moedas nada é cobrado e o texto diz quanto falta.
5. **Tela:** a conversa com a guilda mostra "Recrutar um companheiro Arqueiro · 2 Cripta Coin" (desligado, com "Faltam X", se as moedas não bastam) ou "Seu companheiro: …" e "Dispensar o companheiro (sem custo)"; para quem não vende nada (o Comandante) o aviso do resultado aparece do mesmo jeito. A linha "Companheiro: Arqueiro" fica no canto da tela, abaixo da comida.

## Fora desta fatia
Companheiro nas cavernas (C1d); levar dano e voltar no Templo (C2); a guilda do Druida; mais de um companheiro (C3).

## Verificação
`tests/companion-recruit.test.ts` (mapa das guildas, oferta, recrutar e dispensar com todas as recusas e o pagamento, save, textos, ligação da tela), `tests/browser/companion-recruit.spec.ts` (as três guildas, sem moedas, linha na tela, dispensar, recarregar; desktop e Android). Teste de mutação: 38 trocos, todos pegos depois de 3 lacunas fechadas; 2 equivalentes (as duas metades de "herói caído", que na simulação são a mesma coisa).
