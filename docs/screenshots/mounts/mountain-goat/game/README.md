# Bode Montanhês Gigante — revisão no jogo

**68/68 casos passaram** na branch de integração, com main `6f74dfaa`
preservada: 18 de cada montaria e 14 de Eron/estábulo. As 34 capturas desta
pasta são originais do jogo, copiadas sem edição; hashes em `manifest.json`.

Desktop usa teclado. Android usa Pixel 5 emulado e toque CDP no joystick.
Oito direções andando e em repouso, doze fases, carregamento único, ausência
de flip, reserva em falha de rede e paisagem. O painel em paisagem é verificado
fora da região do herói, joystick e ataque. As imagens foram inspecionadas.

O herói disponível é o Cavaleiro (`knight`). Novos personagens ainda não
recebidos precisam de revisão de sela, mãos, pernas e sobreposição nas oito
vistas, parado e andando. O herói é composto depois da montaria, sem máscara
de profundidade. Pernas usam doze poses completas; bob corrigido até 1,1 unidade.
Emulação não certifica desempenho ou memória de aparelho físico.

Receita, aceite, modelos, geometria, soquetes e proveniência ficam em
`scripts/sprites3d/mounts/`. Finais e orçamentos em [MONTARIAS_3D.md](../../../../MONTARIAS_3D.md).
