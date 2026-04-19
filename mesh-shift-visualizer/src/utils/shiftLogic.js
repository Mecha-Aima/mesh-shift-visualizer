export function sqrtP(p) {
  return Math.round(Math.sqrt(p));
}

export function buildInitialGrid(p) {
  return Array.from({ length: p }, (_, i) => ({ index: i, data: i }));
}

export function applyRowShift(grid, p, q) {
  const s = sqrtP(p);
  const rs = q % s;
  const result = [...grid];

  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      const dest = r * s + c;
      const src = r * s + ((c - rs + s) % s);
      result[dest] = { ...grid[src], index: dest };
    }
  }

  return result;
}

export function applyColShift(grid, p, q) {
  const s = sqrtP(p);
  const cs = Math.floor(q / s);
  const result = [...grid];

  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      const dest = r * s + c;
      const src = ((r - cs + s) % s) * s + c;
      result[dest] = { ...grid[src], index: dest };
    }
  }

  return result;
}

export function meshSteps(p, q) {
  const s = sqrtP(p);
  return (q % s) + Math.floor(q / s);
}

export function ringSteps(p, q) {
  return Math.min(q, p - q);
}
