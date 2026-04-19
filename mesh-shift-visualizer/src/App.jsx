import { useState } from 'react';
import MeshGrid from './components/MeshGrid';
import './App.css';

function App() {
  const [p] = useState(16);
  const [q] = useState(5);
  const [phase, setPhase] = useState('initial');

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1 className="app-title">Mesh Circular Shift Visualizer</h1>
        <p className="app-subtitle">p = {p}, q = {q}</p>
      </header>

      <div className="phase-nav" role="tablist" aria-label="Shift phases">
        <button
          className={`phase-btn ${phase === 'initial' ? 'active' : ''}`}
          onClick={() => setPhase('initial')}
          type="button"
        >
          Initial
        </button>
        <button
          className={`phase-btn ${phase === 'stage1' ? 'active' : ''}`}
          onClick={() => setPhase('stage1')}
          type="button"
        >
          Stage 1
        </button>
        <button
          className={`phase-btn ${phase === 'stage2' ? 'active' : ''}`}
          onClick={() => setPhase('stage2')}
          type="button"
        >
          Stage 2
        </button>
      </div>

      <MeshGrid p={p} q={q} phase={phase} />
    </main>
  );
}

export default App;
