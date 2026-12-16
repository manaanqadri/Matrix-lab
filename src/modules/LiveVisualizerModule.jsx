import React, { useEffect, useMemo, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  SkipBack,
  SkipForward,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import {
  validateMatrixGrid,
  addOrSubtractMatrices,
  multiplyMatrices,
  transposeMatrix,
  resizeGrid,
  formatNumber,
} from '../engine/matrixMath';

export default function LiveVisualizerModule({ savedMatrices = [] }) {
  const [operation, setOperation] = useState('multiply'); // 'add' | 'subtract' | 'multiply' | 'transpose'
  const [gridA, setGridA] = useState([
    ['1', '2'],
    ['3', '4'],
  ]);
  const [gridB, setGridB] = useState([
    ['2', '0'],
    ['1', '5'],
  ]);
  const [stepIdx, setStepIdx] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(1100);

  const needsB = operation !== 'transpose';
  const valA = useMemo(() => validateMatrixGrid(gridA, 'Matrix A'), [gridA]);
  const valB = useMemo(() => (needsB ? validateMatrixGrid(gridB, 'Matrix B') : { ok: true }), [gridB, needsB]);

  // Build ordered animation frames from real calculations
  const frames = useMemo(() => {
    if (!valA.ok || !valB.ok) return { ok: false, error: valA.error || valB.error };

    const A = valA.matrix;
    const B = valB.matrix;

    if (operation === 'add' || operation === 'subtract') {
      const res = addOrSubtractMatrices(A, B, operation);
      if (!res.ok) return { ok: false, error: res.error };
      const list = [];
      for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < A[0].length; j++) {
          list.push({
            targetRow: i,
            targetCol: j,
            highlightCellsA: [[i, j]],
            highlightCellsB: [[i, j]],
            value: res.result[i][j],
            formula: `C[${i + 1},${j + 1}] = ${formatNumber(A[i][j])} ${operation === 'add' ? '+' : '−'} ${formatNumber(B[i][j])} = ${formatNumber(res.result[i][j])}`,
          });
        }
      }
      return { ok: true, result: res.result, frames: list };
    }

    if (operation === 'multiply') {
      const res = multiplyMatrices(A, B);
      if (!res.ok) return { ok: false, error: res.error };
      const list = [];
      for (let i = 0; i < A.length; i++) {
        for (let j = 0; j < B[0].length; j++) {
          const cellsA = A[0].map((_, k) => [i, k]);
          const cellsB = B.map((_, k) => [k, j]);
          const dot = res.dotProducts[i][j];
          list.push({
            targetRow: i,
            targetCol: j,
            highlightRowA: i,
            highlightColB: j,
            highlightCellsA: cellsA,
            highlightCellsB: cellsB,
            value: res.result[i][j],
            formula: `C[${i + 1},${j + 1}] = ${dot.formula} = ${formatNumber(dot.value)}`,
          });
        }
      }
      return { ok: true, result: res.result, frames: list };
    }

    // Transpose
    const res = transposeMatrix(A);
    const list = [];
    for (let i = 0; i < res.result.length; i++) {
      for (let j = 0; j < res.result[0].length; j++) {
        list.push({
          targetRow: i,
          targetCol: j,
          highlightCellsA: [[j, i]],
          highlightCellsB: [],
          value: res.result[i][j],
          formula: `(Aᵀ)[${i + 1},${j + 1}] ← moves from A[${j + 1},${i + 1}] = ${formatNumber(res.result[i][j])}`,
        });
      }
    }
    return { ok: true, result: res.result, frames: list };
  }, [operation, valA, valB]);

  const totalFrames = frames.ok ? frames.frames.length : 0;
  const clampedIdx = totalFrames > 0 ? Math.min(stepIdx, totalFrames - 1) : 0;
  const activeFrame = frames.ok ? frames.frames[clampedIdx] : null;

  useEffect(() => {
    if (!playing || !frames.ok || totalFrames === 0) return;
    const timer = setInterval(() => {
      setStepIdx((prev) => {
        if (prev >= totalFrames - 1) {
          setPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, speedMs);
    return () => clearInterval(timer);
  }, [playing, frames.ok, totalFrames, speedMs]);

  const handleOpChange = (nextOp) => {
    setPlaying(false);
    setStepIdx(0);
    setOperation(nextOp);
    if (nextOp === 'add' || nextOp === 'subtract') {
      setGridB((prev) => resizeGrid(prev, gridA.length, gridA[0].length, '1'));
    } else if (nextOp === 'multiply') {
      setGridB((prev) => resizeGrid(prev, gridA[0].length, Math.max(2, prev[0]?.length || 2), '1'));
    }
  };

  return (
    <div>
      <div className="compat-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <div className="segmented" role="tablist" aria-label="Visualizer operation">
            {[
              { id: 'add', label: 'Addition' },
              { id: 'subtract', label: 'Subtraction' },
              { id: 'multiply', label: 'Multiplication' },
              { id: 'transpose', label: 'Transpose' },
            ].map((op) => (
              <button
                key={op.id}
                type="button"
                role="tab"
                aria-selected={operation === op.id}
                className={operation === op.id ? 'active' : ''}
                onClick={() => handleOpChange(op.id)}
              >
                {op.label}
              </button>
            ))}
          </div>
        </div>

        <div className="chip-row">
          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={!frames.ok}
            onClick={() => {
              if (clampedIdx >= totalFrames - 1) setStepIdx(0);
              setPlaying((p) => !p);
            }}
          >
            {playing ? <Pause size={14} /> : <Play size={14} />}
            {playing ? 'Pause' : 'Play'}
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={!frames.ok || clampedIdx === 0}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
          >
            <SkipBack size={14} /> Step Back
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={!frames.ok || clampedIdx >= totalFrames - 1}
            onClick={() => {
              setPlaying(false);
              setStepIdx((i) => Math.min(totalFrames - 1, i + 1));
            }}
          >
            Step Forward <SkipForward size={14} />
          </button>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setPlaying(false);
              setStepIdx(0);
            }}
          >
            <RotateCcw size={14} /> Reset
          </button>
          <label className="dim-picker" aria-label="Animation speed">
            <span>Speed</span>
            <select value={speedMs} onChange={(e) => setSpeedMs(Number(e.target.value))}>
              <option value={1700}>Slow</option>
              <option value={1100}>Normal</option>
              <option value={550}>Fast</option>
            </select>
          </label>
        </div>
      </div>

      <div className="module-grid">
        <div className="inputs-stack">
          <MatrixEditor
            title="Matrix A"
            grid={gridA}
            onChange={(g) => {
              setGridA(g);
              setPlaying(false);
              setStepIdx(0);
            }}
            highlightedRow={activeFrame?.highlightRowA ?? null}
            cellErrors={valA.cellErrors}
            savedMatrices={savedMatrices}
          />

          {needsB && (
            <MatrixEditor
              title="Matrix B"
              grid={gridB}
              onChange={(g) => {
                setGridB(g);
                setPlaying(false);
                setStepIdx(0);
              }}
              highlightedCol={activeFrame?.highlightColB ?? null}
              cellErrors={valB.cellErrors}
              savedMatrices={savedMatrices}
            />
          )}
        </div>

        <div className="results-stack">
          {!frames.ok ? (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{frames.error}</div>
            </div>
          ) : (
            <>
              {/* Active Animated Calculation Banner */}
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="panel-title">
                      Live Animated Step {clampedIdx + 1} of {totalFrames}
                    </h3>
                    <p className="panel-subtitle">
                      Highlighted cells show which numbers are currently moving into the result.
                    </p>
                  </div>
                  <span className="tone-badge tone-cyan">
                    Target C[{activeFrame.targetRow + 1}, {activeFrame.targetCol + 1}]
                  </span>
                </div>

                <div className="alert alert-purple" style={{ marginBottom: 14 }}>
                  <Sparkles size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.9rem', fontWeight: 700 }}>
                    {activeFrame.formula}
                  </div>
                </div>

                {/* Side-by-side animated flow */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    gap: 14,
                  }}
                >
                  <div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      Matrix A
                    </div>
                    <div className="matrix-bracket-wrap">
                      <div
                        className="matrix-grid"
                        style={{ gridTemplateColumns: `repeat(${valA.matrix[0].length}, minmax(44px, auto))` }}
                      >
                        {valA.matrix.map((row, r) =>
                          row.map((val, c) => {
                            const isHot = activeFrame.highlightCellsA.some(
                              ([hr, hc]) => hr === r && hc === c
                            );
                            return (
                              <div
                                key={`${r}-${c}`}
                                className="matrix-cell-display"
                                style={{
                                  minWidth: 44,
                                  padding: '7px 8px',
                                  transform: isHot ? 'scale(1.08)' : undefined,
                                  borderColor: isHot ? 'var(--cyan-400)' : undefined,
                                  background: isHot ? 'rgba(34, 211, 238, 0.22)' : undefined,
                                }}
                              >
                                {formatNumber(val, 2)}
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>

                  {needsB && (
                    <>
                      <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--purple-400)' }}>
                        {operation === 'add' ? '+' : operation === 'subtract' ? '−' : '×'}
                      </span>
                      <div>
                        <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                          Matrix B
                        </div>
                        <div className="matrix-bracket-wrap">
                          <div
                            className="matrix-grid"
                            style={{ gridTemplateColumns: `repeat(${valB.matrix[0].length}, minmax(44px, auto))` }}
                          >
                            {valB.matrix.map((row, r) =>
                              row.map((val, c) => {
                                const isHot = activeFrame.highlightCellsB.some(
                                  ([hr, hc]) => hr === r && hc === c
                                );
                                return (
                                  <div
                                    key={`${r}-${c}`}
                                    className="matrix-cell-display"
                                    style={{
                                      minWidth: 44,
                                      padding: '7px 8px',
                                      transform: isHot ? 'scale(1.08)' : undefined,
                                      borderColor: isHot ? 'var(--purple-400)' : undefined,
                                      background: isHot ? 'rgba(168, 85, 247, 0.25)' : undefined,
                                    }}
                                  >
                                    {formatNumber(val, 2)}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                      </div>
                    </>
                  )}

                  <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--emerald-400)' }}>
                    {operation === 'transpose' ? '→ Aᵀ' : '='}
                  </span>

                  <div>
                    <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      {operation === 'transpose' ? 'Transposed Aᵀ' : 'Result C'}
                    </div>
                    <div className="matrix-bracket-wrap">
                      <div
                        className="matrix-grid"
                        style={{ gridTemplateColumns: `repeat(${frames.result[0].length}, minmax(48px, auto))` }}
                      >
                        {frames.result.map((row, r) =>
                          row.map((val, c) => {
                            const linearIdx = r * frames.result[0].length + c;
                            const isCurrent =
                              activeFrame.targetRow === r && activeFrame.targetCol === c;
                            const isDone = linearIdx <= clampedIdx;
                            return (
                              <button
                                key={`${r}-${c}`}
                                type="button"
                                onClick={() => {
                                  setPlaying(false);
                                  setStepIdx(linearIdx);
                                }}
                                className={`matrix-cell-display interactive${isCurrent ? ' selected' : ''}`}
                                style={{
                                  minWidth: 48,
                                  padding: '7px 8px',
                                  opacity: isDone ? 1 : 0.35,
                                  borderColor: isCurrent
                                    ? 'var(--emerald-400)'
                                    : isDone
                                      ? 'rgba(52, 211, 153, 0.38)'
                                      : undefined,
                                  background: isCurrent
                                    ? 'rgba(52, 211, 153, 0.25)'
                                    : undefined,
                                }}
                              >
                                {isDone ? formatNumber(val, 2) : '?'}
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
