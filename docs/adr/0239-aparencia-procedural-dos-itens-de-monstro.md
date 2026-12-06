# ADR 0239 — Aparência procedural dos itens que os monstros deixam

**Estado:** implementado; mostrado ao dono antes de mesclar.

## Contexto
Na bolsa, todo item de monstro (presa, couro, carne, esporos, guano...) aparecia com o mesmo octógono de "material genérico". O dono pediu uma aparência própria para esses itens. São quase 180 nomes (`item:` nas fichas dos monstros e das montarias), e a cada região nova chegam mais; um SVG feito à mão por item não escala.

## Decisão
- Cada item é uma **forma** (presa, couro, carne, pena, osso, escama, casca, cogumelo, esporos, gel, frasco, cristal, tora, raiz, folha, asa, cauda, olho, coração, orbe, pano, pedra, moedas, teia, corda, lâmina, clava, lança, machado, tridente, elmo, escudo, colar, bracelete, bolsa, pão, queijo, fruta, monte de guano... 44 formas) pintada com uma **paleta de três tons** (principal, sombra, brilho).
- A forma sai do **início do nome** ("Presa de Javali" é presa, "Pele de Lobo" é couro) e a paleta da **criatura ou material citado** ("Javali" marrom, "Gelo" azul-claro, "Cipó" verde, "Brasa" laranja). A tabela `EXACT` corrige só os nomes em que a regra erra. Nome novo que siga o padrão ganha ícone sozinho; sem regra que bata, vira uma pedra bruta.
- `src/app/loot-icons.ts` é a lógica pura (sem Angular, testável); `src/app/loot-icon.component.ts` desenha as formas em SVG 32 × 32, com contorno escuro comum, sem gradientes nem ids, e as cores chegam por variáveis CSS (`--la`, `--lb`, `--lc`), como nas roupas do Mago (ADR 0080).
- `HudService` marca o item de monstro com `loot` (o nome); a bolsa desenha `app-loot-icon` quando há `loot` e `app-item-icon` nos demais casos. Os loots raros do Sul seguem com os desenhos próprios (ADR do catálogo raro).

## Consequências
- Nenhuma regra de jogo mudou: nome, quantidade, venda e descrição são os mesmos.
- `tests/loot-icons.test.ts` garante que nenhum item de monstro caia na pedra por falta de regra e que as presas de bichos diferentes tenham cores diferentes.
- Limite: itens parecidos (por exemplo "Carne Magra" e "Carne Nobre") têm o mesmo desenho e a mesma cor; a diferença continua no nome e na descrição.
