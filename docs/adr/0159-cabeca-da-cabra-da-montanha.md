# ADR 0159 — A cabeça da Cabra da Montanha: rosto de cabra com chifres que voltam para trás

**Estado:** aceito (décima fatia de "melhorar a aparência das montarias", pedido do dono em 2026-12-03; sexta das "cabeças por espécie"). Muda só a cabeça e os chifres na vista de lado (`mountainGoat.ts`); o pescoço, o pelo do pescoço, o corpo, as pernas, a cauda e as vistas de frente e de costas (ADR 0147) não mudaram, nem a altura do cavaleiro.

## Contexto
A cabeça era a mesma gota lisa das outras, com chifres feitos de nove elipses empilhadas (pareciam um pente de lado, sem ponta), uma orelha só e uma barba de fios soltos. Não se reconhecia uma cabra.

## Decisão
Três peças locais do mesmo arquivo (`horns`, `ear`, `face`):
1. **Chifres:** dois cornos grossos de um contorno só (26 pontos) que **sobem da testa e voltam para trás**, finos como agulha na ponta, com **sete anéis de crescimento** atravessados, cada um mais curto que o anterior; o de trás é mais escuro. A primeira versão saía quase deitada e parecia um chapéu; agora sobe antes de voltar.
2. **Orelhas:** duas lâminas curtas que saem para trás, a de trás mais escura e mais curta; a da frente tem forro claro e dá um **tranco** de vez em quando (a de trás acompanha com 60%).
3. **Rosto:** testa larga, perfil arqueado até um focinho quadrado e claro (degradê recortado no contorno); **narina inclinada** com brilho; **boca fina** que não sobe nas pontas; **sobrancelha**, **olho de pupila horizontal** (a marca da cabra) com pálpebra; **topete** de três mechas, **três pelos** na bochecha e uma **barbicha pontuda** que balança, no lugar da barba de fios.

Nada novo é exportado: o contrato de arte continua igual.

## Fora desta fatia
As cabeças do Cavalo de Batalha, do Unicórnio e do Hipocampo, as vistas de frente e de costas do besouro e do hipocampo e as diagonais.

## Verificação
`tests/mounts/mountain-goat-head.test.ts` (9 testes, gravador de chamadas do canvas com pilha de `translate` e cores do degradê): dois chifres de 26 pontos, grossos na raiz, com ponta de menos de 1 de largura, atrás e acima da raiz e afastados entre si; sete anéis por chifre, cada um mais curto, o primeiro logo depois da raiz, e chifres de cores diferentes; duas orelhas (cores, comprimentos, posição, forro); tranco só na hora certa e 60% na de trás; testa, focinho, um recorte e degradê; narina inclinada com brilho e boca sem sorriso; olho de três camadas com pupila horizontal, sobrancelha acima e pálpebra; topete e pelos que balançam; barbicha pontuda, comprida, que balança. Contrato de arte, altura do cavaleiro e testes de montarias sem mudar piso. Teste de mutação (44 mutações: chifres curtos, grossos, finos, colados ou de mesma cor, anéis a menos ou fora do lugar, orelhas iguais, sem tranco, focinho curto, sem recorte, narina pequena, reta ou fora do lugar, boca grossa, curva ou curta, sobrancelha grossa ou para baixo, olho de cor errada, pupila redonda, pálpebra errada, mechas e pelos a menos ou parados, barbicha parada ou curta): **todas pegas**; uma sobreviveu na primeira rodada (anéis deslocados) e ganhou uma verificação da posição do primeiro anel.
