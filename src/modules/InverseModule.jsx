import React, { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Info, ChevronDown, ChevronUp } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import {
  validateMatrixGrid,
  calculateInverse,
  formatNumber,
} from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.inverse[0];

export default function InverseModule({ grid, onChangeGrid, savedMatrices, onSaveMatrix }) {
  const [showCheck, setShowCheck] = useState(false);

  const validation = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);
  const result = useMemo(() => {
    if (!validation.ok) return null;
    return calculateInverse(validation.matrix);
  }, [validation]);

  const handleSelectSample = (sample) => {
    onChangeGrid(sample.grid.map((r) => [...r]));
  };

  const handleReset = () => {
    onChangeGrid(DEFAULT_SAMPLE.grid.map((r) => [...r]));
  };

  return (
    <div className="module-grid">
      <div className="inputs-stack">
        <MatrixEditor
          title="Square Matrix A"
          subtitle="Computes A⁻¹ via Math.js and verifies A · A⁻¹ = I."
          grid={grid}
          onChange={onChangeGrid}
          onReset={handleReset}
          squareOnly
          cellErrors={validation.cellErrors}
          savedMatrices={savedMatrices}
          samples={SINGLE_MATRIX_SAMPLES.inverse}
          onSelectSample={handleSelectSample}
        />
      </div>

      <div className="results-stack">
        {!validation.ok && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{validation.error}</div>
          </div>
        )}

        {validation.ok && result && !result.ok && (
          <div className="panel">
            <div className="alert alert-error" style={{ marginBottom: 12 }}>
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Inverse Does Not Exist</strong>
                <div style={{ marginTop: 4 }}>{result.error}</div>
              </div>
            </div>
            {result.explanation && (
              <div className="alert alert-info">
                <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>{result.explanation}</div>
              </div>
            )}
          </div>
        )}

        {result?.ok && (
          <>
            <MatrixDisplay
              title="Inverse Matrix (A⁻¹)"
              subtitle={`det(A) = ${formatNumber(result.determinant, 5)} • Verified against Identity`}
              matrix={result.result}
              decimals={4}
              onSaveToLibrary={(g) => onSaveMatrix('Inverse A⁻¹', g)}
            />

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <h3 className="panel-title">Invertibility & Verification</h3>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setShowCheck((v) => !v)}
                >
                  {showCheck ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  {showCheck ? 'Hide' : 'Inspect'} A · A⁻¹
                </button>
              </div>

              <div className="stat-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card">
                  <div className="stat-label">det(A)</div>
                  <div className="stat-value cyan">{formatNumber(result.determinant, 5)}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Max Error ‖AA⁻¹ − I‖</div>
                  <div className="stat-value emerald">{result.maxResidual.toExponential(2)}</div>
                </div>
              </div>

              <div className="alert alert-success" style={{ marginBottom: 12 }}>
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>{result.explanation}</div>
              </div>

              {showCheck && (
                <div style={{ marginBottom: 14 }}>
                  <MatrixDisplay
                    title="Verification Product (A · A⁻¹)"
                    matrix={result.productCheck}
                    decimals={4}
                    compact
                  />
                </div>
              )}

              {result.steps.length > 0 && (
                <>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: 8, color: 'var(--text-secondary)' }}>
                    Gauss-Jordan Elimination Steps [A | I] → [I | A⁻¹]
                  </div>
                  <ol className="steps-list">
                    {result.steps.map((s, idx) => (
                      <li key={idx} className="step-row">
                        <span className="step-num">{idx + 1}</span>
                        <span>{s}</span>
                      </li>
                    ))}
                    {result.totalSteps > result.steps.length && (
                      <li className="step-row">
                        <span className="step-num">…</span>
                        <span>
                          Plus {result.totalSteps - result.steps.length} additional elimination steps.
                        </span>
                      </li>
                    )}
                  </ol>
                </>
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
