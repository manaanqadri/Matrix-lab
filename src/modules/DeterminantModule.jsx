import React, { useMemo } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import { Transform2DVisualizer } from '../components/Visualizations';
import {
  validateMatrixGrid,
  calculateDeterminant,
  formatNumber,
} from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.determinant[1];

export default function DeterminantModule({ grid, onChangeGrid, savedMatrices }) {
  const validation = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);
  const result = useMemo(() => {
    if (!validation.ok) return null;
    return calculateDeterminant(validation.matrix);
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
          subtitle="Determinant requires an n×n square matrix."
          grid={grid}
          onChange={onChangeGrid}
          onReset={handleReset}
          squareOnly
          cellErrors={validation.cellErrors}
          savedMatrices={savedMatrices}
          samples={SINGLE_MATRIX_SAMPLES.determinant}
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
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{result.error}</div>
          </div>
        )}

        {result?.ok && (
          <>
            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 14 }}>
                <div>
                  <h3 className="panel-title">Determinant Result</h3>
                  <p className="panel-subtitle">Method: {result.method}</p>
                </div>
                <span className={`tone-badge ${result.isSingular ? 'tone-rose' : 'tone-emerald'}`}>
                  {result.isSingular ? 'Singular (Non-Invertible)' : 'Non-Singular (Invertible)'}
                </span>
              </div>

              <div className="stat-grid" style={{ marginBottom: 14 }}>
                <div className="stat-card">
                  <div className="stat-label">det(A)</div>
                  <div className={`stat-value ${result.isSingular ? 'rose' : 'cyan'}`}>
                    {formatNumber(result.determinant, 6)}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Trace tr(A)</div>
                  <div className="stat-value purple">{formatNumber(result.trace, 4)}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Dimension</div>
                  <div className="stat-value">
                    {result.n} × {result.n}
                  </div>
                </div>
              </div>

              <div className="alert alert-info">
                <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>{result.geometricMeaning}</div>
              </div>
            </div>

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 10 }}>
                <h3 className="panel-title">Step-by-Step Calculation</h3>
              </div>
              <ol className="steps-list">
                {result.steps.map((step, idx) => (
                  <li key={idx} className="step-row">
                    <span className="step-num">{idx + 1}</span>
                    <span>{step}</span>
                  </li>
                ))}
              </ol>
            </div>

            {result.n === 2 && (
              <Transform2DVisualizer
                matrix={validation.matrix}
                title="2D Determinant Area Parallelogram"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
