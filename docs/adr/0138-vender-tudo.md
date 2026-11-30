# ADR 0138 — "Vender tudo" no Bazar e no Ossuário

**Estado:** aceito (fatia 2 do pedido de compra e venda em quantidade, ADR 0137). **Pedido do dono (2026-11-29):** "Vender tudo", com a conta mostrada antes.

## Decisão
1. **Conta pura** em `src/engine/character/trade/sellAll.ts` (`planSellAll`): dado o que o herói tem e a banca, devolve cada material com quantidade e preço, o total de itens, de tipos e de moedas, do mais caro ao mais barato (empate: ordem alfabética, para a lista não pular de lugar). Só entra o que **esta** banca compra (o Bazar não compra o saque comum e o Ossuário não compra o raro); quantidade inválida (0, fração, negativa, NaN) fica de fora.
2. **Bolsa:** `Inventory.sellAllMaterials(banca)` vende tudo o que a banca compra de uma vez e paga o total. **Atômico:** se a carteira não comporta o total, nada é vendido (`wallet-full`); sem nada para vender, nada muda (`no-material`). O que a banca não compra fica.
3. **Ação da loja** `sellAllMaterials`: as mesmas regras de `sellMaterial` (diálogo aberto, fora de interior, ao lado do comprador, vivo). Texto: "Vendeu tudo: 23 itens (5 tipos) por 4 Cripta Coin e 20 Terrania Gold."
4. **Tela, com confirmação:** o botão "Vender tudo: N itens por X" mostra o total à vista; o primeiro clique **só pergunta** ("Vender tudo o que esta banca compra: … Isso inclui o que você guarda para preparar elixires.") com "Sim, vender tudo por X" e "Não, voltar". A confirmação existe porque **estes mesmos materiais são os ingredientes dos elixires do Ixtal**: vender sem querer sairia caro. Abrir outra conversa descarta a confirmação pendente. Os botões "Vender 1" e "Vender todos" de cada material continuam como estavam.

## Fora desta fatia
Seletor − / número / + para vender uma quantidade específica de um material (hoje há "Vender 1" e "Vender todos" por material), e o seletor na Casa de Venenos e nas flechas.

## Verificação
`tests/sell-all.test.ts` (plano, bolsa, ações, mensagem, ligação da tela), `tests/browser/sell-all.spec.ts` (Bazar e Ossuário, desktop e Android, com o cancelamento). Teste de mutação: 28 trocos, 27 pegos; o sobrevivente é equivalente (`price === null` nunca acontece porque a banca só compra o que tem preço).
