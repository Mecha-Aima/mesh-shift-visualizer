import { buildInitialGrid, sqrtP } from '../utils/shiftLogic';

function MeshGrid({ p }) {
  const s = sqrtP(p);
  const grid = buildInitialGrid(p);

  return (
    <section className="mesh-wrap" aria-label="Mesh grid">
      <h2 className="panel-title">Initial State</h2>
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
