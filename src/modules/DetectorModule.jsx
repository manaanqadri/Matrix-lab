import React, { useMemo } from 'react';
import { AlertCircle } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import {
  validateMatrixGrid,
  detectMatrixTypes,
  formatNumber,
} from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.detector[0];

export default function DetectorModule({ grid, onChangeGrid, savedMatrices }) {
  const validation = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);
  const analysis = useMemo(() => {
    if (!validation.ok) return null;
    return detectMatrixTypes(validation.matrix);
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
          title="Matrix to Classify"
          subtitle="Detects shape, symmetry, orthogonality, definiteness, diagonal dominance, stochasticity, and matrix powers."
          grid={grid}
          onChange={onChangeGrid}
          onReset={handleReset}
          cellErrors={validation.cellErrors}
          savedMatrices={savedMatrices}
          samples={SINGLE_MATRIX_SAMPLES.detector}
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

        {analysis?.ok && (
          <>
            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="panel-title">Structural Metrics</h3>
                  <p className="panel-subtitle">
                    Invariants computed across {analysis.rows}×{analysis.cols} entries.
                  </p>
                </div>
                <span className="tone-badge tone-purple">
                  {analysis.detected.length} Classifications
                </span>
              </div>

              <div className="stat-grid">
                <div className="stat-card">
                  <div className="stat-label">Dimensions</div>
                  <div className="stat-value">
                    {analysis.rows} × {analysis.cols}
                  </div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Matrix Rank</div>
                  <div className="stat-value cyan">{analysis.rank}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Frobenius Norm</div>
                  <div className="stat-value purple">{formatNumber(analysis.froNorm, 4)}</div>
                </div>
                {analysis.isSquare && (
                  <>
                    <div className="stat-card">
                      <div className="stat-label">Determinant</div>
                      <div className="stat-value">{formatNumber(analysis.determinant, 4)}</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-label">Trace</div>
                      <div className="stat-value">{formatNumber(analysis.trace, 4)}</div>
                    </div>
                  </>
                )}
              </div>
            </div>

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="panel-title">Detected Matrix Types</h3>
                  <p className="panel-subtitle">
                    All mathematical classes satisfied by this matrix (within 10⁻⁹ numerical tolerance).
                  </p>
                </div>
              </div>

              <div className="type-cards">
                {analysis.detected.map((item) => (
                  <div key={item.name} className="type-card">
                    <div className="type-card-head">
                      <span className="type-card-name">{item.name}</span>
                      <span className={`tone-badge tone-${item.tone}`}>{item.badge}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      {item.category}
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                      {item.description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
