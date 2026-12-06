# Montarias 3D — piloto candidato

Pedido explícito do dono em 2026-12-06: depois do Oeste, pré-renderizar **todas
as dez montarias** pelo CH Blender. O [ADR 0242](adr/0242-montarias-3d-piloto-e-contrato.md)
registra essa evolução da regra anterior, que reservava o Blender aos monstros.
Herói, equipamento, cenário e construções continuam procedurais.

## Primeira entrega: Cavalo de Batalha

O piloto valida aparência, nitidez, escala e o encaixe do herói antes de copiar
o método para as outras nove espécies. Módulo dono: `renderer` ativo, entrada
`src/render/mounts.ts`, consumidores cena da superfície, cavalo selvagem,
acompanhamento da missão e miniaturas. Receita/modelo candidatos ficam no CH;
o seletor puro proposto está em `src/render/sprites/mountSpriteCell.ts`.
Ele ainda não é chamado pelo painter do jogo. Nenhuma folha foi registrada.

O jogo já tem oito orientações e quantiza a passada em doze fases. Portanto,
não se usa o atlas 8×4 dos monstros para uma montaria. Plano candidato:

| Colunas | Conteúdo |
| --- | --- |
| 0 | Repouso, sem marchar parada |
| 1–12 | Doze fases da passada, na mesma fase de `stepRide`/`riderPose` |

As oito linhas são frente, costas, leste, oeste, sudeste, sudoeste, nordeste
e noroeste, com giros 0/180/90/−90/45/−45/135/−135 graus. Nenhuma espelha o corpo.
São **104 poses** (13×8). A câmera, luz, AgX e materiais continuam vindo do kit
único do Terrania fixado em `fdcaca5`; não se altera o estúdio dos monstros.

## Receita, medidas e cavaleiro

- Um modelo e uma receita por montaria; partir de uma receita de quadrúpede
  existente. Cavalo: base `wild-boar.recipe.json`, substituindo anatomia e arreio.
- Referência medida com os painters reais em
  `scripts/sprites3d/mounts/references/warhorse.json`: largura lateral 90 unidades,
  origem do cavaleiro 41 acima do chão, deslocamento lateral −2; referências por vista.
- O herói permanece desenhado por `renderHero`; não assar personagem, roupa ou
  arma no animal. Medir soquete da sela por vista/fase e comparar estribos, rédeas
  e pernas na prancha. A oclusão também precisa de revisão visual.
- O bob do assento deve coincidir com `mountBob`, sem aplicá-lo duas vezes.
  Transições parando/andando e amplitude parcial ainda exigem validação; o
  preflight sozinho não certifica que o cavaleiro ficou encaixado.
- Final: 64 amostras, render a 3× a célula. Prévia: 16 amostras, oito vistas de
  repouso e quatro fases laterais. Prévia não é folha final nem captura de gameplay.

## Portões antes da integração

Preflight das 104 poses, origem por hashes, PNG RGBA sem recorte, escala comparada
ao painter e ao herói, revisão do dono e depois captura real no jogo desktop/Android.
O orçamento final será medido no piloto antes da admissão no jogo; não aumentar
tetos existentes em silêncio nem cortar fases, resolução ou acabamento para caber.
Carregar apenas a montaria necessária e medir PNG, RGBA decodificado e draw.
Não expandir `PRERENDERED_SPRITE_FILES`: imagens/rede continuam no loader central.
Os painters procedurais, pisos de arte, regras, saves e aquisição das montarias
permanecem preservados. Sem merge, deploy, VPS ou instalação de worker.

## Sequência após o piloto aprovado

Todas pertencem ao escopo solicitado: Cavalo de Batalha, Bode Montanhês Gigante,
Alce Imperial, Leão do Fogo, Lagarto das Areias, Urso-das-Cavernas, Unicórnio de
Prata, Grifo-Sombrio, Escaravelho de Carga e Hipocampo das Marés. Cada uma recebe
modelo, receita, prévia e evidência próprios. As nove seguintes aguardam o método
do piloto; não são declaradas convertidas só por constarem no catálogo.

## Verificação desta fatia

`tests/mounts/sprite-cell.test.ts` verifica as 104 combinações de repouso/passada,
as oito direções sem flip, voltas/negativos/NaN e igualdade do plano Blender com
o seletor. O teste foi executado vermelho antes do módulo e passou com ele.
No CH, testes de IK verificam comprimentos constantes, flexão anterior/jarrete
oposta e rejeição de alvo inalcançável, além do plano de poses e pivô canônico.

## Prévia candidata 002 — evidência para revisão

Render real do CH no [run 47606148502](https://github.com/Softdown-prog/Ch_blender/actions/runs/47606148502),
fonte `e35dbe325d9874191a2001c628e2887acb7b7a73`. Os hashes dos insumos foram
conferidos contra os blobs dos commits fixados, além dos PNGs, geometria e
soquetes. A primeira prévia revelou joelhos deslocados duas vezes pela origem
aplicada do Blender; foi descartada. A segunda acrescenta regressão real que
rejeita esse erro e verifica os centros das quatro juntas nas 104 poses.
Os seis testes Python do piloto passam; a prévia tem somente doze renders.

Veja a [comparação nas oito direções](screenshots/mounts/warhorse/comparison.png)
e o [encaixe em repouso e quatro fases laterais](screenshots/mounts/warhorse/rider-walk.png).
As pranchas usam `renderMount` e `renderHero` reais, a mesma escala por unidade,
o pivô da receita e a sombra canônica. Não são capturas de gameplay. O herói
recebe o assento de repouso; seu próprio `riderPose` aplica o bob uma única vez.
A diferença máxima entre o bob do assento e do herói nas amostras é 0,000002
unidade. A oclusão ainda usa a composição atual, com o herói depois da montaria;
não existe máscara de profundidade admitida no jogo nesta fatia.

| Vista | Largura atual → 3D (unidades) | Observação |
| --- | --- | --- |
| Lateral | 90 → 88,5 | −1,7%; altura 70 → 71,5 |
| Frente | 28 → 28 | Altura 66,5 → 57 pela projeção real |
| Costas | 27 → 28 | Altura 47 → 82; a cabeça aparece acima da garupa |
| Diagonais de frente | 56,5 → 65,5/66 | Não foram comprimidas para imitar o desenho |
| Diagonais de costas | 67 → 65,5 | Altura 71 → 80 |

A sela fica em −47,0203, contra −47 na referência. Esses números não substituem
a aprovação de aparência e proporções por vista. A aprovação do dono continua
**pendente**; final a 64 amostras, atlas completo, orçamento e integração com
capturas desktop/Android serão a próxima fatia. As outras nove ainda não foram
convertidas.

Reprodução, após baixar o artefato `mount-pilot-warhorse` desse run:

```sh
node scripts/sprites3d/mounts/preview.mjs <artefato>/proxy docs/screenshots/mounts/warhorse
```

O Chromium pode ser informado por `CHROMIUM_PATH`. A ferramenta recusa PNGs ou
soquetes com hashes divergentes e bob fora da tolerância; os hashes das pranchas
e do bundle real do renderer ficam em `comparison.json`. O recibo independente
`provenance.json` e o relatório original `proxy-report.json` acompanham as imagens.
