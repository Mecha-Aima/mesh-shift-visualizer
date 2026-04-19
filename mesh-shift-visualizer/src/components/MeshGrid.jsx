import { useEffect, useMemo, useRef, useState } from 'react';
import {
  applyColShift,
  applyRowShift,
  buildInitialGrid,
  sqrtP,
} from '../utils/shiftLogic';

function ShiftIndicator({ direction, value, testId }) {
  const isRight = direction === 'right';

  return (
    <span className={`shift-indicator shift-indicator-${direction}`} data-testid={testId}>
      <svg className="shift-icon" viewBox="0 0 24 24" aria-hidden="true">
        {isRight ? (
          <path d="M4 12h14m-5-5 5 5-5 5" />
        ) : (
          <path d="M12 4v14m-5-5 5 5 5-5" />
        )}
      </svg>
      <span className="shift-count">{value}</span>
    </span>
  );
}

function MeshGrid({ p, q, phase }) {
  const s = useMemo(() => sqrtP(p), [p]);
  const rs = q % s;
  const cs = Math.floor(q / s);
  const initial = useMemo(() => buildInitialGrid(p), [p]);
  const afterStage1 = useMemo(() => applyRowShift(initial, p, q), [initial, p, q]);
  const afterStage2 = useMemo(() => applyColShift(afterStage1, p, q), [afterStage1, p, q]);
  const grid = useMemo(() => {
    if (phase === 'stage1') {
      return afterStage1;
    }
    if (phase === 'stage2') {
      return afterStage2;
    }
    return initial;
  }, [afterStage1, afterStage2, initial, phase]);
  const rows = useMemo(
    () => Array.from({ length: s }, (_, rowIndex) => grid.slice(rowIndex * s, (rowIndex + 1) * s)),
    [grid, s],
  );

  let label = 'Initial State';
  if (phase === 'stage1') {
    label = `After Stage 1 - Row Shift (rs=${rs})`;
  }
  if (phase === 'stage2') {
    label = `After Stage 2 - Column Shift (cs=${cs})`;
  }

  const prevDataRef = useRef(grid.map((cell) => cell.data));
  const [changed, setChanged] = useState([]);

  useEffect(() => {
    const previous = prevDataRef.current;
    const current = grid.map((cell) => cell.data);
    const changedIndices = current
      .map((value, index) => (previous[index] !== value ? index : -1))
      .filter((index) => index !== -1);

    prevDataRef.current = current;
    setChanged(changedIndices);

    if (changedIndices.length === 0) {
      return undefined;
    }

    const id = setTimeout(() => {
      setChanged([]);
    }, 500);

    return () => clearTimeout(id);
  }, [grid]);

  const changedSet = new Set(changed);

  return (
    <section className="mesh-wrap" aria-label="Mesh grid">
      <h2 className="panel-title">{label}</h2>

      <div className="mesh-stage">
        {phase === 'stage2' ? (
          <div
            className="mesh-col-arrows"
            style={{ gridTemplateColumns: `repeat(${s}, var(--mesh-cell-size))` }}
          >
            {Array.from({ length: s }, (_, i) => (
              <div className="mesh-col-arrow" key={i}>
                <ShiftIndicator direction="down" value={cs} testId="col-shift-indicator" />
              </div>
            ))}
          </div>
        ) : null}

        <div className="mesh-rows">
          {rows.map((row, rowIndex) => (
            <div className="mesh-row" key={rowIndex}>
              <div
                className="mesh-grid"
                style={{ gridTemplateColumns: `repeat(${s}, var(--mesh-cell-size))` }}
              >
                {row.map((cell) => (
                  <div
                    className={`mesh-cell ${changedSet.has(cell.index) ? 'changed' : ''}`}
                    key={cell.index}
                  >
                    <span className="node-index">n{cell.index}</span>
                    <span className="node-data">{cell.data}</span>
                  </div>
                ))}
              </div>

              {phase === 'stage1' ? (
                <ShiftIndicator direction="right" value={rs} testId="row-shift-indicator" />
              ) : null}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default MeshGrid;
