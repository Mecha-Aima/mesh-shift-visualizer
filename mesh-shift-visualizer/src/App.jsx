import { useEffect, useRef, useState } from 'react';
import ControlPanel from './components/ControlPanel';
import ComplexityPanel from './components/ComplexityPanel';
import MeshGrid from './components/MeshGrid';
import './App.css';

function App() {
  const [p, setP] = useState(16);
  const [q, setQ] = useState(5);
  const [phase, setPhase] = useState('initial');
  const [isAnimating, setIsAnimating] = useState(false);
  const timersRef = useRef([]);

  const clearAnimation = () => {
    timersRef.current.forEach((id) => clearTimeout(id));
    timersRef.current = [];
    setIsAnimating(false);
  };

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => clearTimeout(id));
    };
  }, []);

  const handleParamsChange = (nextP, nextQ) => {
    clearAnimation();
    setP(nextP);
    setQ(nextQ);
    setPhase('initial');
  };

  const setManualPhase = (nextPhase) => {
    clearAnimation();
    setPhase(nextPhase);
  };

  const runPhaseAnimation = () => {
    clearAnimation();
    setIsAnimating(true);
    setPhase('initial');

    timersRef.current.push(
      setTimeout(() => {
        setPhase('stage1');
      }, 1500),
    );

    timersRef.current.push(
      setTimeout(() => {
        setPhase('stage2');
      }, 3000),
    );

    timersRef.current.push(
      setTimeout(() => {
        setIsAnimating(false);
        timersRef.current = [];
      }, 3200),
    );
  };

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1 className="app-title">Mesh Circular Shift Visualizer</h1>
        <p className="app-subtitle">p = {p}, q = {q}</p>
      </header>

      <ControlPanel initialP={p} initialQ={q} onParamsChange={handleParamsChange} />

      <section className="main-layout">
        <div>
          <div className="phase-nav" role="tablist" aria-label="Shift phases">
            <button
              className={`phase-btn ${phase === 'initial' ? 'active' : ''}`}
              onClick={() => setManualPhase('initial')}
              type="button"
            >
              Initial
            </button>
            <button
              className={`phase-btn ${phase === 'stage1' ? 'active' : ''}`}
              onClick={() => setManualPhase('stage1')}
              type="button"
            >
              Stage 1
            </button>
            <button
              className={`phase-btn ${phase === 'stage2' ? 'active' : ''}`}
              onClick={() => setManualPhase('stage2')}
              type="button"
            >
              Stage 2
            </button>
            <button
              className="animate-btn"
              onClick={runPhaseAnimation}
              type="button"
              disabled={isAnimating}
            >
              {isAnimating ? 'Animating...' : 'Animate'}
            </button>
          </div>

          <MeshGrid p={p} q={q} phase={phase} />
        </div>

        <ComplexityPanel p={p} q={q} />
      </section>
    </main>
  );
}

export default App;
