/**
 * Quando o painel de missão escondido volta sozinho (ADR 0135): o jogador pode fechar o painel do topo da tela, mas ele **reaparece quando a missão mostrada muda para outra**
 * (uma missão nova foi aceita e passou a ser a do painel), para ninguém perder o aviso. Só a mudança vale: abrir o jogo com o painel escondido não o traz de volta, e uma missão que
 * termina (o painel fica sem missão) também não.
 *
 * `previous` é o id da missão que o painel mostrava na última vez (`undefined` = ainda não olhou, como ao abrir o jogo; `null` = olhou e não havia missão) e `next` é o de agora.
 */
export function questPanelReveal(previous: string | null | undefined, next: string | null): boolean {
  return previous !== undefined && next !== null && next !== previous;
}
