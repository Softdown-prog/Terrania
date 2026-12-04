# Passagem de bastão (4 de dezembro de 2026)

Resumo escrito para o dono, para o Codex e para quem pegar o jogo depois, em linguagem simples. O dono volta em janeiro; este texto diz **onde as coisas estão, o que está pronto e o que fazer em seguida**.

## 1. Onde está o trabalho do Claude

- **Branch:** `ccr-1b343d13-kx2jtb`, **pull request #147** (aberto, esperando o dono mandar juntar à `main`).
- Nada do que está lá foi para a `main` ainda. O Codex trabalha direto na `main`; por isso o Claude **nunca** escreve na `main` e só junta o #147 quando o dono pedir.
- Depois de juntar, vale rodar `npm run architecture:index` de novo: `docs/INDEX.md` e `docs/indexes/*.md` são gerados e podem dar conflito pequeno com os commits do Codex (basta gerar de novo, sem mexer à mão).
- Última conferência da `main` (4/12): o Codex mexeu só no bot de QA (`scripts/qa-bot.mjs`, `src/qa/*`, `docs/QA_BOT.md`) e nos testes dele. Nada disso encosta nas montarias.

## 2. O que ficou pronto neste pedaço (montarias)

As **dez montarias** agora têm quatro vistas: de lado, de frente, de costas e **diagonais (três quartos)**. Cada entrega tem seu ADR:

| Montaria | ADR da diagonal |
| --- | --- |
| Cavalo de Batalha | 0165 |
| Leão do Fogo | 0166 |
| Alce Imperial | 0167 |
| Unicórnio de Prata | 0168 |
| Cabra da Montanha | 0169 |
| Urso das Cavernas | 0170 |
| Grifo Sombrio | 0171 |
| Lagarto das Areias | 0172 |
| Besouro de Carga | 0173 |
| Hipocampo das Marés | 0174 |

Antes disso (outras fatias já documentadas): sela, pernas, asa do grifo, lado do besouro, cabeças das dez, frente e costas das dez.

Como funciona, em uma frase: a diagonal é desenhada olhando para a direita e o jogo **espelha** quando o herói vai para a esquerda; as de quatro patas usam o molde comum `src/render/creatures/shared/anatomy/quarter.ts`; o besouro (seis patas) e o hipocampo (sem patas) têm pintores próprios. O mapa de qual montaria usa qual desenho está em `src/render/creatures/mounts/axialMounts.ts` (campo `quarter`). Detalhes em [MOUNTS.md](MOUNTS.md).

Estado dos testes ao fim: suíte completa passando (2368 testes) e `npm run build` sem erro.

## 3. O que ainda é imperfeito nas montarias (falta só refinamento)

Já avisado ao dono:

1. A cabeça na diagonal é a cabeça de lado girada e encurtada, **não** uma cabeça de três quartos de verdade.
2. De costas, ainda aparece um rosto de perfil.
3. O cavaleiro mantém a pose de lado nas diagonais.
4. Hipocampo: a nadadeira peitoral do lado de lá não é desenhada.
5. Ficaram de fora das diagonais: brilhos do unicórnio, bafo gelado do urso, poeira e bolsas do lado distante do besouro, escamas e poeira do lagarto.

Nenhum destes impede jogar. Estão em [PENDENCIAS.md](PENDENCIAS.md), seção 4.

## 4. O que vem a seguir (ordem combinada com o dono)

1. **Refinamentos das áreas**, começando pelo **Sul**: os monstros se mexem pouco. Primeiro **levantar, criatura por criatura, o que o bot de QA mostra de limitação** (o dono pode mandar um relatório ou uma imagem), depois melhorar o comportamento (rondar, recuar, flanquear, desviar de obstáculos, ataques de mais de um jeito) e medir de novo no bot.
2. Depois, o mesmo cuidado no **Leste**, **Oeste** e **Norte**.
3. O resto da lista continua em [PENDENCIAS.md](PENDENCIAS.md): é a lista única; **nada se perde** ao escolher uma frente.

Ritmo que o dono pediu: **calmo, uma fatia pequena por vez**.

## 5. Regras de trabalho (valem para qualquer pessoa ou IA)

- Fatia pequena: cada entrega tem um **ADR** em `docs/adr/` (próximo número livre: **0175**; conferir se o Codex não usou antes) e atualiza `docs/PENDENCIAS.md` (e `docs/MOUNTS.md` quando for montaria).
- Antes de entregar: teste que falha sem a mudança, **mutação** nos arquivos novos, `npm run architecture:index`, `npm test` completo e `npm run build`.
- **Nunca baixar o piso do contrato de arte** (`tests/art-contract.test.ts`, `tests/helpers/artAssets.ts`): se um desenho novo não alcança o mínimo, **acrescenta-se detalhe de verdade**; não se troca o tipo para escapar da regra. Toda função de desenho exportada em `src/render` precisa estar registrada em `artAssets.ts`.
- Testes novos de montarias vão em `tests/mounts/` (a pasta `tests/` tem limite de 200 arquivos na raiz).
- Git: nunca commitar na `main`; o Claude trabalha só na branch acima; só `gh api` (REST) funciona para o GitHub neste ambiente.
- Alarme falso conhecido na CI: "5/6 Chromium browser desktop and Android" falhando num commit antigo = rodada substituída/cancelada por outra mais nova. Conferir com `gh api repos/Softdown-prog/Terrania/actions/runs/<id> --jq '.status,.conclusion,.head_sha'` antes de se preocupar.

## 6. Como Claude e Codex evitam um atrapalhar o outro

- **Claude:** branch própria + PR #147; mexe em `src/render/creatures/**` (montarias, molde de quadrúpedes), testes em `tests/mounts/`, e documentos de montaria.
- **Codex:** direto na `main`; vem mexendo no bot de QA (`src/qa/*`, `scripts/qa-bot.mjs`) e em regras do jogo.
- Quando o trabalho de áreas (monstros do Sul) começar, ele toca em **comportamento de criaturas**, perto do bot de QA do Codex: **combinar antes quem mexe em quê** (por exemplo, o Claude só no comportamento das criaturas do Sul; o Codex só no bot e no relatório) e anotar a divisão em `docs/PENDENCIAS.md`.
- Ao começar qualquer fatia: `git fetch`, olhar os commits novos da `main` e os arquivos que mudaram; se coincidirem com os da fatia, parar e avisar o dono.

## 7. Se o dono só quiser retomar em janeiro

1. Dizer "pode juntar o PR #147" (ou pedir revisão antes).
2. Dizer qual frente seguir: por padrão, **monstros do Sul**.
3. Se tiver, mandar o relatório ou a imagem do bot de QA que mostra a movimentação limitada.
