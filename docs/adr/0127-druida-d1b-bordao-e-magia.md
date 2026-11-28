# ADR 0127 — O primeiro bordão do Druida e a magia dele (lote D1b)

**Estado:** entregue em 2026-11-28, segunda fatia do Druida de [DRUIDA.md](../DRUIDA.md) (a primeira foi o [ADR 0124](0124-druida-d1a-vocacao.md)). O Druida passa a **conjurar de verdade no motor**, na superfície e na caverna, com o **Bordão de Galho**. Ele continua bloqueado na tela de escolha: faltam o inventário e o desenho (D1c e D2).

![A magia do cajado (violeta) e a do bordão (verde): o mesmo tiro e o mesmo estouro, cada um com a cor da sua arma](../screenshots/magia-do-bordao-e-do-cajado.png)

## O que mudou
- **O Bordão de Galho** (`weapons/crooks/branch.ts`, catálogo em `Crooks.ts`): o primeiro dos onze bordões, de nível 0. **8 de dano e 1 s entre magias** como o cajado de Aprendiz, mas **alcance de 5 tiles** (o cajado tem 6) e **4 de mana por magia** (o cajado, 5): o Druida luta mais perto e gasta menos para segurar o apoio. Elemento natureza, sem efeito extra (os efeitos naturais, veneno, lentidão e raízes, vêm nos bordões seguintes). A ficha traz a madeira, as folhas e a gota verde que dá a cor da magia. Números propostos; o dono ajusta no arquivo.
- **As armas de conjurar** (`Casters.ts`): o Mago e o Druida lançam a magia pelo **mesmo caminho** (mana por magia, alcance, preparo, efeito, tiro e estouro coloridos). Em vez de duplicar, o combate (`SpellCombat`), o herói (`Player.startCast`), a caverna e o desenho do tiro e do estouro passaram a ler a tabela comum `CASTERS` (os onze cajados mais os bordões, sem id repetido). A simulação ganhou `equippedCaster` (o cajado do Mago ou o bordão do Druida); `equippedStaff` continua sendo só o cajado, para o resto do jogo não mudar.
- **A recarga de mana ao ar livre:** a ficha da vocação ganhou `outdoorRegenPercent` (**25 no Druida**, 0 nas outras três). Na superfície a mana do Druida volta 25% mais depressa; na caverna, não (a natureza não ajuda no subsolo). Multiplica a recarga das roupas.
- **O que fica para depois:** a troca de bordão e o inventário do Druida (D1c); o corpo, a pose de conjurar, o bordão na mão e o conjunto de pele (D2); a liberação na tela de escolha; os outros dez bordões (D3).

## Testes
`tests/druid-crook.test.ts` (8): o bordão (os números e a ficha visual, mais perto e mais barato que o cajado); a tabela comum (doze armas, ids únicos, o alcance de cada uma); a magia no herói (paga 4, guarda o preparo, sem mana nada sai); o perfil de combate (o Druida atira com o bordão, o Mago com o cajado); a superfície (a 150 px acerta e paga 4, parado a 180 px não alcança enquanto o Mago, no mesmo lugar, alcança); a caverna (paridade de dano e de mana); a recarga ao ar livre (as fichas, 25% a mais, só na superfície, multiplicando as roupas, o Mago intacto); e a ligação. Ajustados `mage-combat`, `mana-meter` e `mage-gear-bonus` (ligações de texto). **Mutações:** 16 tentadas (dano, mana, alcance, ritmo, preparo e elemento do bordão; a tabela; a escolha da arma do Druida; o aviso de ar livre nos dois lados; o fator e a ficha de cada vocação; a caverna; o herói e o alcance), todas pegas.

## O que vem depois
**D1c:** o inventário do Druida (o espaço Bordão com a lista, as mensagens e as regras de vocação) e o aviso de "Sem mana" para ele; **D2:** o corpo do Druida, o bordão na mão e a pose de conjurar, o conjunto de pele Coelho e a liberação na tela de escolha.
