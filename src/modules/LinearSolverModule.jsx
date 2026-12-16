import React, { useMemo, useState } from 'react';
import {
  Play,
  Eraser,
  RotateCcw,
  AlertCircle,
  Info,
  CheckCircle2,
  AlertTriangle,
  FolderOpen,
} from 'lucide-react';
import BeginnerCoach from '../components/BeginnerCoach';
import {
  validateMatrixGrid,
  resizeGrid,
  createGrid,
  formatNumber,
  parseNumericInput,
  matrixToGrid,
} from '../engine/matrixMath';
import {
  solveLinearSystem,
  parseLinearEquations,
  formatEquationRow,
  getVariableNames,
} from '../engine/linearSolver';
import { LINEAR_SOLVER_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = LINEAR_SOLVER_SAMPLES[1]; // 3×3 Unique System
const DIM_OPTIONS = [2, 3, 4, 5, 6, 7, 8];

function AugmentedMatrixView({ matrix, title, subtitle }) {
  if (!matrix || matrix.length === 0) return null;
  const cols = matrix[0].length;
  const coeffCols = cols - 1;

  return (
    <div className="panel">
      <div className="panel-header" style={{ marginBottom: 10 }}>
        <div>
          <h3 className="panel-title">
            {title}
            <span className="nav-badge">
              {matrix.length} × {coeffCols} | 1
            </span>
          </h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>
      </div>

      <div className="matrix-scroll">
        <div className="matrix-bracket-wrap">
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {matrix.map((row, r) => (
              <div
                key={r}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                }}
              >
                {row.slice(0, coeffCols).map((val, c) => (
                  <div
                    key={c}
                    className="matrix-cell-display"
                    style={{ minWidth: 54, padding: '7px 8px', fontSize: '0.84rem' }}
                  >
                    {formatNumber(val, 4)}
                  </div>
                ))}
                <div
                  aria-hidden="true"
                  style={{
                    width: 2,
                    alignSelf: 'stretch',
                    background: 'var(--cyan-400)',
                    opacity: 0.75,
                    borderRadius: 2,
                    margin: '2px 4px',
                  }}
                />
                <div
                  className="matrix-cell-display"
                  style={{
                    minWidth: 54,
                    padding: '7px 8px',
                    fontSize: '0.84rem',
                    borderColor: 'rgba(34, 211, 238, 0.35)',
                    background: 'rgba(34, 211, 238, 0.08)',
                  }}
                >
                  {formatNumber(row[coeffCols], 4)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function CoefficientMatrixView({ matrix }) {
  if (!matrix || matrix.length === 0) return null;
  const cols = matrix[0].length;

  return (
    <div className="panel">
      <div className="panel-header" style={{ marginBottom: 10 }}>
        <div>
          <h3 className="panel-title">
            Coefficient Matrix (A)
            <span className="nav-badge">
              {matrix.length} × {cols}
            </span>
          </h3>
          <p className="panel-subtitle">Numbers multiplying each unknown variable.</p>
        </div>
      </div>

      <div className="matrix-scroll">
        <div className="matrix-bracket-wrap">
          <div
            className="matrix-grid"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(52px, auto))` }}
          >
            {matrix.map((row, r) =>
              row.map((val, c) => (
                <div
                  key={`${r}-${c}`}
                  className="matrix-cell-display"
                  style={{ minWidth: 52, padding: '7px 8px', fontSize: '0.84rem' }}
                >
                  {formatNumber(val, 4)}
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function gridsToEquationText(gridA, gridB) {
  const numRows = gridA.length;
  const numCols = gridA[0]?.length || 1;
  const varNames = getVariableNames(numCols);
  const lines = [];

  for (let i = 0; i < numRows; i++) {
    const coeffs = gridA[i].map((cell) => {
      const parsed = parseNumericInput(cell);
      return parsed.ok ? parsed.value : 0;
    });
    const rhsParsed = parseNumericInput(gridB[i]);
    const rhs = rhsParsed.ok ? rhsParsed.value : 0;
    lines.push(formatEquationRow(coeffs, rhs, varNames).replace(/−/g, '-'));
  }
  return lines.join('\n');
}

export default function LinearSolverModule({
  gridA,
  onChangeA,
  vectorB,
  onChangeB,
  savedMatrices = [],
  onRecordAttempt,
  onRecordHistory,
}) {
  const [method, setMethod] = useState('gauss-jordan');
  const [inputMode, setInputMode] = useState('matrix'); // 'matrix' | 'equations'
  const [equationText, setEquationText] = useState(() =>
    gridsToEquationText(gridA, vectorB)
  );
  const [eqParseError, setEqParseError] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [cellErrorsA, setCellErrorsA] = useState({});
  const [cellErrorsB, setCellErrorsB] = useState({});
  const [isDirty, setIsDirty] = useState(false);

  const [solution, setSolution] = useState(() => {
    const vA = validateMatrixGrid(gridA, 'Coefficient Matrix A');
    const vB = validateMatrixGrid(
      vectorB.map((v) => [v]),
      'Constants Vector b'
    );
    if (!vA.ok || !vB.ok) return null;
    return solveLinearSystem(
      vA.matrix,
      vB.matrix.map((r) => r[0]),
      'gauss-jordan'
    );
  });

  const numEqs = gridA.length;
  const numVars = gridA[0]?.length || 2;
  const varNames = useMemo(() => getVariableNames(numVars), [numVars]);

  const runSolve = (targetA, targetB, targetMethod) => {
    const vA = validateMatrixGrid(targetA, 'Coefficient Matrix A');
    const vB = validateMatrixGrid(
      targetB.map((v) => [v]),
      'Constants Vector b'
    );

    setCellErrorsA(vA.cellErrors || {});
    const bErrs = {};
    if (vB.cellErrors) {
      Object.entries(vB.cellErrors).forEach(([k, msg]) => {
        const rowIdx = k.split('-')[0];
        bErrs[rowIdx] = msg;
      });
    }
    setCellErrorsB(bErrs);

    if (!vA.ok) {
      setValidationError(vA.error);
      setSolution(null);
      return;
    }
    if (!vB.ok) {
      setValidationError(vB.error);
      setSolution(null);
      return;
    }

    setValidationError(null);
    const res = solveLinearSystem(
      vA.matrix,
      vB.matrix.map((r) => r[0]),
      targetMethod
    );
    if (!res.ok) {
      setValidationError(res.error);
      setSolution(null);
      return;
    }
    setSolution(res);
    setIsDirty(false);
    return res;
  };

  const handleMethodChange = (nextMethod) => {
    setMethod(nextMethod);
    if (solution) {
      runSolve(gridA, vectorB, nextMethod);
    }
  };

  const handleResize = (nextEqs, nextVars) => {
    const nextA = resizeGrid(gridA, nextEqs, nextVars, '0');
    const nextB = Array.from({ length: nextEqs }, (_, i) =>
      vectorB[i] !== undefined ? String(vectorB[i]) : '0'
    );
    onChangeA(nextA);
    onChangeB(nextB);
    setEquationText(gridsToEquationText(nextA, nextB));
    setCellErrorsA({});
    setCellErrorsB({});
    setValidationError(null);
    setIsDirty(true);
  };

  const handleCellAChange = (r, c, value) => {
    const nextA = gridA.map((row, ri) =>
      ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row
    );
    onChangeA(nextA);
    setIsDirty(true);
  };

  const handleCellBChange = (r, value) => {
    const nextB = vectorB.map((val, ri) => (ri === r ? value : val));
    onChangeB(nextB);
    setIsDirty(true);
  };

  const handleLoadSample = (sample) => {
    const copyA = sample.A.map((r) => [...r]);
    const copyB = [...sample.b];
    onChangeA(copyA);
    onChangeB(copyB);
    setEquationText(gridsToEquationText(copyA, copyB));
    setEqParseError(null);
    runSolve(copyA, copyB, method);
  };

  const handleLoadSavedMatrix = (e) => {
    const id = e.target.value;
    if (!id) return;
    const found = savedMatrices.find((m) => m.id === id);
    if (found) {
      const copyA = found.grid.map((r) => [...r]);
      const nextB = Array.from({ length: copyA.length }, (_, i) =>
        vectorB[i] !== undefined ? String(vectorB[i]) : '0'
      );
      onChangeA(copyA);
      onChangeB(nextB);
      setEquationText(gridsToEquationText(copyA, nextB));
      setIsDirty(true);
    }
    e.target.value = '';
  };

  const handleCalculate = () => {
    if (inputMode === 'equations') {
      const parsed = parseLinearEquations(equationText);
      if (!parsed.ok) {
        setEqParseError(parsed.error);
        return;
      }
      setEqParseError(null);
      onChangeA(parsed.gridA);
      onChangeB(parsed.gridB);
      const res = runSolve(parsed.gridA, parsed.gridB, method);
      if (res?.ok && onRecordHistory) {
        onRecordHistory({
          operation: 'linear-solver',
          title: `Linear Solver (${res.statusLabel})`,
          gridA: parsed.gridA.map((r) => [...r]),
          vectorB: [...parsed.gridB],
          resultGrid: matrixToGrid(res.finalAugmented),
          steps: res.steps.map((s) => `${s.operation}: ${s.explanation}`),
        });
      }
      return;
    }

    setEqParseError(null);
    setEquationText(gridsToEquationText(gridA, vectorB));
    const res = runSolve(gridA, vectorB, method);
    if (res?.ok && onRecordHistory) {
      onRecordHistory({
        operation: 'linear-solver',
        title: `Linear Solver (${res.statusLabel})`,
        gridA: gridA.map((r) => [...r]),
        vectorB: [...vectorB],
        resultGrid: matrixToGrid(res.finalAugmented),
        steps: res.steps.map((s) => `${s.operation}: ${s.explanation}`),
      });
    }
  };

  const handleClear = () => {
    const emptyA = createGrid(numEqs, numVars, '0');
    const emptyB = Array.from({ length: numEqs }, () => '0');
    onChangeA(emptyA);
    onChangeB(emptyB);
    setEquationText('');
    setEqParseError(null);
    setValidationError(null);
    setCellErrorsA({});
    setCellErrorsB({});
    setSolution(null);
    setIsDirty(false);
  };

  const handleReset = () => {
    handleLoadSample(DEFAULT_SAMPLE);
  };

  const handleSwitchInputMode = (nextMode) => {
    if (nextMode === 'equations' && inputMode !== 'equations') {
      setEquationText(gridsToEquationText(gridA, vectorB));
      setEqParseError(null);
    } else if (nextMode === 'matrix' && inputMode !== 'matrix' && equationText.trim()) {
      const parsed = parseLinearEquations(equationText);
      if (parsed.ok) {
        onChangeA(parsed.gridA);
        onChangeB(parsed.gridB);
        setEqParseError(null);
      }
    }
    setInputMode(nextMode);
  };

  const liveEquations = useMemo(() => {
    return gridA.map((row, r) => {
      const coeffs = row.map((v) => {
        const res = parseNumericInput(v);
        return res.ok ? res.value : 0;
      });
      const bRes = parseNumericInput(vectorB[r]);
      return formatEquationRow(coeffs, bRes.ok ? bRes.value : 0, varNames);
    });
  }, [gridA, vectorB, varNames]);

  return (
    <div>
      <div className="compat-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div className="segmented" role="tablist" aria-label="Elimination method">
            <button
              type="button"
              role="tab"
              aria-selected={method === 'gauss-jordan'}
              className={method === 'gauss-jordan' ? 'active' : ''}
              onClick={() => handleMethodChange('gauss-jordan')}
            >
              Gauss-Jordan (RREF)
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={method === 'gaussian'}
              className={method === 'gaussian' ? 'active' : ''}
              onClick={() => handleMethodChange('gaussian')}
            >
              Gaussian (REF)
            </button>
          </div>

          <div className="dim-controls">
            <label className="dim-picker" aria-label="Number of equations">
              <span>Equations</span>
              <select
                value={numEqs}
                onChange={(e) => handleResize(Number(e.target.value), numVars)}
              >
                {DIM_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="dim-picker" aria-label="Number of variables">
              <span>Variables</span>
              <select
                value={numVars}
                onChange={(e) => handleResize(numEqs, Number(e.target.value))}
              >
                {DIM_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        <div className="chip-row">
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Examples:
          </span>
          {LINEAR_SOLVER_SAMPLES.map((s) => (
            <button key={s.label} type="button" className="chip" onClick={() => handleLoadSample(s)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="module-grid">
        {/* Left: Input Column */}
        <div className="inputs-stack">
          <div className="panel">
            <div className="panel-header">
              <div>
                <h3 className="panel-title">
                  Enter Linear System
                  <span className="nav-badge">
                    {numEqs} eq · {numVars} var
                  </span>
                </h3>
                <p className="panel-subtitle">
                  Enter coefficients &amp; constants manually, or type equations directly.
                </p>
              </div>

              <div className="segmented" role="tablist" aria-label="Input mode">
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'matrix'}
                  className={inputMode === 'matrix' ? 'active' : ''}
                  onClick={() => handleSwitchInputMode('matrix')}
                >
                  A &amp; b Grid
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={inputMode === 'equations'}
                  className={inputMode === 'equations' ? 'active' : ''}
                  onClick={() => handleSwitchInputMode('equations')}
                >
                  Equations
                </button>
              </div>
            </div>

            {inputMode === 'matrix' ? (
              <>
                <div className="chip-row" style={{ marginBottom: 12 }}>
                  <button
                    type="button"
                    className={`chip${numEqs === 2 && numVars === 2 ? ' active' : ''}`}
                    onClick={() => handleResize(2, 2)}
                  >
                    2 Variables
                  </button>
                  <button
                    type="button"
                    className={`chip${numEqs === 3 && numVars === 3 ? ' active' : ''}`}
                    onClick={() => handleResize(3, 3)}
                  >
                    3 Variables
                  </button>
                  <button
                    type="button"
                    className={`chip${numEqs === 4 && numVars === 4 ? ' active' : ''}`}
                    onClick={() => handleResize(4, 4)}
                  >
                    4 Variables
                  </button>
                  {savedMatrices.length > 0 && (
                    <label className="chip" style={{ cursor: 'pointer', paddingRight: 8 }}>
                      <FolderOpen size={13} />
                      <select
                        aria-label="Load saved matrix as Coefficient Matrix A"
                        defaultValue=""
                        onChange={handleLoadSavedMatrix}
                        style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'inherit',
                          fontSize: '0.76rem',
                          outline: 'none',
                          cursor: 'pointer',
                        }}
                      >
                        <option value="" style={{ background: '#0e1632' }}>
                          Load A from Saved...
                        </option>
                        {savedMatrices.map((m) => (
                          <option key={m.id} value={m.id} style={{ background: '#0e1632' }}>
                            {m.name} ({m.grid.length}×{m.grid[0].length})
                          </option>
                        ))}
                      </select>
                    </label>
                  )}
                </div>

                <div className="matrix-scroll">
                  <div className="matrix-bracket-wrap">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                      {/* Column variable headers */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                        {varNames.map((v) => (
                          <div
                            key={v}
                            style={{
                              width: 66,
                              textAlign: 'center',
                              fontFamily: 'var(--font-mono)',
                              fontSize: '0.76rem',
                              fontWeight: 700,
                              color: 'var(--purple-400)',
                            }}
                          >
                            {v}
                          </div>
                        ))}
                        <div style={{ width: 10 }} />
                        <div
                          style={{
                            width: 66,
                            textAlign: 'center',
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.76rem',
                            fontWeight: 700,
                            color: 'var(--cyan-400)',
                          }}
                        >
                          b
                        </div>
                      </div>

                      {gridA.map((row, r) => (
                        <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          {row.map((val, c) => {
                            const errKey = `${r}-${c}`;
                            const hasErr = Boolean(cellErrorsA[errKey]);
                            return (
                              <input
                                key={errKey}
                                type="text"
                                inputMode="text"
                                aria-label={`Coefficient row ${r + 1} variable ${varNames[c]}`}
                                title={hasErr ? cellErrorsA[errKey] : `a(${r + 1},${c + 1})`}
                                value={val}
                                onChange={(e) => handleCellAChange(r, c, e.target.value)}
                                className={`matrix-cell-input${hasErr ? ' invalid' : ''}`}
                              />
                            );
                          })}

                          <div
                            aria-hidden="true"
                            style={{
                              width: 2,
                              height: 36,
                              background: 'var(--cyan-400)',
                              opacity: 0.7,
                              borderRadius: 2,
                              margin: '0 1px',
                            }}
                          />

                          <input
                            type="text"
                            inputMode="text"
                            aria-label={`Constant b row ${r + 1}`}
                            title={cellErrorsB[String(r)] || `b(${r + 1})`}
                            value={vectorB[r] ?? '0'}
                            onChange={(e) => handleCellBChange(r, e.target.value)}
                            className={`matrix-cell-input${
                              cellErrorsB[String(r)] ? ' invalid' : ''
                            }`}
                            style={{ borderColor: cellErrorsB[String(r)] ? undefined : 'rgba(34, 211, 238, 0.35)' }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <div>
                <textarea
                  aria-label="Linear equations input"
                  rows={Math.max(4, numEqs + 1)}
                  value={equationText}
                  onChange={(e) => {
                    setEquationText(e.target.value);
                    setIsDirty(true);
                  }}
                  placeholder={'2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3'}
                  style={{
                    width: '100%',
                    padding: '12px 14px',
                    borderRadius: 12,
                    border: '1px solid var(--border-mid)',
                    background: 'var(--bg-input)',
                    color: 'var(--text-primary)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.88rem',
                    lineHeight: 1.65,
                    resize: 'vertical',
                    outline: 'none',
                  }}
                />
                <p style={{ margin: '8px 0 0', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                  Enter one equation per line (e.g. <code>2x + y - z = 8</code> or{' '}
                  <code>x1 + 1/2 x2 = 4</code>), then click <strong>Calculate</strong>.
                </p>
              </div>
            )}

            <div className="chip-row" style={{ marginTop: 14 }}>
              <button type="button" className="btn btn-primary" onClick={handleCalculate}>
                <Play size={15} />
                Calculate
              </button>
              <button type="button" className="btn" onClick={handleClear}>
                <Eraser size={15} />
                Clear
              </button>
              <button type="button" className="btn" onClick={handleReset}>
                <RotateCcw size={15} />
                Reset
              </button>
            </div>

            {isDirty && (
              <div className="alert alert-purple" style={{ marginTop: 12 }}>
                <Info size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <span>Inputs changed. Click <strong>Calculate</strong> to update the solution.</span>
              </div>
            )}
          </div>

          {inputMode === 'matrix' && (
            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 8 }}>
                <h3 className="panel-title">System of Equations Preview</h3>
              </div>
              <div className="steps-list">
                {liveEquations.map((eq, idx) => (
                  <div key={idx} className="step-row">
                    <span className="step-num">E{idx + 1}</span>
                    <span style={{ color: 'var(--text-primary)' }}>{eq}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Right: Results Column */}
        <div className="results-stack">
          {eqParseError && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{eqParseError}</div>
            </div>
          )}

          {validationError && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{validationError}</div>
            </div>
          )}

          {!solution && !validationError && !eqParseError && (
            <div className="panel">
              <div className="alert alert-info">
                <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  Enter your coefficients and constants (or type your equations), then click{' '}
                  <strong>Calculate</strong> to solve step by step.
                </div>
              </div>
            </div>
          )}

          {solution && (
            <>
              {/* Final Solution Summary */}
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 12 }}>
                  <div>
                    <h3 className="panel-title">Solution Result</h3>
                    <p className="panel-subtitle">
                      Method:{' '}
                      {solution.method === 'gauss-jordan'
                        ? 'Gauss-Jordan Elimination (RREF)'
                        : 'Gaussian Elimination (REF + Back-Substitution)'}
                    </p>
                  </div>
                  <span
                    className={`tone-badge ${
                      solution.status === 'unique'
                        ? 'tone-emerald'
                        : solution.status === 'infinite'
                          ? 'tone-purple'
                          : 'tone-rose'
                    }`}
                  >
                    {solution.statusLabel}
                  </span>
                </div>

                {solution.status === 'unique' && (
                  <>
                    <div className="stat-grid" style={{ marginBottom: 12 }}>
                      {solution.solutionVector.map((val, idx) => (
                        <div key={idx} className="stat-card">
                          <div className="stat-label">Variable {solution.varNames[idx]}</div>
                          <div className="stat-value cyan">
                            {solution.varNames[idx]} = {formatNumber(val, 4)}
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="alert alert-success" style={{ marginBottom: 12 }}>
                      <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <strong>Unique Solution Found:</strong> ({solution.varNames.join(', ')}) = (
                        {solution.solutionVector.map((v) => formatNumber(v, 4)).join(', ')}).
                        Verification check: max |Ax − b| = {solution.maxResidual.toExponential(2)}.
                      </div>
                    </div>
                  </>
                )}

                {solution.status === 'infinite' && (
                  <>
                    <div className="steps-list" style={{ marginBottom: 12 }}>
                      {solution.parametricVariables.map((item, idx) => (
                        <div key={idx} className="step-row">
                          <span className="step-num">{item.name}</span>
                          <span style={{ color: 'var(--text-primary)' }}>
                            <strong>{item.name}</strong> = {item.expression}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="alert alert-purple" style={{ marginBottom: 12 }}>
                      <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                      <div>
                        <strong>Infinitely Many Solutions:</strong> Setting{' '}
                        {solution.paramNames.map((p) => `${p} = 0`).join(', ')} gives one example
                        solution: ({solution.varNames.join(', ')}) = (
                        {solution.particularSolution.map((v) => formatNumber(v, 4)).join(', ')}).
                      </div>
                    </div>
                  </>
                )}

                {solution.status === 'inconsistent' && (
                  <div className="alert alert-error" style={{ marginBottom: 12 }}>
                    <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>Inconsistent System — No Solution Exists:</strong> Row{' '}
                      {solution.contradictionRow} simplifies to{' '}
                      <code>0 = {formatNumber(solution.contradictionValue, 4)}</code>, which cannot
                      be true.
                    </div>
                  </div>
                )}

                <div className="stat-grid" style={{ marginBottom: 12 }}>
                  <div className="stat-card">
                    <div className="stat-label">rank(A)</div>
                    <div className="stat-value purple">{solution.rankA}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">rank([A | b])</div>
                    <div className="stat-value cyan">{solution.rankAug}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Unknowns (n)</div>
                    <div className="stat-value">{solution.n}</div>
                  </div>
                </div>

                <div className="alert alert-info">
                  <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>{solution.explanation}</div>
                </div>
              </div>

              {/* Coefficient & Initial Augmented Matrices */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                <CoefficientMatrixView matrix={solution.coeffMatrix} />
                <AugmentedMatrixView
                  title="Augmented Matrix [A | b]"
                  subtitle="Coefficients on the left, constants on the right."
                  matrix={solution.initialAugmented}
                />
              </div>

              {/* Step-by-Step Row Operations */}
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="panel-title">
                      Step-by-Step Row Operations
                      <span className="nav-badge">{solution.steps.length} steps</span>
                    </h3>
                    <p className="panel-subtitle">
                      Watch how each elementary row operation simplifies [A | b].
                    </p>
                  </div>
                </div>

                {solution.steps.length === 0 ? (
                  <div className="alert alert-info">
                    <Info size={16} style={{ flexShrink: 0 }} />
                    <span>The augmented matrix is already in reduced form—no row operations needed.</span>
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {solution.steps.map((st) => (
                      <div
                        key={st.step}
                        style={{
                          padding: '12px 14px',
                          borderRadius: 12,
                          background: 'rgba(7, 11, 26, 0.72)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: 10,
                            flexWrap: 'wrap',
                            marginBottom: 6,
                          }}
                        >
                          <span className="step-num">{st.step}</span>
                          <span
                            style={{
                              fontFamily: 'var(--font-mono)',
                              fontWeight: 700,
                              fontSize: '0.86rem',
                              color: 'var(--cyan-400)',
                            }}
                          >
                            {st.operation}
                          </span>
                        </div>
                        <p
                          style={{
                            margin: '0 0 10px',
                            fontSize: '0.8rem',
                            color: 'var(--text-secondary)',
                          }}
                        >
                          {st.explanation}
                        </p>

                        <div className="matrix-scroll">
                          <div className="matrix-bracket-wrap">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                              {st.matrix.map((row, ri) => (
                                <div key={ri} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                                  {row.slice(0, solution.n).map((val, ci) => (
                                    <div
                                      key={ci}
                                      className="matrix-cell-display"
                                      style={{
                                        minWidth: 46,
                                        padding: '5px 7px',
                                        fontSize: '0.78rem',
                                      }}
                                    >
                                      {formatNumber(val, 3)}
                                    </div>
                                  ))}
                                  <div
                                    aria-hidden="true"
                                    style={{
                                      width: 2,
                                      alignSelf: 'stretch',
                                      background: 'var(--cyan-400)',
                                      opacity: 0.65,
                                      margin: '1px 3px',
                                    }}
                                  />
                                  <div
                                    className="matrix-cell-display"
                                    style={{
                                      minWidth: 46,
                                      padding: '5px 7px',
                                      fontSize: '0.78rem',
                                      background: 'rgba(34, 211, 238, 0.08)',
                                    }}
                                  >
                                    {formatNumber(row[solution.n], 3)}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {solution.backSubSteps.length > 0 && (
                  <div style={{ marginTop: 14 }}>
                    <h4 style={{ margin: '0 0 8px', fontSize: '0.9rem', color: 'var(--purple-400)' }}>
                      Back-Substitution Steps
                    </h4>
                    <div className="steps-list">
                      {solution.backSubSteps.map((bs, idx) => (
                        <div key={idx} className="step-row">
                          <span className="step-num">{idx + 1}</span>
                          <span style={{ color: 'var(--text-primary)' }}>{bs}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <AugmentedMatrixView
                title={
                  solution.method === 'gauss-jordan'
                    ? 'Final Reduced Row Echelon Form (RREF)'
                    : 'Final Row Echelon Form (REF)'
                }
                subtitle="Resulting augmented matrix after all elimination steps."
                matrix={solution.finalAugmented}
              />
            </>
          )}
        </div>
      </div>

      <BeginnerCoach
        operation="linear-solver"
        activeStepSummary={
          solution
            ? `${solution.statusLabel} — rank(A) = ${solution.rankA}, rank([A|b]) = ${solution.rankAug}`
            : null
        }
        onRecordAttempt={onRecordAttempt}
      />
    </div>
  );
}
