# Cavalo de Batalha — revisão no jogo

Capturas originais de `tests/browser/mount-sprites.spec.ts`, após conciliar a
branch com main `675b3f4c`. **50/50 casos passaram**: 18 do Cavalo, 18 do Bode
e os 14 casos existentes de Eron/estábulo em `mounts.spec.ts`. Não são montagens do renderer.

`desktop/` usa teclado; `android/` usa Pixel 5 emulado com toque CDP no joystick.
Cada perfil tem oito direções em caminhada e repouso, além da vista lateral em
paisagem. `manifest.json` registra dimensões, bytes, SHA-256, cenário e limites.
As imagens integrais foram copiadas sem edição. Inspeção das oito vistas nos
dois perfis confirmou escala, encaixe, parada e orientação; não há flip do corpo.

As imagens em paisagem foram atualizadas após corrigir o painel que encobria o
herói. O assert de não sobreposição falhou antes do ajuste e passou em quatro
repetições direcionadas (cavalo/bode, desktop/Android). O painel fica no rodapé,
fora da área do personagem e dos controles; o manifesto registra essa revisão.

O teste observa o `drawImage` real da folha: linhas/colunas, variação de passada,
coluna zero após parar, uma requisição e reserva em falha de rede. O fixture é
um save válido montado; movimento e ações passam pelos controles reais.

`procedural-art-preview.png` veio de `npm run art:preview`, preservando o
acabamento dos painters de reserva. A composição mantém o herói depois do
animal; não implementa máscara de profundidade. A aceleração corrige o bob do
sprite inteiro até 1,1 unidade, com doze poses completas das pernas. Emulação
não certifica memória ou desempenho em aparelho físico.
