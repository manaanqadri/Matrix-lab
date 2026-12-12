import React, { useMemo } from 'react';
import { AlertCircle, Info, AlertTriangle } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import { Transform2DVisualizer, EigenSpectrumPlot } from '../components/Visualizations';
import {
  validateMatrixGrid,
  calculateEigen,
  formatNumber,
  formatComplex,
} from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.eigen[0];

export default function EigenModule({ grid, onChangeGrid, savedMatrices }) {
  const validation = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);
  const eigen = useMemo(() => {
    if (!validation.ok) return null;
    return calculateEigen(validation.matrix);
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
          subtitle="Solves Av = λv for real, complex conjugate, and repeated eigenvalues."
          grid={grid}
          onChange={onChangeGrid}
          onReset={handleReset}
          squareOnly
          cellErrors={validation.cellErrors}
          savedMatrices={savedMatrices}
          samples={SINGLE_MATRIX_SAMPLES.eigen}
          onSelectSample={handleSelectSample}
        />

        {eigen?.ok && (
          <EigenSpectrumPlot pairs={eigen.pairs} spectralRadius={eigen.spectralRadius} />
        )}
      </div>

      <div className="results-stack">
        {!validation.ok && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{validation.error}</div>
          </div>
        )}

        {validation.ok && eigen && !eigen.ok && (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{eigen.error}</div>
          </div>
        )}

        {eigen?.ok && (
          <>
            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="panel-title">Spectral Summary</h3>
                  <p className="panel-subtitle">{eigen.solverNote}</p>
                </div>
                <span className={`tone-badge ${eigen.hasComplex ? 'tone-cyan' : 'tone-emerald'}`}>
                  {eigen.hasComplex ? 'Complex Spectrum' : 'All Real Eigenvalues'}
                </span>
              </div>

              <div className="stat-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card">
                  <div className="stat-label">Spectral Radius ρ(A)</div>
                  <div className="stat-value cyan">{formatNumber(eigen.spectralRadius, 4)}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Trace = Σλᵢ</div>
                  <div className="stat-value purple">{formatNumber(eigen.trace, 4)}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Det = Πλᵢ</div>
                  <div className="stat-value">{formatNumber(eigen.determinant, 4)}</div>
                </div>
              </div>

              {eigen.charPoly && (
                <div className="alert alert-purple" style={{ marginBottom: 10 }}>
                  <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Characteristic Equation:</strong>{' '}
                    <span style={{ fontFamily: 'var(--font-mono)' }}>{eigen.charPoly}</span>
                  </div>
                </div>
              )}

              {eigen.defective && (
                <div className="alert alert-info">
                  <AlertTriangle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    This matrix is <strong>defective</strong> (non-diagonalizable): geometric multiplicity is
                    smaller than algebraic multiplicity for a repeated eigenvalue.
                  </div>
                </div>
              )}
            </div>

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="panel-title">Eigenvalues & Normalized Eigenvectors</h3>
                  <p className="panel-subtitle">Each pair satisfies A · v = λ · v (unit-norm scaled).</p>
                </div>
              </div>

              <div className="eigen-list">
                {eigen.pairs.map((pair) => (
                  <div key={pair.index} className="eigen-card">
                    <div className="eigen-card-head">
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                        <span className="tone-badge tone-purple">λ{pair.index}</span>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '1.02rem',
                            fontWeight: 700,
                            color: pair.isReal ? 'var(--emerald-400)' : 'var(--cyan-400)',
                          }}
                        >
                          {formatComplex(pair.value, 5)}
                        </span>
                      </div>

                      {pair.residual !== null && (
                        <span className="tone-badge tone-emerald">
                          ‖Av − λv‖ = {pair.residual.toExponential(1)}
                        </span>
                      )}
                    </div>

                    {pair.vector ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                        <span
                          style={{
                            fontFamily: 'var(--font-mono)',
                            fontSize: '0.84rem',
                            color: 'var(--text-muted)',
                          }}
                        >
                          v<sub>{pair.index}</sub> =
                        </span>
                        <div className="matrix-bracket-wrap" style={{ padding: '5px 11px' }}>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            {pair.vector.map((comp, ci) => (
                              <div
                                key={ci}
                                style={{
                                  fontFamily: 'var(--font-mono)',
                                  fontSize: '0.84rem',
                                  color: 'var(--text-primary)',
                                  textAlign: 'center',
                                  minWidth: 68,
                                }}
                              >
                                {formatComplex(comp, 4)}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div style={{ fontSize: '0.8rem', color: 'var(--amber-400)' }}>
                        {pair.note || 'No linearly independent eigenvector available for this repeated root.'}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {eigen.n === 2 && (
              <Transform2DVisualizer
                matrix={validation.matrix}
                eigenPairs={eigen.pairs}
                title="2D Eigenvector Invariant Directions"
              />
            )}
          </>
        )}
      </div>
    </div>
  );
}
