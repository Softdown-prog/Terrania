# ADR 0128 — O inventário do Druida (lote D1c)

**Estado:** entregue em 2026-11-28, terceira fatia do Druida de [DRUIDA.md](../DRUIDA.md) (depois do [ADR 0124](0124-druida-d1a-vocacao.md), a vocação, e do [ADR 0127](0127-druida-d1b-bordao-e-magia.md), o bordão e a magia). O inventário do Druida passa a mostrar o que ele tem, no mesmo molde do Arqueiro ([ADR 0113](0113-arqueiro-a1c-inventario.md)). Ele continua bloqueado na tela de escolha: faltam o corpo, o bordão na mão e o conjunto de pele (D2).

![O inventário de um mundo de Druida: os oito espaços com os nomes dele e o Bordão de Galho no espaço da arma](../screenshots/inventario-do-druida.png)

## O que mudou
- **Os oito espaços** com os nomes do Druida (Cocar, Colar, Anel, Peitoral, **Bordão**, **Totem de mão**, Calça e Botas), sem mochila e sem flechas; o título é "Inventário do druida" e a prévia "SEU DRUIDA". Sem roupas ainda (as de pele de animais vêm no D2): os espaços aparecem "Vazio" e a defesa é 0.
- **O painel do bordão**, ao tocar no espaço da arma: o nome, os números (**8 de dano · 1 s entre magias · 4 de mana · alcance de 5 tiles**), o efeito ("dano simples") e a lista dos bordões (1 de 11) com um só botão, **desligado, "Equipado"**: ainda não há outro bordão para trocar (os outros dez vêm no D3, com a troca por nível, como nos arcos). Nada de painel de espadas, cajados nem arcos.
- **O ícone do bordão** (`crook-branch`, um galho torto com forquilha, folhas e uma gota verde), um por bordão (`crook-<id>`), no espaço da arma e na lista.
- **As mensagens de vocação** passam a falar das **quatro**: a de espada, a de cajado, a de arco e a de roupa errada dizem o que cada vocação usa, inclusive "o Druida, com bordão" e "o Druida, pele de animais". O Druida que tenta comprar ou equipar espada, cajado, arco ou flecha, ou vestir uma peça de outra vocação, recebe a resposta certa e nada muda no save.
- **O save do Druida novo** não tem aljava, arcos, cajados nem registro de roupa; só a vocação.

## Testes
`tests/druid-inventory.test.ts` (5): as seis recusas de vocação sem mexer no save; a bolsa (nada de aljava, arcos, roupa; nenhuma peça de outra vocação serve); as mensagens das quatro vocações; o ícone e o espaço da arma; e a tela (o painel, os números, a lista, o botão desligado). Ajustado `archer-inventory` (as mensagens). Navegador (desktop e Android): `druid-inventory` (um save de Druida escrito à mão mostra os oito espaços e o painel do bordão com os números e o ícone, a vida de 90 e a mana de 50 na tela; a vocação vem do save e continua depois de recarregar). **Mutações:** 11 tentadas (as quatro mensagens, o ícone, o nome e o ícone no espaço, o texto da legenda, o botão desligado, o nome do espaço e o efeito), todas pegas.

## O que vem depois
**D2:** o corpo do Druida (cabeça com as pinturas de folha, trança), o bordão na mão e a pose de conjurar, o conjunto de pele Coelho (sete peças, cada uma no seu arquivo) e a **liberação** na tela de escolha. Depois D3 (os dez bordões restantes, com a troca por nível), D4 (as magias especiais), D5 (os outros dez conjuntos) e D6 (as formas de lobo e urso).
