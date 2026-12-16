import React, { useMemo, useState } from 'react';
import { AlertCircle, Info, History } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import BeginnerCoach from '../components/BeginnerCoach';
import { validateMatrixGrid, transposeMatrix, matrixToGrid, formatNumber } from '../engine/matrixMath';
import { SINGLE_MATRIX_SAMPLES } from '../engine/samples';

const DEFAULT_SAMPLE = SINGLE_MATRIX_SAMPLES.transpose[0];

export default function TransposeModule({
  grid,
  onChangeGrid,
  savedMatrices,
  onSaveMatrix,
  onRecordAttempt,
  onRecordHistory,
}) {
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
    <div>
      {computation?.ok && onRecordHistory && (
        <div className="compat-banner">
          <span className="tone-badge tone-purple">
            Matrix Transpose: {computation.inputDimensions} → {computation.outputDimensions}
          </span>
          <button
            type="button"
            className="btn btn-sm"
            onClick={() =>
              onRecordHistory({
                operation: 'transpose',
                title: 'Matrix Transpose (Aᵀ)',
                gridA: grid.map((r) => [...r]),
                resultGrid: matrixToGrid(computation.result),
                steps: computation.result.flatMap((row, r) =>
                  row.map((val, c) => `(Aᵀ)[${r + 1},${c + 1}] ← A[${c + 1},${r + 1}] = ${formatNumber(val)}`)
                ),
              })
            }
          >
            <History size={14} /> Save to Time Machine
          </button>
        </div>
      )}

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

    <BeginnerCoach
      operation="transpose"
      activeStepSummary={
        selectedCell && computation?.ok
          ? `(Aᵀ)[${selectedCell.row + 1},${selectedCell.col + 1}] ← A[${selectedCell.col + 1},${selectedCell.row + 1}] = ${formatNumber(
              computation.result[selectedCell.row]?.[selectedCell.col] ?? 0
            )}`
          : null
      }
      onRecordAttempt={onRecordAttempt}
    />
    </div>
  );
}
