const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

/** 4200 → "$4,200.00"; signed: "+$4,200.00" / "−$5.40" */
export function money(n: number, signed = false): string {
  const text = usd.format(Math.abs(n));
  return signed ? (n < 0 ? '−' : '+') + text : n < 0 ? '−' + text : text;
}
