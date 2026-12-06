# Bode Montanhês Gigante — revisão no jogo

**50/50 casos passaram** com a árvore da main `675b3f4c` preservada: 18 do Bode,
18 do Cavalo e 14 de Eron/estábulo. As 34 capturas desta pasta são originais do
jogo, copiadas sem edição. `manifest.json` registra hashes, dimensões e limites.

`desktop/` usa teclado. `android/` usa Pixel 5 emulado com toque CDP no joystick.
Os dois perfis cobrem oito direções em caminhada e repouso, carregamento único,
ausência de espelhamento, falha de rede com painter de reserva e paisagem.
A inspeção visual confirmou escala e encaixe nas oito vistas dos dois perfis.

A revisão em paisagem encontrou o painel cobrindo o personagem. A nova
regressão falhou antes do ajuste CSS e passou em 4/4 repetições das duas
montarias e perfis. As imagens em paisagem são desta repetição: painel no
rodapé, fora da área do herói, joystick e ataque. Detalhe no manifesto.

A folha veio do final aprovado
[47674579106](https://github.com/Softdown-prog/Ch_blender/actions/runs/47674579106):
104 renders a 64 amostras, RGBA 2496×1536, 1359381 bytes. Receita, autoria,
aceite, geometria, soquetes e proveniência estão em `scripts/sprites3d/mounts/`.

O herói testado é o Cavaleiro disponível (`knight`). Os novos personagens
citados pelo dono ainda não chegaram; cada um precisará de revisão de sela,
mãos, pernas e sobreposição nas oito direções, parado e andando. A composição
atual desenha o herói depois da montaria, sem máscara de profundidade. A passada
usa doze fases completas e corrige o bob até 1,1 unidade. Emulação não certifica
desempenho ou memória de aparelho físico.
