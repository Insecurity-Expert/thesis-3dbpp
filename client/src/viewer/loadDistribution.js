// M-7, matching optimizer/layout_metrics.py: render x is across, y is height.
// Assign each box by its centre, once per partition.
export function loadDistribution(items, width, height) {
  if (!(width > 0 && height > 0)) return null;
  const empty = () => ({ count: 0, mass: 0, missingMass: 0 });
  const halves = { left: empty(), right: empty() };
  const layers = { lower: empty(), middle: empty(), upper: empty() };
  let skipped = 0;
  for (const it of items) {
    const dx = Number(it.l ?? it.length ?? it.dx);
    const dy = Number(it.h ?? it.height ?? it.dy);
    const x = Number(it.x) + dx / 2, y = Number(it.y) + dy / 2;
    if (!Number.isFinite(x) || !Number.isFinite(y) || !(dx > 0 && dy > 0)) { skipped++; continue; }
    const raw = it.mass ?? it.weight;
    const mass = Number(raw);
    const known = raw != null && raw !== '' && Number.isFinite(mass) && mass >= 0;
    const half = x < width / 2 ? halves.left : halves.right;
    const layer = y < height / 3 ? layers.lower : y < 2 * height / 3 ? layers.middle : layers.upper;
    for (const g of [half, layer]) {
      g.count++;
      if (known) g.mass += mass;
      else g.missingMass++;
    }
  }
  const total = halves.left.mass + halves.right.mass;
  const missingMass = halves.left.missingMass + halves.right.missingMass;
  const imbalance = missingMass || skipped ? null : total > 0 ? Math.abs(halves.left.mass - halves.right.mass) / total * 100 : 0;
  return { halves, layers, imbalance, missingMass, skipped };
}
