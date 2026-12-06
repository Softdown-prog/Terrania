# ADR 0242 — Montarias 3D: piloto e contrato de oito direções

**Estado:** conversão candidata autorizada pelo dono em 2026-12-06; prévia e
integração ainda sujeitas à revisão. Branch dedicada `feat/mounts-3d-pilot`,
empilhada na entrega do Oeste enquanto essa PR aguarda seus checks.

O pedido amplia às dez montarias a autorização de pré-renderização. A decisão
anterior de manter montarias procedurais descreve o estado anterior; o herói e
o equipamento continuam procedurais. Não altera engine, save, quests, habilidades,
domesticação, montarias disponíveis nem rede.

O formato 8×4 dos monstros não preserva a animação montada: as dez montarias já
têm oito orientações (incluindo diagonais) e o cavaleiro usa doze fases de passada.
Adota-se um plano candidato 13×8, repouso próprio mais doze fases, com oito giros
reais e sem espelhamento. Testes ligam o plano de render ao seletor puro do jogo.

O Cavalo de Batalha é o piloto para conferir escala, câmera/luz do kit único,
soquete do assento, estribos, rédeas e a composição com `renderHero`. Modelagem
derivada de receita de quadrúpede existente; fonte e receita individuais. Medidas
do painter real guardadas por montaria. Não confundir prévia de 16 amostras com
folha final de 64 amostras, nem prancha estática com gameplay.

O preflight mede 104 poses; a prévia inicial renderiza oito repousos e quatro
fases laterais. O orçamento definitivo exige medida do piloto e justificativa
antes de admissão. Preservar pisos e reserva procedural; não ampliar a lista de
exceções de imagens. O loader central continuará responsável pelos PNGs.

Depois da aprovação visual, validar o passo, repouso, aceleração/parada, bob e
encaixe do herói em desktop/Android e carimbar a receita. As outras nove usam
o método homologado, com aceites individuais. Nenhuma promove automaticamente.
Guia e estado em [MONTARIAS_3D.md](../MONTARIAS_3D.md). Sem merge/deploy autorizado.
