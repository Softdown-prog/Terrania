# Angular: site e HUD

> **Atualização 2026-11-08:** o modo online/sala Node foi retirado ([ADR 0012](../../docs/adr/0012-retirada-do-multiplayer.md)). Trechos abaixo sobre sala, snapshot, `online` ou servidor autoritativo descrevem o que existiu e foi removido.

**Papel:** Navegação, páginas e camada de interação com o usuário.

**Ponto de entrada:** consulte [registro central](../../architecture/modules.json) e o índice gerado em [docs/INDEX.md](../../docs/INDEX.md). Os caminhos de código completos são listados automaticamente; não repetir listas manuais aqui.

**Ao alterar:** Atualizar componentes/template, contrato de interface e testes de UI em conjunto.

**Verificação:** typecheck Angular, build e Playwright mobile/desktop.

**Limites:** O Angular não é autoridade de dano, posição, loot ou XP.

**Catálogo PostgreSQL:** `/mercado/` consulta os itens reais do backend público.
Não contém credenciais, não grava posse nem altera saves. Falha/ausência de API
aparece como indisponível. Contas e trocas continuam dependentes do fluxo
autenticado do ADR 0010; exibir o catálogo não significa liberar negociações.

O HUD recebe o progresso calculado da missão da Aela e as falas prontas para exibição. O contrato `GameUi` também recebe vida, coordenadas em tiles, contagens da bolsa e a ação próxima disponível. O Angular formata esses dados e envia comandos ao orquestrador.


**Inventário do Cavaleiro para celular:** game-page.html e hud.service.ts apresentam mochila em grade, filtros, seleção com detalhes e comparação de defesa/dano. BackpackItemView é derivado dos dados reais da bolsa e dos equipamentos, sem segundo inventário ou novo cálculo de dano no Angular. O conjunto inicial pertence ao personagem; ao equipar, a peça sai da mochila e passa ao slot do herói. A quantidade de células visuais não representa limite de capacidade — apenas os limites de pilha do motor são regras atuais. No Android, Mochila e Equipamento são seções tocáveis; no desktop ambos aparecem. As operações online continuam validadas na sala Node. Os testes de navegador ficam em tests/browser/app.spec.ts.

**Ícones de item:** `item-icon.component.ts` desenha os 16 ícones (gel, poção, três comidas, duas espadas e os nove espaços do conjunto) em SVG inline, sem gradientes nem ids internos. É apenas apresentação: `BackpackItemView.icon` substitui os antigos glifos Unicode, e o motor (`EQUIPMENT_SLOTS.icon`) permanece intocado. Espaços vazios e itens zerados aparecem em silhueta; a arma exibe a espada realmente equipada. Um novo item precisa de um `ItemIconId` correspondente.

**Mapa dentro do inventário:** a terceira aba, Mapa do mundo, substitui o antigo overlay. O Angular alterna Mundo inteiro, Meu setor e Arredores, e permite escolher um dos nove setores reais por coordenada. O renderizador Canvas é executado apenas quando esta aba está visível; navegar pela aventura, abrir mochila ou equipamento não gera trabalho do atlas. Testes desktop/Android verificam que o mapa não intercepta toques no Canvas Phaser. O HUD também explica quando a sala confirma um respawn ou inicia uma nova sessão após reconexão.

**Consistência visual:** o atlas agora usa as mesmas regras de composição do inventário — moldura em relevo, destaque metálico, legendas desenhadas e tipografia compatível — sem um overlay na tela do Phaser. A aba Mapa é descartada quando o diálogo fecha, incluindo o Canvas; reabrir começa na Bolsa. O render estático é armazenado por viewport enquanto o Canvas existe, e os marcadores continuam atualizáveis a partir dos dados do HUD.

### Painel de Cavalaria
O NPC Eron apresenta o cercado e o primeiro resgate; `HudService` só envia ações ao `GameUi`. As regras de gastos, requisitos e recompensas pertencem a `MountStable`; o HUD não altera inventário sozinho. Usar toque de 44px no Android.

Em paisagem com até 500px de altura, o painel de montaria ativa fica no rodapé,
no intervalo entre joystick e ataque. A posição antiga em `top:120px` encobria
o herói montado. A regressão em `tests/browser/helpers/mountSpriteSuite.ts`
verifica a área central e os controles nos dois perfis,
com cavalo e bode; a primeira execução falhou antes do ajuste de `mounts.css`.

### CSS da tela do jogo

A tela Angular usa `styleUrls` para carregar os arquivos de `src/app/styles/`
**na ordem original de cascata**. Os arquivos são: `game-core.css` (HUD), `quest-panel.css` (painel da missão),
`dialogs-and-controls.css` (diálogos e interação), `responsive.css` (Android),
`inventory.css` (mochila e equipamentos), `trade-quantity.css` (seletor de quantidade da Lina), `game-overlays.css` (menu e status),
`battle-list.css` (combate), `world-atlas.css` (mapa) e `mounts.css` (montarias).

A migração conserva integralmente os seletores, cores, regras e media queries;
não duplica folhas nem altera o motor. Novos monstros são desenhados no Canvas e
**não precisam de CSS individual**. O CSS do componente continua incluído no
bundle Angular; esta separação visa manutenção e menos regressões, não ganho
automático de desempenho. Para crescer, alterar o arquivo da interface envolvida
e manter o limite validado de 350 linhas por folha.

**Raros do Sul:** dez novos ícones SVG procedurais em `item-icon.component.ts`, modelados a partir da cartela fornecida pelo autor. `HudService` apenas escolhe um ícone distinto para cada loot raro realmente possuído e conservado pelo motor; o catálogo público mostra os mesmos desenhos e o selo "Raro", sem sugerir negociação.

**Itens de monstro (ADR 0239):** `loot-icons.ts` (lógica pura) escolhe a forma e a paleta de um item pelo nome; `loot-icon.component.ts` desenha as 44 formas em SVG, pintadas por variáveis CSS. `HudService` marca o material de criatura com `loot` e a bolsa usa `app-loot-icon`; sem isso, todos apareciam como o octógono genérico.
