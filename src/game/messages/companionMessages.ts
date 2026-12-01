/** O que o jogador lê ao recrutar e dispensar o companheiro (ADR 0140). Só texto: a regra mora em `companionActions.ts`. */
export const COMPANION_MESSAGES = {
  "too-far": "Aproxime-se do mestre de uma guilda da capital (Ordem dos Cavaleiros, Academia Arcana ou Irmandade dos Arqueiros) para recrutar um companheiro.",
  "unavailable": "Você não pode fazer isso agora.",
  "already": "Você já tem um companheiro. Dispense-o primeiro para recrutar outro.",
  "dismissed": "O companheiro foi dispensado e voltou ao salão da guilda.",
  "none": "Você não tem um companheiro para dispensar.",
} as const;

/** O companheiro foi recrutado: a vocação, o preço pago (texto de moedas pronto) e, como ele luta, uma dica curta. */
export function companionRecruitedMessage(input: { readonly className: string; readonly paid: string; readonly weapon: string }): string {
  return `Companheiro ${input.className} recrutado por ${input.paid}. Ele segue você, luta ao seu lado com ${input.weapon} e cresce junto com você.`;
}
/** Não dá para pagar: quanto falta, em texto de moedas pronto. */
export function companionCannotAffordMessage(missing: string): string {
  return `Faltam ${missing} para recrutar o companheiro.`;
}
