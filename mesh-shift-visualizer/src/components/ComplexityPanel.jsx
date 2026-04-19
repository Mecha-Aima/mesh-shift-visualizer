import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from 'recharts';
import { meshSteps, ringSteps, sqrtP } from '../utils/shiftLogic';

function ComplexityPanel({ p, q }) {
  const s = sqrtP(p);
  const rs = q % s;
  const cs = Math.floor(q / s);
  const mesh = meshSteps(p, q);
  const ring = ringSteps(p, q);
  const saved = ring - mesh;

  const data = [
    { name: 'Mesh Steps', steps: mesh, fill: 'var(--accent)' },
    { name: 'Ring Steps', steps: ring, fill: 'var(--surface-2)' },
  ];

  return (
    <aside className="complexity-panel" aria-label="Complexity analysis">
      <h2 className="panel-title">Complexity Analysis</h2>
      <div className="formula-list">
        <p>rs = q mod sqrt(p) = {rs}</p>
        <p>cs = floor(q / sqrt(p)) = {cs}</p>
        <p>mesh steps = rs + cs = {mesh}</p>
        <p>ring steps = min(q, p - q) = {ring}</p>
      </div>

      <div className="chart-wrap">
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={data} margin={{ top: 16, right: 10, left: 0, bottom: 8 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="2 2" />
            <XAxis dataKey="name" tick={{ fill: 'var(--muted-solid)', fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fill: 'var(--muted-solid)', fontSize: 12 }} />
            <Bar dataKey="steps" radius={2}>
              {data.map((entry) => (
                <Cell key={entry.name} fill={entry.fill} />
              ))}
              <LabelList
                dataKey="steps"
                position="top"
                style={{ fill: 'var(--text)', fontSize: 12 }}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {saved > 0 ? <p className="savings-note">Mesh saves {saved} steps over ring.</p> : null}
    </aside>
  );
}

export default ComplexityPanel;
