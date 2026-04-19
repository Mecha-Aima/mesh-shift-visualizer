import { useState } from 'react';

function validateP(value) {
  if (!/^\d+$/.test(value)) {
    return 'p must be an integer.';
  }

  const p = Number(value);
  if (p < 4 || p > 64) {
    return 'p must be between 4 and 64.';
  }

  if (!Number.isInteger(Math.sqrt(p))) {
    return 'p must be a perfect square.';
  }

  return '';
}

function validateQ(value, pValue) {
  if (!/^\d+$/.test(value)) {
    return 'q must be an integer.';
  }

  if (!/^\d+$/.test(pValue)) {
    return 'Enter a valid p first.';
  }

  const p = Number(pValue);
  if (!Number.isInteger(Math.sqrt(p)) || p < 4 || p > 64) {
    return 'Enter a valid p first.';
  }

  const q = Number(value);
  if (q < 1 || q > p - 1) {
    return `q must be between 1 and ${p - 1}.`;
  }

  return '';
}

function ControlPanel({ initialP, initialQ, onParamsChange }) {
  const [pInput, setPInput] = useState(String(initialP));
  const [qInput, setQInput] = useState(String(initialQ));
  const [pError, setPError] = useState('');
  const [qError, setQError] = useState('');

  const handlePChange = (value) => {
    const nextP = value.trim();
    const nextPError = validateP(nextP);
    const nextQError = validateQ(qInput, nextP);

    setPInput(nextP);
    setPError(nextPError);
    setQError(nextQError);
  };

  const handleQChange = (value) => {
    const nextQ = value.trim();
    const nextQError = validateQ(nextQ, pInput);

    setQInput(nextQ);
    setQError(nextQError);
  };

  const onSubmit = (event) => {
    event.preventDefault();

    const nextPError = validateP(pInput);
    const nextQError = validateQ(qInput, pInput);

    setPError(nextPError);
    setQError(nextQError);

    if (nextPError || nextQError) {
      return;
    }

    onParamsChange(Number(pInput), Number(qInput));
  };

  return (
    <form className="control-panel" onSubmit={onSubmit}>
      <div className="field-block">
        <label htmlFor="p-input" className="field-label">
          Nodes (p)
        </label>
        <input
          id="p-input"
          className={`field-input ${pError ? 'error' : ''}`}
          type="text"
          inputMode="numeric"
          value={pInput}
          onChange={(event) => handlePChange(event.target.value)}
        />
        {pError ? <p className="field-error">{pError}</p> : null}
      </div>

      <div className="field-block">
        <label htmlFor="q-input" className="field-label">
          Shift (q)
        </label>
        <input
          id="q-input"
          className={`field-input ${qError ? 'error' : ''}`}
          type="text"
          inputMode="numeric"
          value={qInput}
          onChange={(event) => handleQChange(event.target.value)}
        />
        {qError ? <p className="field-error">{qError}</p> : null}
      </div>

      <button className="run-btn" type="submit">
        Run Shift
      </button>
    </form>
  );
}

export default ControlPanel;
