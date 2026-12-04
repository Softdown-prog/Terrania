/** Aviso ao colher a maçã de uma macieira da floresta (ADR 0184). */
export const APPLE_NOTICE = "Você colheu uma maçã.";
export const applesNotice = (count: number): string => count === 1 ? APPLE_NOTICE : `Você colheu ${count} maçãs.`;
