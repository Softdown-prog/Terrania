# Ferramentas e automação

**Papel:** Scripts de build, índices, verificação e CI.

**Ponto de entrada:** consulte [registro central](../architecture/modules.json) e o índice gerado em [docs/INDEX.md](../docs/INDEX.md). Os caminhos de código completos são listados automaticamente; não repetir listas manuais aqui.

**Ao alterar:** Executar architecture:index quando arquivos/caminhos mudarem e manter validações em CI.

**Verificação:** npm run architecture:check, typecheck, unit e browser.

**Limites:** Scripts de documentação não devem ler segredos nem chamar serviços/SSH da VPS.

## MCP de navegação (local e somente leitura)

`scripts/mcp/navigator.mjs` consulta os índices e docs. `scripts/mcp/server.mjs` oferece cinco ferramentas pelo protocolo MCP via stdio, sem abrir portas nem alterar o repositório. Execute `npm run architecture:check` antes de iniciar `npm run mcp:navigator`. Veja [guia completo](../docs/MCP_NAVEGACAO.md).

## Autoria 3D do Oeste

`sprites3d/west/` guarda um modelo por criatura e `provenance/<espécie>.json` com
fontes aprovadas e validação da exportação CH. Receitas carimbadas permanecem em
`sprites3d/recipes/`, e o estúdio único é o de `sprites3d/studio/`.
Reprodução e motivo da etapa paleta/compressão: [ADR 0244](../docs/adr/0244-oeste-sprites-3d-ch-blender.md).

`node scripts/sprites3d/west/capture_game.mjs [saída]`, com `npm run dev` ativo,
registra as quatro espécies ao lado do herói em desktop e emulação Pixel 5.
Usa nascimentos naturais, fecha os painéis pela UI e confere colunas 6/7 reais.
Gera PNGs sem edição e `captures.json` com hashes, seed/ID e posição do save.

## Piloto de montarias 3D

`sprites3d/mounts/layout.json` descreve o plano candidato de 104 poses (repouso
+ doze fases, oito giros reais). `measure_reference.mjs` mede os painters e
fotografa o cavaleiro real, sem substituir o jogo. Referências medidas são
guardadas por montaria em `mounts/references/`; fontes/receitas de autoria
candidatas ficam no CH até o aceite. Depois da admissão, modelos, receitas,
soquetes e proveniência da montaria ficam nessa árvore própria, separados
das receitas de monstros. [Guia](../docs/MONTARIAS_3D.md).

`node scripts/sprites3d/mounts/preview.mjs <proxy-CH> [saída]` compõe as oito
vistas e quatro fases laterais com o herói procedural real. Confere hashes e
bob, grava pranchas e recibo; não integra imagens ao render ativo.

`python scripts/sprites3d/mounts/stamp_recipe.py <id> 5.3.0` carimba atlas
RGBA 13×8 em `public/mounts/`, com bytes, dimensões, memória decodificada e
SHA-256. `tests/mounts/sprite-recipes.test.ts` trava catálogo/receita/PNG,
fontes aceitas, orçamento individual e as 104 poses reais.

`node scripts/sprites3d/mounts/review_riders.mjs <proxy-CH> [saída]` compõe
quatro classes nas oito vistas e em cinco amostras laterais. Usa `renderHero`,
equipamentos reais e o assento medido; confere hashes e bob e grava recibo.
São pranchas estáticas de revisão, não gameplay. As folhas novas de herói
cobrem estados a pé; a pose montada continua procedural. O executor não
registra a montaria no jogo nem aprova o final automaticamente.

### Piloto: cobertura de navegador por mudança

PRs exclusivamente de documentação Markdown não iniciam Chromium no CI de
front-end. PRs que alteram apenas a renderização do Sul
(`src/render/south/`) ou apenas os pintores de criaturas do Oeste
(`src/render/creatures/west/`) para `main` rodam no pre-main os cenários
da região, sessão/save, controles e combate em desktop e Android, sem a segunda execução de navegador
no CI de front-end. Tipagem, testes unitários, builds e checks de infraestrutura
continuam com as mesmas regras.

Diff misto, amplo, indisponível ou em área sem mapeamento mantém a suíte completa.
Para rodar toda a bateria sem publicar, use **Terrania full pre-main validation
(single run, no deploy)** por `workflow_dispatch` na revisão desejada. O nome do
check agregador permanece o mesmo; consulte o resumo dos jobs para identificar
o escopo efetivo.
