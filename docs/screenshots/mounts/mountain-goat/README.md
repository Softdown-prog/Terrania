# Bode Montanhês Gigante — prévia aprovada

O dono aprovou o visual e o encaixe com **“Aprovo o visual”** em 06/12/2026.
`comparison.png` compara as oito vistas com o painter real e o herói;
`rider-walk.png` mostra repouso e quatro fases laterais. Não são capturas do jogo.

Render original: [47671249415](https://github.com/Softdown-prog/Ch_blender/actions/runs/47671249415),
fonte `651da10a8e0185188953f158e8a86ca29747be04`. Os 25 insumos foram
conferidos contra os blobs dos commits fixados, incluindo referência, kit,
estúdio e helpers; os 12 PNGs e evidências também tiveram seus hashes verificados.
O relatório original conserva `review-required` como registro histórico.
O aceite posterior está em `scripts/sprites3d/mounts/approvals/`.

O bode tem pelagem, barba, pupila horizontal, chifres anelados e cascos fendidos
próprios. Largura lateral 64 unidades, contra 64,5 na referência; assento em
−38 unidades, igual ao painter anterior. O bob acompanha o herói sem duplicação.

Reproduzir a prancha com `node scripts/sprites3d/mounts/review_board.mjs
<artefato>/proxy <nova-pasta>`. O comando usa o renderer verdadeiro e recusa
hashes divergentes. O final aprovado está no
[run 47674579106](https://github.com/Softdown-prog/Ch_blender/actions/runs/47674579106)
e terminou com sucesso: 104 quadros a 64 amostras. O PNG foi conferido e
integrado; [34 capturas reais e 50/50 casos de navegador](game/README.md)
documentam a revisão junto ao Cavaleiro disponível. Heróis novos ainda não recebidos.
