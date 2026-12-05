# ADR 0230 — Conferência da folha pelo contrato do CH Blender e Yeti sem corte

**Estado:** implementado. O dono pediu (2026-12-05) que o trabalho nos sprites continue usando o CH Blender e deu acesso de escrita ao repositório.

## Contexto
O CH Blender (main `b82cefb` e seguintes) adotou o formato oficial do Terrania (28°, folha 8x3) e trouxe um validador `tools/terrania/runtime_contract.py`. Rodá-lo nas sete folhas com receita achou um defeito real que os testes nossos não pegavam: no Yeti, o braço erguido do preparo do golpe encostava na borda da célula (costas e lado, coluna 7), e o jogo cortaria a bola de neve.

## Decisão
1. **Yeti corrigido:** o braço do preparo sobe menos (ombro 1,2 em vez de 1,6; cotovelo 0,95), com margem na borda nas três vistas. Folha re-renderizada e recarimbada (249,96 KB, no teto de 250 KB); passa no validador do CH Blender.
2. **`scripts/sprites3d/check_sheet.py`:** a mesma regra de células sem corte, para rodar aqui sem depender do outro repositório. Faz parte do passo 5b do guia.
3. **Gigante de Gelo (piloto, ADR 0224):** o mesmo script mostra o arremesso de lado (coluna 7) encostando no topo da célula. Fica anotado para refazer quando o piloto migrar para o kit; não foi mexido agora porque exigiria re-renderizar o piloto aprovado.
4. **CH Blender:** a referência de commit no perfil foi atualizada (PR #6 do Ch_blender). A renderização continua com `bpy` 5.3 neste ambiente: o worker do CH Blender (4.2.3) e a VPS ainda são só prova de capacidade, sem equivalência visual demonstrada.
