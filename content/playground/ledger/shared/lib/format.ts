// Numbers as people read them, and the curves the charts draw.

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });

/** $48,210.55, or $12.8K when short */
export function formatMoney(value: number, short = false): string {
  return short ? '$' + compact.format(value) : money.format(value);
}

export function formatCount(value: number): string {
  return new Intl.NumberFormat('en-US').format(value);
}

export interface Pt {
  x: number;
  y: number;
}

/** The values as points in a width × height box, the largest at the top (with some room above). */
export function toPoints(
  values: number[],
  width: number,
  height: number,
  max = Math.max(...values) * 1.1,
  min = 0,
): Pt[] {
  const step = values.length > 1 ? width / (values.length - 1) : 0;
  return values.map((v, i) => ({
    x: i * step,
    y: height - ((v - min) / (max - min || 1)) * height,
  }));
}

/** A smooth line through the points (each bend a cubic curve, Catmull-Rom style). */
export function smoothPath(points: Pt[]): string {
  if (points.length === 0) return '';
  let d = `M${points[0].x},${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1 = { x: p1.x + (p2.x - p0.x) / 6, y: p1.y + (p2.y - p0.y) / 6 };
    const c2 = { x: p2.x - (p3.x - p1.x) / 6, y: p2.y - (p3.y - p1.y) / 6 };
    d += ` C${c1.x},${c1.y} ${c2.x},${c2.y} ${p2.x},${p2.y}`;
  }
  return d;
}

/** The same line, closed down to the bottom: the area under it. */
export function areaPath(points: Pt[], height: number): string {
  if (points.length === 0) return '';
  return `${smoothPath(points)} L${points[points.length - 1].x},${height} L${points[0].x},${height} Z`;
}
