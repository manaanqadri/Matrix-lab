import React, { useMemo, useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import { Transform2DVisualizer } from '../components/Visualizations';
import {
  parseNumericInput,
  validateMatrixGrid,
  scalarMultiplyMatrix,
  formatNumber,
} from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.scalar[0];
const QUICK_SCALARS = ['-2', '-1', '0', '0.5', '2', '3', '10'];

export default function ScalarModule({ grid, onChangeGrid, savedMatrices, onSaveMatrix }) {
  const [scalarInput, setScalarInput] = useState(DEFAULT_SAMPLE.scalar);

  const scalarVal = useMemo(() => parseNumericInput(scalarInput), [scalarInput]);
  const matrixVal = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);

  const computation = useMemo(() => {
    if (!scalarVal.ok || !matrixVal.ok) return null;
    return scalarMultiplyMatrix(scalarVal.value, matrixVal.matrix);
  }, [scalarVal, matrixVal]);

  const handleSelectSample = (sample) => {
    setScalarInput(sample.scalar);
    onChangeGrid(sample.grid.map((r) => [...r]));
  };

  const handleReset = () => {
    setScalarInput(DEFAULT_SAMPLE.scalar);
    onChangeGrid(DEFAULT_SAMPLE.grid.map((r) => [...r]));
  };

  return (
    <div className="module-grid">
      <div className="inputs-stack">
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="panel-title">Scalar Multiplier (k)</h3>
              <p className="panel-subtitle">
                Enter any real number or expression (e.g. <code>-2</code>, <code>1/2</code>, <code>sqrt(2)</code>).
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 12 }}>
            <span style={{ fontFamily: 'var(--font-mono)', fontWeight: 700, fontSize: '1.05rem', color: 'var(--purple-400)' }}>
              k =
            </span>
            <input
              type="text"
              aria-label="Scalar multiplier k"
              className="text-input mono-input"
              style={{
                width: 150,
                borderColor: scalarVal.ok ? undefined : 'var(--rose-400)',
              }}
              value={scalarInput}
              onChange={(e) => setScalarInput(e.target.value)}
            />
            {scalarVal.ok && (
              <span className="tone-badge tone-cyan">= {formatNumber(scalarVal.value, 4)}</span>
            )}
          </div>

          <div className="chip-row">
            {QUICK_SCALARS.map((val) => (
              <button
                key={val}
                type="button"
                className={`chip${scalarInput === val ? ' active' : ''}`}
                onClick={() => setScalarInput(val)}
              >
                k = {val}
              </button>
            ))}
          </div>
        </div>

        <MatrixEditor
          title="Matrix A"
          grid={grid}
          onChange={onChangeGrid}
          onReset={handleReset}
          cellErrors={matrixVal.cellErrors}
          savedMatrices={savedMatrices}
          samples={SINGLE_MATRIX_SAMPLES.scalar}
          onSelectSample={handleSelectSample}
        />
      </div>

      <div className="results-stack">
        {!scalarVal.ok && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>Invalid scalar k: {scalarVal.error}</div>
          </div>
        )}
        {!matrixVal.ok && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{matrixVal.error}</div>
          </div>
        )}

        {computation?.ok && (
          <>
            <MatrixDisplay
              title={`Scaled Matrix (${formatNumber(computation.scalar, 3)} · A)`}
              matrix={computation.result}
              onSaveToLibrary={(g) => onSaveMatrix(`Scaled ${formatNumber(computation.scalar, 2)}·A`, g)}
            />

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 10 }}>
                <h3 className="panel-title">Scaling Laws & Explanation</h3>
              </div>

              <div className="alert alert-info" style={{ marginBottom: 12 }}>
                <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>{computation.explanation}</div>
              </div>

              {computation.isSquare && (
                <div className="stat-grid">
                  <div className="stat-card">
                    <div className="stat-label">det(A)</div>
                    <div className="stat-value">{formatNumber(computation.detBefore, 4)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">det(k·A)</div>
                    <div className="stat-value cyan">{formatNumber(computation.detAfter, 4)}</div>
                  </div>
                  <div className="stat-card">
                    <div className="stat-label">tr(k·A)</div>
                    <div className="stat-value purple">{formatNumber(computation.traceAfter, 4)}</div>
                  </div>
                </div>
              )}
            </div>

            {computation.result.length === 2 && computation.result[0].length === 2 && (
              <Transform2DVisualizer
                matrix={computation.result}
                title={`2D Scaling Visualization (${formatNumber(computation.scalar, 2)}·A)`}
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
