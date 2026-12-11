# Mago V03 — piloto visual opcional

Abra `/jogar/?mago=v03` para ver o Mago V03 com o cajado e as roupas de
Aprendiz. O livro, anel e colar iniciais podem ficar equipados. O visual
normal segue como padrão, inclusive ao abrir a URL sem `mago=v03`.
Equipamentos alternativos, montaria, tintura, reação e queda permanecem
no renderizador já existente. Não há alterações no save ou em combate.

A arte original do Dataset Forge é local ao piloto: repouso (2 por
direção), caminhada e ataque (8 por direção), PNG RGBA de 96 px por célula
com bordas suavizadas. As vistas são renderizações independentes. A
altura de referência é 70 px, com pivô fixo nos pés. O ataque identifica
a gema na pose renderizada; o projétil separado é girado até o alvo. A
simulação existente continua definindo o instante do disparo, o voo, o
dano e o impacto. Não há nova regra de mira ou de dano.

Validação: `tests/browser/mage-v03.spec.ts`. Para retirar o piloto,
remova o parâmetro da URL; o visual normal não depende dos arquivos novos.
