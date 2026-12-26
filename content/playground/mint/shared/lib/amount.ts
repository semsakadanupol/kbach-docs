/** The keypad's keys, in rows of three. */
export const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '⌫'];

/** The amount after a key: one point, two decimals, seven characters at most. */
export function typed(amount: string, key: string): string {
  if (key === '⌫') return amount.slice(0, -1);
  if (key === '.' && amount.includes('.')) return amount;
  if (/\.\d\d$/.test(amount) || amount.length >= 7) return amount;
  return amount === '' && key === '.' ? '0.' : amount + key;
}
