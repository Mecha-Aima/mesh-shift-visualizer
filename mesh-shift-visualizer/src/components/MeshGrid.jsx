import {
  applyColShift,
  applyRowShift,
  buildInitialGrid,
  sqrtP,
} from '../utils/shiftLogic';

function MeshGrid({ p, q, phase }) {
  const s = sqrtP(p);
  const rs = q % s;
  const cs = Math.floor(q / s);
  const initial = buildInitialGrid(p);
  const afterStage1 = applyRowShift(initial, p, q);
  const afterStage2 = applyColShift(afterStage1, p, q);

  let grid = initial;
  let label = 'Initial State';

  if (phase === 'stage1') {
    grid = afterStage1;
    label = `After Stage 1 - Row Shift (rs=${rs})`;
  }

  if (phase === 'stage2') {
    grid = afterStage2;
    label = `After Stage 2 - Column Shift (cs=${cs})`;
  }

  return (
    <section className="mesh-wrap" aria-label="Mesh grid">
      <h2 className="panel-title">{label}</h2>
      <div
        className="mesh-grid"
        style={{ gridTemplateColumns: `repeat(${s}, minmax(0, 1fr))` }}
      >
        {grid.map((cell) => (
          <div className="mesh-cell" key={cell.index}>
            <span className="node-index">n{cell.index}</span>
            <span className="node-data">{cell.data}</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default MeshGrid;
