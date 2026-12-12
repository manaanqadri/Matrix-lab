import React, { useMemo, useState } from 'react';
import { AlertCircle, Info } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import { validateMatrixGrid, transposeMatrix } from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.transpose[0];

export default function TransposeModule({ grid, onChangeGrid, savedMatrices, onSaveMatrix }) {
  const [selectedCell, setSelectedCell] = useState(null);

  const validation = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);
  const computation = useMemo(() => {
    if (!validation.ok) return null;
    return transposeMatrix(validation.matrix);
  }, [validation]);

  const handleSelectSample = (sample) => {
    onChangeGrid(sample.grid.map((r) => [...r]));
    setSelectedCell(null);
  };

  const handleReset = () => {
    onChangeGrid(DEFAULT_SAMPLE.grid.map((r) => [...r]));
    setSelectedCell(null);
  };

  return (
    <div className="module-grid">
      <div className="inputs-stack">
        <MatrixEditor
          title="Input Matrix A"
          subtitle="Tap any cell in Aᵀ to highlight its original row/column coordinates in A."
          grid={grid}
          onChange={onChangeGrid}
          onReset={handleReset}
          cellErrors={validation.cellErrors}
          highlightedRow={selectedCell ? selectedCell.col : null}
          highlightedCol={selectedCell ? selectedCell.row : null}
          savedMatrices={savedMatrices}
          samples={SINGLE_MATRIX_SAMPLES.transpose}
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

        {computation?.ok && (
          <>
            <MatrixDisplay
              title="Transposed Matrix (Aᵀ)"
              subtitle={`Dimensions flipped from ${computation.inputDimensions} to ${computation.outputDimensions}.`}
              matrix={computation.result}
              selectedCell={selectedCell}
              onCellClick={(row, col) => setSelectedCell({ row, col })}
              onSaveToLibrary={(g) => onSaveMatrix('Transpose Aᵀ', g)}
            />

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 10 }}>
                <h3 className="panel-title">Transpose Insights</h3>
              </div>

              <div className="stat-grid" style={{ marginBottom: 12 }}>
                <div className="stat-card">
                  <div className="stat-label">Input Shape</div>
                  <div className="stat-value">{computation.inputDimensions}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Output Shape</div>
                  <div className="stat-value cyan">{computation.outputDimensions}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Symmetry</div>
                  <div className={`stat-value ${computation.isSymmetric ? 'emerald' : 'purple'}`}>
                    {computation.isSymmetric
                      ? 'Symmetric'
                      : computation.isSkewSymmetric
                        ? 'Skew-Sym'
                        : 'Asymmetric'}
                  </div>
                </div>
              </div>

              <div className="alert alert-info">
                <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  {computation.explanation}
                  {selectedCell && (
                    <div style={{ marginTop: 6, color: '#ffffff', fontFamily: 'var(--font-mono)' }}>
                      Highlighted: (Aᵀ)[{selectedCell.row + 1},{selectedCell.col + 1}] = A[
                      {selectedCell.col + 1},{selectedCell.row + 1}]
                    </div>
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
