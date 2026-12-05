# ADR 0235 — Criaturas em quatro direções reais, sem espelhamento

**Estado:** decisão do dono em 2026-12-05; primeira fatia (leitor V2) implementada, validação CI e migração de arte pendentes. Complementa ADR 0225/0226; [plano CH Blender](https://github.com/Softdown-prog/Ch_blender/blob/29d76c94cc15cf76b2f41771e046fe675a523028/docs/TERRANIA_SPRITES_V2.md).

## Decisão

Novo formato V2: PNG RGBA, 8 colunas × 4 linhas (32 quadros). Linhas frente/sul, costas/norte, leste/direita, oeste/esquerda. As quatro vistas são renderizadas independentemente com o mesmo estúdio fixo, câmera ortográfica 28°, pivô e escala. É proibido fabricar oeste por flip do leste. Quadro 0 repouso, 1–5 ciclo, 6–7 preparo; fase e estados do motor não mudam. Armas, marcas e iluminação assimétricas devem ser mantidas.

## Transição

Nesta fatia o registro admite layoutVersion opcional (ausente ou 1 = legado; 2 = V2). Se a dimensão não corresponder ao layout declarado, usar painter de reserva, não inferir layout pela altura. V2 seleciona linha 3 para vertical=0/facing=-1, sem escala X negativa. V1 mantém espelho até substituição individual. Nenhum PNG, receita, registro de espécie, shader, gameplay ou preset mudou. Testes exercitam seleção das 32 células, caminho Canvas com imagem sintética e fallback real. Os guardas atuais de receita e registro publicado ainda exigem V1: não cadastrar V2 em produção nesta fatia.

## Orçamento

Célula C: 8C×4C, RGBA decodificado 128C² bytes, +33,33% de pixels. Proposta de ensaio: 350000 bytes por folha e 16777216 bytes total comprimido, em ambos os repos, só após medições e revisão. Hoje CH limita 250000 bytes e jogo 256000 bytes (250 KiB), total 12582912 bytes. Não elevar guardas atuais nesta entrega, não reduzir resolução/qualidade para caber, medir memória residente e tempo de render/carregamento desktop/Android. Limites finais exigem ADR e testes.

## Pendências de aceitação

- Versionar estúdio/layout/receita, kit, empacotador, carimbo e testes; manter compatibilidade V1 explícita. Adaptar CH preflight, cache, auditoria, MCP e Painel.
- Renderizar piloto real de 32 quadros e criatura assimétrica; comparar painter anterior, escala e as quatro vistas no jogo. Aprovação visual explícita.
- Recensear e refazer todas as 25 folhas publicadas na revisão de referência, mais candidatos e espécies novas, por lotes pequenos; incluir piloto ice-giant sem kit. Sem novos bakes definitivos V1. Não disparar filas históricas em massa.
- Validar 8×4, integridade, limites, receitas, desktop/Android e desempenho; remover espelhamento legado somente após zero consumidores V1. Sem aprovação automática nem alteração de gameplay.
