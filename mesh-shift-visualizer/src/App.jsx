import MeshGrid from './components/MeshGrid';
import './App.css';

function App() {
  return (
    <main className="app-shell">
      <header className="app-header">
        <h1 className="app-title">Mesh Circular Shift Visualizer</h1>
        <p className="app-subtitle">p = 16, q = 5</p>
      </header>
      <MeshGrid p={16} />
    </main>
  );
}

export default App;
