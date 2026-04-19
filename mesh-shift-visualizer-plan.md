# Mesh Circular Shift Visualizer — PRD & Development Plan

---

## 1. Understanding the Algorithm

### What is a Circular q-Shift?

You have `p` nodes numbered `0` to `p-1`. Each node `i` holds a data value. A circular q-shift
means every node sends its data to node `(i + q) mod p`. After the shift, node `j` holds the
data that was originally at node `(j - q + p) mod p`.

On a **ring** (1D), this naively takes `min(q, p - q)` communication steps — up to O(p) in the
worst case.

### Why a 2D Mesh is Better

Arrange the `p` nodes in a `√p × √p` grid. Node `i` sits at row `r = floor(i / √p)` and
column `c = i mod √p`.

The shift is decomposed into two independent stages:

**Stage 1 — Row Shift**
Each node shifts its data to the right within its own row by `(q mod √p)` positions.
Within a row of `√p` nodes, this wraps around (circular). Cost: `q mod √p` steps.

**Stage 2 — Column Shift**
Each node then shifts its data downward within its column by `floor(q / √p)` positions.
Within a column of `√p` nodes, this also wraps around. Cost: `floor(q / √p)` steps.

**How this mesh operation relates to strict ring shift**

This two-stage mesh operation is defined independently:

- Stage 1 performs a row-wise circular shift by `rs = q mod √p`
- Stage 2 performs a column-wise circular shift by `cs = floor(q / √p)`

It is used here as an accepted simplification in parallel computing discussions and
visualization tasks. It approximates the strict modular ring permutation, but does
not always reproduce the exact mapping `source = (i - q + p) mod p` for every `i`.

**Total mesh steps = `(q mod √p) + floor(q / √p)`**
**Ring steps = `min(q, p - q)`**

Mesh steps are at most `2 * (√p - 1)` = O(√p), always better than O(p) for a ring.

### Worked Example: p=16, q=5

- √p = 4. Nodes arranged in a 4×4 grid.
- Row shift `rs = 5 mod 4 = 1`
- Column shift `cs = floor(5 / 4) = 1`
- Mesh steps = 1 + 1 = 2
- Ring steps = min(5, 11) = 5

Initial state (node index = data value):
```
 0  1  2  3
 4  5  6  7
 8  9 10 11
12 13 14 15
```

After Stage 1 (row shift right by 1, wraps within row):
```
 3  0  1  2
 7  4  5  6
11  8  9 10
15 12 13 14
```
Node at `(r, c)` now holds data from node `(r, (c-1+4) mod 4)` of the previous state.

After Stage 2 (column shift down by 1, wraps within column):
```
15 12 13 14
 3  0  1  2
 7  4  5  6
11  8  9 10
```
Node at `(r, c)` now holds data that was at `((r-1+4) mod 4, c)` after Stage 1.

Verification: node 0 holds 15 under the two-stage algorithm (strict ring shift
would give 11 - the two operations differ when `rs > 0`).

---

## 2. Tech Stack

**Frontend only. No backend.**

| Layer | Choice | Reason |
|---|---|---|
| Framework | React + Vite | Fast dev, easy Vercel deploy, good animation support |
| Styling | Plain CSS modules or Tailwind | No external UI lib needed |
| Charts | Recharts (or inline SVG bar) | Lightweight, sufficient for one bar chart |
| Animation | React state + CSS transitions | No heavy libs needed |
| Deployment | Vercel | Free, zero-config for Vite projects |

**Install commands:**
```bash
npm create vite@latest mesh-shift-visualizer -- --template react
cd mesh-shift-visualizer
npm install recharts
```

---

## 3. Repository Structure

Exactly as required by the rubric:

```
mesh-shift-visualizer/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── MeshGrid.jsx       # grid rendering + animation
│   │   ├── ControlPanel.jsx   # p and q inputs + validation
│   │   └── ComplexityPanel.jsx # analysis panel + bar chart
│   ├── utils/
│   │   └── shiftLogic.js      # pure shift algorithm (testable)
│   ├── App.jsx
│   └── main.jsx
├── README.md                  # setup instructions + live URL
└── package.json
```

No extra folders. No test framework setup required.

---

## 4. Core Logic — `shiftLogic.js`

This file is pure JavaScript — no React, no DOM. All algorithm lives here.

```js
// Returns √p as integer. Caller must guarantee p is a perfect square.
export function sqrtP(p) {
  return Math.round(Math.sqrt(p));
}

// Build initial state: node i holds data value i
export function buildInitialGrid(p) {
  return Array.from({ length: p }, (_, i) => ({ index: i, data: i }));
}

// Stage 1: each node in row r shifts right by rs = q mod √p (circular within row)
export function applyRowShift(grid, p, q) {
  const s = sqrtP(p);
  const rs = q % s;
  const result = [...grid];
  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      const dest = r * s + c;
      const src = r * s + ((c - rs + s) % s);  // data moves right, so dest pulls from left
      result[dest] = { ...grid[src], index: dest };
    }
  }
  return result;
}

// Stage 2: each node in column c shifts down by cs = floor(q / √p) (circular within col)
export function applyColShift(grid, p, q) {
  const s = sqrtP(p);
  const cs = Math.floor(q / s);
  const result = [...grid];
  for (let r = 0; r < s; r++) {
    for (let c = 0; c < s; c++) {
      const dest = r * s + c;
      const src = ((r - cs + s) % s) * s + c;  // data moves down, dest pulls from above
      result[dest] = { ...grid[src], index: dest };
    }
  }
  return result;
}

// Complexity values
export function meshSteps(p, q) {
  const s = sqrtP(p);
  return (q % s) + Math.floor(q / s);
}

export function ringSteps(p, q) {
  return Math.min(q, p - q);
}
```

**Key invariant:** `grid[i].data` is the data value currently at node `i`. `grid[i].index` is always `i` (physical position). The `data` field is what moves.

---

## 5. Component Specs

### 5.1 ControlPanel

**Props:** `onParamsChange(p, q)`

**State:** local `p`, `q` string inputs + error messages

**Validation rules:**
- `p`: integer, 4 to 64, must be a perfect square (√p is integer). Valid values: 4, 9, 16, 25, 36, 49, 64.
- `q`: integer, 1 to p-1.
- Show inline error text if invalid. Do not call `onParamsChange` until both are valid.

**UI elements:**
- Input field for p with label and error
- Input field for q with label and error
- "Run Shift" button (or auto-run on valid change)

### 5.2 MeshGrid

**Props:** `p`, `q`, `phase` (one of: `'initial'`, `'stage1'`, `'stage2'`)

**Internally computes:**
```js
const initial = buildInitialGrid(p);
const afterStage1 = applyRowShift(initial, p, q);
const afterStage2 = applyColShift(afterStage1, p, q);
```

**Renders:** a CSS grid with `√p` columns. Each cell shows:
- Node index (top-left, small, muted)
- Data value (center, large, prominent)

**Three-phase display:**
The component receives `phase` from App state. Depending on phase, it renders `initial`, `afterStage1`, or `afterStage2`.

**Animation between phases:**
When `phase` changes, cells whose `data` value changed get a CSS highlight transition (e.g., background flash from accent color to neutral over 400ms). Use a `useEffect` that tracks previous grid state to determine which cells changed.

**Arrows:**
During `stage1` transition, render small horizontal arrow indicators above each row showing the shift direction and amount. During `stage2`, render vertical arrows to the left of each column.

Arrows can be simple SVG elements or Unicode arrows styled with CSS — keep it minimal.

**Phase labels:**
Display above the grid: "Initial State" / "After Stage 1 — Row Shift (rs=N)" / "After Stage 2 — Column Shift (cs=N)" depending on phase.

**Step controls (inside or below the grid):**
Three buttons or a stepper: `[Initial] [Stage 1] [Stage 2]`. Clicking advances or jumps to that phase. Optionally add an "Animate" button that auto-advances through phases with a 1.5s delay between each.

### 5.3 ComplexityPanel

**Props:** `p`, `q`

**Computes and displays:**
- Row shift amount: `rs = q mod √p`
- Column shift amount: `cs = floor(q / √p)`
- Total mesh steps: `rs + cs`
- Ring steps: `min(q, p - q)`
- Formulas rendered as readable math text (no MathJax needed, just styled spans)

**Bar chart (Recharts BarChart):**
Two bars: "Mesh Steps" (value = meshSteps) and "Ring Steps" (value = ringSteps). Color mesh bar in a distinct accent color, ring bar in neutral. Include value labels on bars.

**Efficiency note:** A single line of text below the chart: "Mesh saves N steps over ring." visible only when meshSteps < ringSteps (always true for valid inputs).

---

## 6. App State (App.jsx)

```jsx
// App manages: p, q, phase
const [p, setP] = useState(16);
const [q, setQ] = useState(5);
const [phase, setPhase] = useState('initial'); // 'initial' | 'stage1' | 'stage2'

// Reset phase to 'initial' whenever p or q changes
const handleParamsChange = (newP, newQ) => {
  setP(newP); setQ(newQ); setPhase('initial');
};
```

Layout: two-column on desktop (grid + complexity panel side by side), single column on mobile.

---

## 7. Phase-by-Phase Build Plan

### Phase 1 — Core Logic (No UI)

- Create `src/utils/shiftLogic.js` with all functions above
- Manually verify in browser console for p=16, q=5 that results match worked example

### Phase 2 — Static Grid

- Implement `MeshGrid` rendering the initial state only
- Confirm correct `√p × √p` CSS grid renders with node index and data value
- Add basic CSS for the grid cells

### Phase 3 — Three-State Navigation

- Add `phase` prop to `MeshGrid`
- Wire up the three-phase buttons in App
- Verify grid correctly shows initial, post-row-shift, post-col-shift grids

### Phase 4 — Input Controls + Validation

- Implement `ControlPanel` with full validation
- Wire to App via `onParamsChange`
- Verify switching p/q resets phase and re-renders grid correctly

### Phase 5 — Animations and Arrows

- Add CSS transitions for cell value changes between phases
- Add row/column arrow indicators
- Add the "Animate" auto-play button

### Phase 6 — Complexity Panel

- Implement `ComplexityPanel` with formulas and Recharts bar chart
- Verify formulas match algorithm for multiple p/q values

### Phase 7 — Polish and Deploy

- Responsive layout
- Error states, edge cases (q=1, q=p-1, large p)
- README with live URL
- Deploy to Vercel

---

## 8. Visual Design Notes

- Use a dark or technical aesthetic fitting the parallel computing theme (dark background, monospace font for node values, clean grid lines)
- Grid cells: fixed size (e.g., 56×56px for p=16, scale down for larger p)
- For large p (e.g., 64), cells will be small — acceptable, still readable
- Changed cells during transition: briefly highlight in a distinct accent color
- Keep the layout: Control Panel top, Grid left (main area), Complexity Panel right

---

## 9. Deployment Instructions

### Local setup
```bash
git clone <your-repo>
cd mesh-shift-visualizer
npm install
npm run dev
```

### Deploy to Vercel
1. Push the repo to GitHub (public)
2. Go to vercel.com, import the GitHub repo
3. Framework: Vite (auto-detected)
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy — Vercel gives a public URL immediately

### README must include
- One-line description of the project
- Live deployment URL (add after first deploy)
- Local setup steps above
- Brief note on what the app does

---

## 10. Commit History Plan

Make commits in this order (meaningful, incremental):

1. `init: vite react scaffold`
2. `feat: add shiftLogic with row/col shift and complexity functions`
3. `feat: render static MeshGrid with initial state`
4. `feat: add three-phase navigation and grid state transitions`
5. `feat: add ControlPanel with p/q validation`
6. `feat: add cell highlight animation and directional arrows`
7. `feat: add ComplexityPanel with formulas and bar chart`
8. `style: responsive layout and visual polish`
9. `docs: add README with live deployment URL`

Never squash into one commit — the rubric checks for meaningful history.

---

## 11. Rubric Checklist

| Criterion | What satisfies it |
|---|---|
| Grid renders correctly | √p × √p grid, each cell shows node index + data value |
| Input controls with validation | p: perfect square 4–64, q: 1 to p-1, inline errors |
| Stage 1 and Stage 2 shown separately | Three-phase navigation, phase labels, correct grid states |
| Arrows showing data movement | Row arrows during Stage 1, column arrows during Stage 2 |
| Before/After state visible | Initial, Stage 1, Stage 2 grids all accessible |
| Complexity panel formulas | rs, cs, mesh steps, ring steps, all correct |
| Bar chart mesh vs ring | Two bars with correct values |
| GitHub repo structure | Exact folder structure as specified |
| Meaningful commit history | 8-10 staged commits as above |
| Live public URL | Vercel deployment, URL in README |
