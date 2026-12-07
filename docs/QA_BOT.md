# QA-BOT-001 — exploração, combate, encontros naturais e expedição

O bot é um cliente de QA **offline em memória**, sem login, conta, acesso à
VPS, navegador, WebSocket ou IA externa. Somente o motor de gameplay opera.

## Executar no Node.js 24

    npm run qa:bot > qa-bot-report.json
    npm run qa:bot -- --strict

O relatório JSON v7 possui **seis** cenários independentes (a patrulha da `Room` online foi retirada junto com o multiplayer; ver ADR 0012):
- exploration: A*, diálogos, placas e interiores.
- combat: cinco monstros de treino controlados, gel, poções e persistência.
- natural: um slime criado pelo gerador natural, combate e coleta real.
- expedition: **dois ou mais slimes naturais em uma única simulação**, sem
  spawn artificial e sem teleporte. Coleta IDs, posições iniciais/finais,
  ticks por encontro, regiões (chunks de 512 px) visitadas, tiles visitados,
  distância realmente caminhada, passos bloqueados, falhas de rota, mortes,
  HP antes/depois, resultados e tentativas de coleta.

- **caves** (`src/qa/QaCaves.ts`, ADR 0086): as cavernas de **cada um dos seis temas** (Centro, Norte, Sul, Leste, Oeste e Pântano; quatro de cada, achadas varrendo as oito direções), em **todos os andares**: nascem povoadas; o herói **alcança a pé** cada criatura e as escadas (busca em largura sobre a colisão, independente da do jogo); e derrubar uma criatura deixa o saque no chão, o herói o recolhe e ganha a experiência. Nos andares com chefe, compara a espécie no ID do chefe com a tabela canônica e registra a esperada e a encontrada. O relatório registra a contagem de entradas por tema em `theme-coverage`, inclusive zero. Uma amostra incompleta reprova o cenário e o CLI com `--strict` em qualquer seed; os andares encontrados continuam sendo conferidos. Já achou as cavernas do Centro vazias e um monstro numa ilha isolada de uma caverna do Pântano.
- **mage** (`src/qa/QaMage.ts`, ADR 0086): o Mago em todo o conteúdo dele: nasce com mana cheia e vestido; a magia derruba um slime com experiência e saque; **cada um dos onze cajados** gasta a mana pela regra do intervalo; **cada uma das 14 peças de roupa** só se veste no nível dela e só o Mago veste; os números de bônus são inteiros de 0 a 100 e a soma respeita o teto; comer devolve mana; o save guarda classe, mana e roupas.

A expedição usa orçamento global de ticks e limite de replanejamentos.
Se não encontra um alvo alcançável no raio inicial (610 px no natural, 600 px na
expedição), o bot tenta até quatro trechos intermediários em direção aos slimes
já gerados. Cada trecho usa o A* habitual e movimento real, por até 480 ticks,
contados no orçamento da expedição. A busca reavalia os alvos após andar e limpa
rotas descartadas ao renascer; uma derrota continua reprovando o modo estrito.

Na seed `4294967295`, o cenário natural e a expedição alcançam os alvos, vencem
e recolhem o gel. Na seed `0`, a expedição retoma o percurso e recolhe dois géis,
mas registra uma derrota e continua reprovando em `--strict`.
Um NPC hostil pode matar o bot; o relatório mostra o ocorrido e o
respawn normal do motor (sem garantir que o combate será recuperado).
O modo --strict reprova a Action com qualquer falha, mas preserva o
artefato JSON para análise. O cenário é reproduzível com a mesma seed.

Não confundir esse QA de gameplay com Playwright ou teste de servidor.
**Não testa** classes, personagens persistidos em banco, renderização Phaser, Angular nem mobile físico, e não autoriza declarações de teste em produção.
Nenhum código é executado automaticamente na VPS.

## Cavaleiro de nível 100 no combate controlado

    npm run --silent qa:bot -- --profile=knight-100 --strict

A opção acrescenta o cenário `knight100` aos seis habituais. Cada execução cria um Cavaleiro em memória com a experiência do nível 100, vida cheia e equipamento vestido antes do primeiro passo. O relatório registra classe, nível, defesa e peças iniciais em `knight100.startingKnight`. O treino usa os cinco encontros e as verificações habituais; a arma inicial é a mesma.

O perfil escolhe a maior defesa por espaço entre as peças que o catálogo libera para o Cavaleiro no nível 100. Em empate, vale a primeira na ordem do catálogo. Hoje são elmo de trilha, peitoral acolchoado, escudo de salgueiro, calça de viagem, botas de trilha, anel de cobre, pingente do rio e mochila de lona. Somam 4 de defesa. A munição fica vazia.

## Missão direcionada sem pilotagem (primeira fatia)

O comando abaixo executa **uma missão isolada** no motor offline, sem abrir
navegador e sem mover o personagem manualmente:

```bash
npm run qa:bot -- --mission-npcs=aela --return --strict > qa-mission-report.json
```

O parâmetro `--mission-npcs=aela` seleciona um NPC real pelo ID; vários IDs
podem ser separados por vírgula e são atendidos na **ordem enviada**, até oito
por missão. `--region=center` é o padrão; `--region=south` cobre os NPCs
da cidade do Sul. `--return` manda regressar por caminhada real à posição
inicial da simulação. `--seed` e `--ticks` continuam controlando a
reprodutibilidade e o orçamento total.

O processo retorna um JSON com `mode: "mission"`, os objetivos e checks,
`status`, trajetória, interações, falhas, posição final e limites de simulação.
No modo `--strict`, falhas e missões incompletas saem com código 1. IDs
desconhecidos, duplicados ou de outra região são rejeitados (código 2), sem
declarar vitória. O modo antigo de auditoria completa continua inalterado
quando `--mission-npcs` é omitido.

**Limitação desta primeira fatia:** a missão executa somente navegação,
diálogo e retorno na simulação offline. Ainda não controla combate, saque,
cavernas, filas externas nem monitores persistentes; também não valida
renderização ou produção. A próxima fatia será ligar ações adicionais ao
mesmo contrato, e só depois integrar a fila ao runner da VPS com autorização.
