# ADR 0137 — Comprar e trocar em quantidade (Lina)

**Estado:** aceito (fatia 1: Lina, alimentos e gel → poção). **Pedido do dono (2026-11-29):** comprar 2 ou 3 maçãs por vez era pouco, a troca de gel parecia travar depois de 2 ou 3 vezes ("fechar e abrir a janela"), e o jogo deveria sugerir por quanto dá para trocar.

## O que foi visto
- O código nunca teve limite de 2 ou 3: cada clique comprava **uma** unidade. O que o dono sentiu foi a conta de um em um.
- **O "fecha e abre" não foi reproduzido:** no jogo de verdade (Chromium, desktop e Pixel 5), com o herói parado, 8 trocas seguidas e 6 compras seguidas funcionaram sem fechar a janela. Uma pista forte: a mensagem era **idêntica** a cada clique ("Lina colocou uma poção…"), então o jogador não via se tinha funcionado. Agora cada clique conta quanto veio e quanto o herói tem, com um texto diferente a cada vez. Um teste de navegador faz 8 trocas seguidas na mesma janela. Se o dono ainda vir o defeito, falta saber em qual NPC e em qual aparelho.

## Decisão
1. **Contas puras e únicas** em `src/engine/character/trade/bulkTrade.ts` (`planFoodPurchase`, `planPotionTrade`, `clampQuantity`): o máximo é o menor entre o que as moedas (ou o gel) pagam e o espaço da pilha de 99; dizem **o que limitou** (moeda, gel ou pilha). A bolsa e a tela usam a mesma conta (a tela sugere o "máx", a bolsa faz valer).
2. **Bolsa:** `Inventory.buyFoods(id, quantidade)` e `tradeGelForPotions(quantidade)` compram/trocam o pedido limitado e devolvem quantos saíram; `buyFood(id)` e `tradeGelForPotion()` continuam iguais (são o caso de 1). Pedido menor que 1 vale como 1.
3. **Ações da loja** (`buyFood`, `tradeGelForPotion`) recebem a quantidade (1 por padrão) e o texto (`src/game/messages/bulkTradeMessages.ts`) diz quantas vieram, o que o herói passou a ter e, se veio menos que o pedido, **por quê** ("faltaram moedas", "faltou gel", "a pilha ficou cheia").
4. **Janela da Lina:** a sugestão "Você tem 38 de gel: dá para trocar por 12 poções (36 de gel)", o seletor **− / número / + / máx** (só aparece quando dá para escolher mais de uma), o botão **"Trocar tudo"** e, em cada alimento, "Comprar N × Maçã · total". O número do seletor começa em **1** (não no máximo: um clique distraído não compra 99 maçãs) e o "máx" vai ao limite. O estado do seletor é puro (`src/app/tradeQuantity.ts`); o HUD só delega. Botões de 44 px para o toque, em `styles/trade-quantity.css`.

## Fora desta fatia (anotado em `docs/COMPRAS_EM_QUANTIDADE.md`)
Vender em quantidade e o **"Vender tudo"** (Bazar e Ossuário), o seletor nas outras lojas (Casa de Venenos, flechas) e o "vender sem querer um material de missão" (mostrar o total antes de confirmar).

## Verificação
`tests/bulk-trade.test.ts`, `tests/trade-quantity.test.ts`, `tests/shop-actions.test.ts` (quantidade chegando ao motor), `tests/browser/bulk-trade.spec.ts` (3 cenários, desktop e Android). Teste de mutação: 41 trocos, 8 lacunas fechadas com testes novos; 2 sobreviventes equivalentes (a guarda `plan.count < 1`, já coberta porque pagar 0 moedas falha; e o `Math.max(1, quantidade)` do texto, que só aparece quando saiu menos que o pedido).
