# Terrania — guia para humanos e agentes de código

Leia primeiro [docs/INDEX.md](docs/INDEX.md), [architecture/modules.json](architecture/modules.json), [docs/ROADMAP.md](docs/ROADMAP.md) e [docs/ARQUITETURA.md](docs/ARQUITETURA.md). Depois abra somente o índice/documentação da seção envolvida. Nunca suponha que `main`, o backend em produção e a branch experimental sejam equivalentes.

## Antes de alterar um arquivo

1. Identificar **módulo dono**, estado (`active`, `experimental`, `lab`), entrada, consumidores, testes e protocolo impactado no registro.
2. Ler os arquivos estritamente necessários e sua documentação de módulo; registrar a razão da alteração. Não mover pastas inteiras por estética.
3. Implementar **uma microtarefa** com testes de regressão e checagem de dependências; comparar comportamento em desktop e Android quando tocar gameplay/UI.
4. Se mudar estrutura/caminho: atualizar `architecture/modules.json` e executar `npm run architecture:index`. Se mudar contrato, comportamento, risco ou modo de operação: atualizar documentação da seção e, para decisões duradouras, registrar ADR em `docs/adr/`.
5. Checar `npm run architecture:check`, `npm run typecheck`, `npm test`, `npm run build` e testes relevantes adicionais. **Compilar não comprova jogar bem.**
6. Trabalhar na branch designada; **não fazer merge, deploy ou alterações em VPS sem aprovação explícita**. Nunca apagar código legado funcional só para diminuir quantidade de arquivos.

## Contrato de entrega (vale para qualquer IA ou pessoa)

O objetivo é que Claude, ChatGPT/Codex e pessoas entreguem no mesmo padrão, sem um refazer o trabalho do outro. Regras com portão automático ficam em testes; o restante é revisão.

- **Arte procedural:** siga [docs/CONTRATO_ARTE_PROCEDURAL.md](docs/CONTRATO_ARTE_PROCEDURAL.md) (nove camadas, rampa de 3 tons, peça de referência em `src/render/reference/barrelReference.ts`). Toda peça nova é registrada em `tests/helpers/artAssets.ts` e passa em `tests/art-contract.test.ts`. **Não baixe pisos nem altere as regras do contrato para passar**; melhore a peça. Entregue a captura de `npm run art:preview`. O teste verde não prova que ficou bom. O checklist qualitativo está em "Padrão obrigatório da arte procedural", abaixo; os dois valem juntos. **Exceção fechada (decisão do dono, 2026-12-05): os monstros** passam a ser sprites 3D pré-renderizados no Blender, uma folha PNG (V1 legado 8×3; evolução obrigatória V2 8×4 com oeste renderizado independentemente, [ADR 0235](docs/adr/0235-sprites-quatro-direcoes-reais.md)) em `public/creatures/<espécie>.png` mais uma linha em `CREATURE_SPRITES` (`src/render/creatures/shared/creatureSprites.ts`); o desenho por código fica de reserva e continua dentro dos pisos. Herói e construções seguem procedurais. O cenário mantém desenho procedural **com a exceção explícita da árvore verde 3D**, aprovada pelo dono em 2026-12-06 (ADR 0243): PNG pré-renderizado carregado pelo leitor já autorizado, com a árvore Canvas preservada como fallback. **Nova decisão explícita do dono (2026-12-06): converter também as dez montarias**, em piloto próprio do CH Blender, começando pelo Cavalo de Batalha ([docs/MONTARIAS_3D.md](docs/MONTARIAS_3D.md), [ADR 0245](docs/adr/0245-montarias-3d-piloto-e-contrato.md)). Preservar oito direções e doze fases, receita individual, escala, soquetes e cavaleiro procedural; exigir prévia aprovada e captura real antes da promoção. O painter ativo permanece procedural enquanto o piloto não for aprovado. Nenhum piso ou whitelist de imagem é ampliado por isso. Siga o passo a passo de [docs/CRIATURAS_3D.md](docs/CRIATURAS_3D.md) (prévia aprovada pelo dono e captura no jogo ao lado do herói antes de seguir; caminhada e respawn em `tests/creatures/walk-audit.test.ts`). **Toda criatura 3D guarda a receita de como foi feita** (`scripts/sprites3d/recipes/<espécie>.recipe.json`, mais o estúdio único em `scripts/sprites3d/studio/`), carimbada com `stamp_recipe.py` e travada em `tests/creatures/creature-recipes.test.ts` (ADR 0226): copie a receita de uma criatura parecida em vez de partir do zero, e mantenha o sprite no mesmo tamanho do desenho antigo. Não amplie a lista `PRERENDERED_SPRITE_FILES` do teste de contrato.
- **Um assunto por arquivo (regra do dono):** motor, render, dados, falas, ações e testes ficam separados; cada receita, criatura, torre, moeda, NPC ou fala de evento tem o seu próprio arquivo dentro da pasta da região/assunto, e o `index.ts` só reexporta ou agrega. **Um item, um arquivo**: cada peça de roupa (e a paleta dela), cada cajado, espada e alimento tem o seu arquivo, com o id do item no nome ([ADR 0082](docs/adr/0082-um-item-um-arquivo.md), travado em `tests/one-item-per-file.test.ts`). Não juntar duas coisas no mesmo arquivo (por exemplo, tipos, normalização e resumo de uma missão são três arquivos). **Pasta por região (regra do dono):** o que aparece numa só região fica na pasta dessa região (`south/`, `north/`, `west/`, `east/`...), em qualquer camada (`src/render/south/`, `src/engine/quests/south/`, `src/game/messages/south/`); só o que é comum a todas fica na pasta geral. Exemplos: `src/engine/character/south/alchemy/`, `src/engine/quests/south/well/` e `src/render/south/terrain/dunes/`.
- **Uma microtarefa por entrega,** com teste de regressão que **falhe sem a mudança**. Mostre a saída dos testes; não declare pronto sem ela.
- **TypeScript:** `strict`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` estão ligados; não os enfraqueça. Regras de jogo ficam em `src/engine|actors|world|monsters|npcs|dungeons`, sem Angular, Phaser, DOM nem rede (conferido por `architecture:check`).
- **Go:** arquivos novos ou alterados devem passar em `gofmt`. Hoje 34 dos 44 arquivos de `cmd`, `engine` e `presence` não passam; reformatar em lote é uma tarefa separada, para não conflitar com trabalho em andamento.
- **Capacidade das pastas:** até **200 arquivos diretos por diretório** nas árvores de código (fonte: `tests/folder-capacity.test.ts`). Podem existir novas subpastas de assuntos sem whitelist de nomes; a contagem NÃO soma arquivos de todos os descendentes. Evitar testes que aceitam apenas seis arquivos imutáveis numa pasta; exigir contratos, imports, catálogos e responsabilidade de domínio. Organizar novos módulos em pastas coesas sem diluir testes. 
- **Fidelidade da arte 3D pré-renderizada (ADR 0261):** `scripts/sprites3d/atlas_policy.json` define 1 MiB por folha de criatura/NPC, PNG RGBA completo (8 bits por canal) por padrão, compressão sem perda e quantização para 160/256 cores apenas por decisão explícita com comparação visual. O teto total de 12 MiB para criaturas+NPCs permanece independente. Nunca reduzir a paleta silenciosamente, regenerar material publicado sem aprovação, nem modificar o contrato do CH Blender/VPS nesta tarefa. Medir memória decodificada, demanda por região e desktop/Android antes de promover imagens novas.
- **Orçamentos de custo** (ADR 0046): `tests/chunk-cost-budget.test.ts` (operações e degradês por chunk, exato), `tests/browser/chunk-time.spec.ts` (tempo por chunk no navegador) e `npm run bundle:check` (tamanho do download, depois do build, no CI). Camada nova de terreno ou de cenário que estourar um limite: ou ganha uma versão mais barata, ou o limite sobe com o motivo no ADR; nunca subir o limite em silêncio. **Qualidade primeiro (ADR 0054):** o alvo é celular de 2018 com 4 GB de RAM e PC com placa de vídeo; não se corta nem se simplifica arte para aparelho abaixo disso. Estourou um limite: otimize sem perder visual, ou suba o limite com o motivo no ADR.
- **Tamanho (orientativo, não bloqueante; decisão do dono em 2026-12-06):** até **600 linhas** em `.ts` é preferível; **601–700** gera aviso, com ressalva para avaliar responsabilidade e manutenção; **acima de 700** recomenda revisão arquitetural, sem reprovar o CI por linhas. A contagem, sozinha, **nunca reprova o CI**: não introduza limites locais arbitrários em testes, não comprima nem elimine acabamento visual por poucas linhas e não divida uma responsabilidade coesa só para atingir um número. Se o módulo for naturalmente grande, documente a razão; extraia apenas quando houver ganho real de coesão, acoplamento, legibilidade ou testabilidade. Novos limites rígidos de tamanho de código exigem aprovação explícita do dono. Limites funcionais de memória, tempo, assets e arquivos por pasta continuam valendo, bem como tipagem, arquitetura, regressão e contrato de arte. Regras de jogo ficam no motor, não em `src/game/Game.ts` ([ADR 0013](docs/adr/0013-decomposicao-do-game.md); relatório em `tests/file-size-budget.test.ts`).
- **Determinismo:** sem `Math.random`, `Date.now`, `performance.now`, `new Date()` nem `crypto.getRandomValues` em `src/engine`, `src/actors`, `src/world`, `src/monsters`, `src/npcs`, `src/dungeons` e `src/render`; variação por semente (`hashString`, `hash2`) e tempo pelo `dt` da simulação. Portão: `tests/quality-gates.test.ts`.
- **Sem atalhos para ficar verde:** nada de `@ts-ignore`, `@ts-nocheck`, `@ts-expect-error` ou `any` em `src/` e `server/src/`, nem `test.only`/`test.skip`/`todo` nos testes. Pulo condicional por ambiente só entra na lista `CONDITIONAL_SKIPS` de `tests/quality-gates.test.ts`, com motivo.
- **Invariantes do motor:** quem mexe em combate, derrota, experiência ou save confere a lista "Invariantes do motor", abaixo; cada uma tem regressão em `tests/engine-invariants.test.ts`. Bug corrigido vira invariante com teste, na mesma entrega.
- **Texto e docs em português;** identificadores e nomes de arquivo como o módulo já usa.

## Invariantes do motor

Regras que já quebraram uma vez. Valem para a superfície (`OfflineSimulation`) e para a caverna (`CaveRoom`).

- **Herói derrotado só volta por `respawn()`.** Nenhum efeito colateral (subir de nível, comida, poção) tira a vida de zero.
- **Toda derrota é salva no mesmo passo:** `update` devolve `true` quando o herói cai, seja por contato, veneno, queimadura ou espinhos.
- **Superfície e caverna aplicam a mesma fórmula** de dano, defesa e alvos. Alcance, cone e número de alvos vêm de `swordArc`; quem é atingido vem de `swordStrikeTargets` e o dano, o efeito da lâmina e os abates vêm de `resolveSwordStrike` (`src/engine/combat/SwordCombat.ts`). Não copiar esses números nem esse laço para outro arquivo (`tests/sword-strike.test.ts` exige o mesmo abate nos dois cenários).
- **Golpe com alvo escolhido** exige o alvo ao alcance e à vista; só então a lâmina astral completa o arco com até dois vizinhos. Golpe sem alvo (`null`) não fere ninguém.
- **O alvo escolhido chega ao golpe em todos os quadros, na caverna e na superfície:** a magia do Mago sai depois do preparo, em outro quadro que o do pedido; entregar o alvo só no quadro do pedido faz a magia gastar a mana e não ferir ninguém (regressão em `tests/engine-invariants.test.ts` e `tests/cave-mage-strike.test.ts`, que rodam o `tickCave` de verdade).
- **Recarga só é gasta por golpe que sai:** herói atordoado não consome o intervalo da arma.
- **Nada do save vira estado sem normalizar:** números finitos, inteiros e limitados (`normalizeKills`, `normalizeExperience`, `normalizeInventory`...), tanto em `loadLocalSave` quanto no construtor da simulação.

## Fronteiras arquiteturais

- `src/engine/`, `src/actors/`, `src/monsters/`, `src/npcs/`, `src/dungeons/` e `src/world/`: regras independentes de Angular, Phaser, DOM e rede. O validador impede imports de UI/renderer nessas pastas.
- `src/app/`: apresenta dados e recebe ações; não contém lógica autoritativa.
- `src/game/`: orquestrador, não um segundo motor ou autoridade de jogo.
- `server/`: backend Node atual; `server-go/` e Rust têm componentes experimentais; não promover por suposição.
- **Fronteiras entre regiões e subpastas** (ADR 0045, travadas em `tests/region-boundaries.test.ts`): um arquivo de uma região (`south/`, `north/`, `west/`, `east/`, em qualquer camada) nunca importa outra região; dentro de uma região, uma subpasta (`towers/`, `city/`, `ruins/`...) nunca importa uma subpasta irmã, **só o `kit/` compartilhado**. Precisou de algo da irmã? Mova para o `kit/` (ou para a pasta comum), não importe de lado.
- **Cenário de uma região** (ADR 0048): o tipo que só existe numa região é pintado por um `sceneryPainter.ts` na pasta da peça, reunido em `<região>/sceneryPainters.ts` e cadastrado com **uma linha** em `src/render/props/registry.ts`; não acrescente ramos regionais a `render/scenery.ts`, que só desenha os tipos comuns.
- `docs/indexes/`: **gerados**. Não editar à mão; alterar código/registro e regenerar.

## Padrão obrigatório da arte procedural

Checklist qualitativo. A parte mensurável tem portão automático em `tests/art-contract.test.ts` (contrato completo em [docs/CONTRATO_ARTE_PROCEDURAL.md](docs/CONTRATO_ARTE_PROCEDURAL.md)); a peça de referência é `src/render/reference/barrelReference.ts`.

Antes de criar uma nova peça visual, inspecionar um exemplo existente da mesma categoria:
`src/app/item-icon.component.ts` para ícones (silhueta legível, camadas e contorno),
`src/render/scenery.ts` para construções/árvores e `src/render/actors.ts` para personagens.
Não substituir uma peça elaborada por geometria placeholder só para terminar a tarefa.
O número de linhas não é critério de aprovação, mas a **paridade de acabamento**
(material, volume, sombras, iluminação, detalhes secundários, orientação e escala móvel) é.
Para estruturas grandes, separar o *painter* em `src/render/`; a posição,
colisão, seed e gameplay continuam em `src/world/`.

- Derivar variantes de seed/ID estáveis; não consumir `Math.random()` ou gerar
  gradientes e partículas complexas em cada frame.
- Cachear sprites estáticos com chave que inclua a variante e teto de entradas.
- Reutilizar `draw.ts` e o renderizador canônico, sem duplicar Canvas ou motor.
- Exigir teste determinístico e visual/desktop/Android antes do merge; revisar
  o resultado renderizado, além do TypeScript compilado.
- Ao trabalhar em paralelo com outro agente, comparar o estado atual de `main`
  antes de editar, preservar alterações concorrentes e não mesclar com CI vermelho.

## Diagnóstico e recuperação

Consultar [docs/MANUTENCAO.md](docs/MANUTENCAO.md). Índice, testes e MCP ajudam a localizar problemas; não são backup, rollback, telemetria, alta disponibilidade nem prova de capacidade. Tags Git preservam versões de código; dados de jogadores exigirão uma estratégia própria de persistência/backup.

## MCP local para navegação

Quando houver um cliente MCP stdio disponível, inicie `node scripts/mcp/server.mjs` no checkout da branch. Use primeiro `list_modules`, `locate_file` e `find_tests` para reduzir a área de investigação. Consulte [MCP_NAVEGACAO.md](docs/MCP_NAVEGACAO.md). Os resultados não autorizam edição, shell, deploy ou promoção dos laboratórios Go/Rust.
