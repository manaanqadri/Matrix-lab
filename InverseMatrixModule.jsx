import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Eraser,
  RotateCcw,
  Info,
  History,
} from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import BeginnerCoach from '../components/BeginnerCoach';
import {
  validateMatrixGrid,
  calculateInverse,
  createGrid,
  formatNumber,
  matrixToGrid,
} from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.inverse[0];

export default function InverseMatrixModule({
  grid,
  onChangeGrid,
  savedMatrices = [],
  onSaveMatrix,
  onRecordAttempt,
  onRecordHistory,
}) {
  const [lang, setLang] = useState('english'); // 'english' | 'hinglish'
  const [isCleared, setIsCleared] = useState(false);

  const validation = useMemo(() => {
    if (isCleared) return { ok: false, cleared: true, cellErrors: {} };
    return validateMatrixGrid(grid, 'Matrix A');
  }, [grid, isCleared]);

  const computation = useMemo(() => {
    if (!validation.ok) return null;
    return calculateInverse(validation.matrix);
  }, [validation]);

  const handleGridChange = (nextGrid) => {
    setIsCleared(false);
    onChangeGrid(nextGrid);
  };

  const handleSelectSample = (sample) => {
    setIsCleared(false);
    onChangeGrid(sample.grid.map((r) => [...r]));
  };

  const handleClear = () => {
    const n = grid.length || 2;
    setIsCleared(true);
    onChangeGrid(createGrid(n, n, ''));
  };

  const handleReset = () => {
    setIsCleared(false);
    onChangeGrid(DEFAULT_SAMPLE.grid.map((r) => [...r]));
  };

  return (
    <div>
      <div className="compat-banner">
        <div className="chip-row">
          <span className="tone-badge tone-purple">Inverse Matrix Calculator (A⁻¹)</span>
          <div className="segmented" role="tablist" aria-label="Explanation language">
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'english'}
              className={lang === 'english' ? 'active' : ''}
              onClick={() => setLang('english')}
            >
              Simple English
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'hinglish'}
              className={lang === 'hinglish' ? 'active' : ''}
              onClick={() => setLang('hinglish')}
            >
              Hinglish
            </button>
          </div>
        </div>

        <div className="chip-row">
          <button type="button" className="btn btn-sm" onClick={handleClear}>
            <Eraser size={14} /> Clear
          </button>
          <button type="button" className="btn btn-sm" onClick={handleReset}>
            <RotateCcw size={14} /> Reset
          </button>
          {computation?.ok && onRecordHistory && (
            <button
              type="button"
              className="btn btn-sm btn-cyan"
              onClick={() =>
                onRecordHistory({
                  operation: 'inverse',
                  title: `Matrix Inverse (${computation.n}×${computation.n})`,
                  gridA: grid.map((r) => [...r]),
                  resultGrid: matrixToGrid(computation.result),
                  steps:
                    computation.gaussSteps.length > 0
                      ? computation.gaussSteps.map((s) => `${s.operation}: ${s.english}`)
                      : computation.formulaSteps.map((s) => s.english),
                })
              }
            >
              <History size={14} /> Save to Time Machine
            </button>
          )}
        </div>
      </div>

      <div className="module-grid">
        {/* Left: Input Square Matrix + Formula Card */}
        <div className="inputs-stack">
          <MatrixEditor
            title="Square Matrix A"
            subtitle="Choose any square size (1×1 to 8×8) and enter numbers to find A⁻¹."
            squareOnly
            grid={grid}
            onChange={handleGridChange}
            onReset={handleReset}
            cellErrors={validation.cellErrors || {}}
            savedMatrices={savedMatrices}
            samples={SINGLE_MATRIX_SAMPLES.inverse}
            onSelectSample={handleSelectSample}
          />

          <div className="panel">
            <div className="panel-header" style={{ marginBottom: 10 }}>
              <h3 className="panel-title">Inverse Matrix Formula</h3>
            </div>
            <div
              style={{
                padding: '10px 12px',
                borderRadius: 10,
                background: 'rgba(139, 92, 246, 0.12)',
                border: '1px solid var(--border-mid)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.86rem',
                marginBottom: 10,
              }}
            >
              A⁻¹ = (1 / det(A)) · adj(A) &nbsp;|&nbsp; 2×2: (1 / (ad − bc)) · [[d, −b], [−c, a]]
            </div>
            <div className="alert alert-info">
              <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                {lang === 'hinglish'
                  ? 'Inverse matrix A⁻¹ woh matrix hai jisse A se multiply karne par Identity matrix I milta hai (A · A⁻¹ = I). Iske liye det(A) ≠ 0 hona zaroori hai.'
                  : 'The inverse A⁻¹ is the unique matrix that undoes A so that A · A⁻¹ = I. It exists if and only if det(A) ≠ 0.'}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Results, Determinant, Existence, Side-by-Side & Steps */}
        <div className="results-stack">
          {isCleared && (
            <div className="panel">
              <div className="alert alert-info">
                <Info size={18} style={{ flexShrink: 0 }} />
                <div>
                  Matrix cleared. Enter numbers in every cell, choose a sample preset, or click{' '}
                  <strong>Reset</strong> to compute the inverse.
                </div>
              </div>
            </div>
          )}

          {!isCleared && !validation.ok && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{validation.error}</div>
            </div>
          )}

          {computation && computation.singular && (
            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <h3 className="panel-title">Inverse Does Not Exist</h3>
                <span className="tone-badge tone-rose">det(A) = 0 (Singular)</span>
              </div>

              <div className="stat-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card">
                  <div className="stat-label">Determinant det(A)</div>
                  <div className="stat-value rose">{formatNumber(computation.determinant, 4)}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Invertible?</div>
                  <div className="stat-value rose">No (Singular)</div>
                </div>
              </div>

              <div className="alert alert-error" style={{ marginBottom: 12 }}>
                <AlertTriangle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Inverse Does Not Exist:</strong> {computation.error}
                </div>
              </div>

              <div className="alert alert-info">
                <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  {lang === 'hinglish'
                    ? computation.explanationHinglish
                    : computation.explanationEnglish}
                </div>
              </div>
            </div>
          )}

          {computation?.ok && (
            <>
              {/* Determinant & Existence Summary */}
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="panel-title">Determinant &amp; Invertibility Check</h3>
                    <p className="panel-subtitle">
                      Checking whether det(A) ≠ 0 before computing A⁻¹.
                    </p>
                  </div>
                  <span className="tone-badge tone-emerald">Inverse Exists ✓</span>
                </div>

                <div className="stat-grid" style={{ marginBottom: 12 }}>
                  <div className="stat-card">
                    <div className="stat-label">Determinant det(A)</div>
                    <div className="stat-value cyan">{formatNumber(computation.determinant, 4)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Size</div>
                    <div className="stat-value purple">
                      {computation.n} × {computation.n}
                    </div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">Verification |A·A⁻¹ − I|</div>
                    <div className="stat-value emerald">{computation.maxResidual.toExponential(1)}</div>
                  </div>
                </div>

                <div className="alert alert-success">
                  <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    {lang === 'hinglish'
                      ? computation.explanationHinglish
                      : computation.explanationEnglish}
                  </div>
                </div>
              </div>

              {/* Side-by-Side Original Matrix A and Inverse Matrix A^-1 */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                  gap: 14,
                }}
              >
                <MatrixDisplay
                  title="Original Matrix (A)"
                  matrix={validation.matrix}
                  compact
                />
                <MatrixDisplay
                  title="Inverse Matrix (A⁻¹)"
                  matrix={computation.result}
                  compact
                  onSaveToLibrary={
                    onSaveMatrix ? (g) => onSaveMatrix(`Inverse A⁻¹ (${computation.n}×${computation.n})`, g) : null
                  }
                />
              </div>

              {/* Complete Step-by-Step Calculation */}
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="panel-title">Step-by-Step Calculation</h3>
                    <p className="panel-subtitle">
                      {computation.formulaSteps.length > 0
                        ? 'Formula derivation and Gauss-Jordan [A | I] → [I | A⁻¹] row steps.'
                        : 'Gauss-Jordan elimination reducing [A | I] into [I | A⁻¹].'}
                    </p>
                  </div>
                </div>

                {computation.formulaSteps.length > 0 && (
                  <div className="steps-list" style={{ marginBottom: 14 }}>
                    {computation.formulaSteps.map((st, idx) => (
                      <div key={idx} className="step-row">
                        <span className="step-num">{idx + 1}</span>
                        <span>{lang === 'hinglish' ? st.hinglish : st.english}</span>
                      </div>
                    ))}
                  </div>
                )}

                {computation.gaussSteps.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--cyan-400)' }}>
                      Gauss-Jordan Row Operations ([A | I] → [I | A⁻¹]):
                    </div>
                    {computation.gaussSteps.map((st) => (
                      <div
                        key={st.step}
                        style={{
                          padding: '10px 12px',
                          borderRadius: 12,
                          background: 'rgba(7, 11, 26, 0.72)',
                          border: '1px solid var(--border-subtle)',
                        }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4, flexWrap: 'wrap' }}>
                          <span className="step-num">{st.step}</span>
                          <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, color: 'var(--cyan-400)' }}>
                            {st.operation}
                          </span>
                        </div>
                        <p style={{ margin: '0 0 8px', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                          {lang === 'hinglish' ? st.hinglish : st.english}
                        </p>
                        <div className="matrix-scroll">
                          <div className="matrix-bracket-wrap">
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              {st.matrix.map((row, ri) => (
                                <div key={ri} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                                  {row.slice(0, computation.n).map((val, ci) => (
                                    <div
                                      key={ci}
                                      className="matrix-cell-display"
                                      style={{ minWidth: 44, padding: '4px 6px', fontSize: '0.76rem' }}
                                    >
                                      {formatNumber(val, 2)}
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
                                  {row.slice(computation.n).map((val, ci) => (
                                    <div
                                      key={ci}
                                      className="matrix-cell-display"
                                      style={{
                                        minWidth: 44,
                                        padding: '4px 6px',
                                        fontSize: '0.76rem',
                                        background: 'rgba(34, 211, 238, 0.08)',
                                      }}
                                    >
                                      {formatNumber(val, 2)}
                                    </div>
                                  ))}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <BeginnerCoach
        operation="inverse"
        activeStepSummary={
          computation?.ok
            ? `det(A) = ${formatNumber(computation.determinant)} ≠ 0 → A⁻¹ computed and verified (A·A⁻¹ = I)`
            : computation?.singular
              ? `det(A) = 0 → Inverse does not exist`
              : null
        }
        onRecordAttempt={onRecordAttempt}
      />
    </div>
  );
}
