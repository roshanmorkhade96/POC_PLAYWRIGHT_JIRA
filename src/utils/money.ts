/**
 * Amount of the first "$x.xx" in a label, as a number so values compare numerically.
 * "$15.99" -> 15.99, "Item total: $79.98" -> 79.98, anything without a dollar amount -> NaN.
 */
export function parseMoney(text: string | null | undefined): number {
  const match = text?.match(/\$\s*(\d+(?:\.\d+)?)/);
  return match ? Number(match[1]) : NaN;
}

/** Like `parseMoney`, but throws when the label has no dollar amount (for labels that must have one). */
export function requireMoney(text: string | null | undefined): number {
  const amount = parseMoney(text);
  if (Number.isNaN(amount)) throw new Error(`No dollar amount in "${text}"`);
  return amount;
}
