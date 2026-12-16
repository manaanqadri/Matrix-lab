import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, AlertCircle, Info, History } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import BeginnerCoach from '../components/BeginnerCoach';
import { Transform2DVisualizer } from '../components/Visualizations';
import { validateMatrixGrid, multiplyMatrices, formatNumber, matrixToGrid } from '../engine/matrixMath';
import { BINARY_SAMPLES } from '../engine/samples';

const DEFAULT_A = BINARY_SAMPLES.multiply[0].A;
const DEFAULT_B = BINARY_SAMPLES.multiply[0].B;

export default function MultiplyModule({
  gridA,
  onChangeA,
  gridB,
  onChangeB,
  savedMatrices,
  onSaveMatrix,
  onRecordAttempt,
  onRecordHistory,
}) {
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });

  const valA = useMemo(() => validateMatrixGrid(gridA, 'Matrix A'), [gridA]);
  const valB = useMemo(() => validateMatrixGrid(gridB, 'Matrix B'), [gridB]);

  const computation = useMemo(() => {
    if (!valA.ok || !valB.ok) return null;
    return multiplyMatrices(valA.matrix, valB.matrix);
  }, [valA, valB]);

  const rowsA = gridA.length;
  const colsA = gridA[0]?.length || 1;
  const rowsB = gridB.length;
  const colsB = gridB[0]?.length || 1;
  const compatible = colsA === rowsB;

  const activeDot =
    computation?.ok &&
    computation.dotProducts[selectedCell.row]?.[selectedCell.col];

  const handleLoadSample = (sample) => {
    onChangeA(sample.A.map((r) => [...r]));
    onChangeB(sample.B.map((r) => [...r]));
    setSelectedCell({ row: 0, col: 0 });
  };

  const handleSwap = () => {
    const prevA = gridA.map((r) => [...r]);
    onChangeA(gridB.map((r) => [...r]));
    onChangeB(prevA);
    setSelectedCell({ row: 0, col: 0 });
  };

  const handleReset = () => {
    onChangeA(DEFAULT_A.map((r) => [...r]));
    onChangeB(DEFAULT_B.map((r) => [...r]));
    setSelectedCell({ row: 0, col: 0 });
  };

  return (
    <div>
      <div className="compat-banner">
        <div className="dim-chain">
          <span>
            ({rowsA} × <strong style={{ color: compatible ? 'var(--emerald-400)' : 'var(--rose-400)' }}>{colsA}</strong>)
          </span>
          <span>·</span>
          <span>
            (<strong style={{ color: compatible ? 'var(--emerald-400)' : 'var(--rose-400)' }}>{rowsB}</strong> × {colsB})
          </span>
          <span>→</span>
          <span className={`tone-badge ${compatible ? 'tone-emerald' : 'tone-rose'}`}>
            {compatible ? `${rowsA} × ${colsB}` : `Incompatible (${colsA} ≠ ${rowsB})`}
          </span>
        </div>

        <div className="chip-row">
          <button type="button" className="btn btn-sm" onClick={handleSwap}>
            <ArrowLeftRight size={14} /> Swap A ↔ B
          </button>
          {computation?.ok && onRecordHistory && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                onRecordHistory({
                  operation: 'multiply',
                  title: 'Matrix Multiplication (A × B)',
                  gridA: gridA.map((r) => [...r]),
                  gridB: gridB.map((r) => [...r]),
                  resultGrid: matrixToGrid(computation.result),
                  steps: computation.dotProducts
                    .flat()
                    .map((d) => `C[${d.row + 1},${d.col + 1}] = ${d.formula} = ${formatNumber(d.value)}`),
                })
              }
            >
              <History size={14} /> Save to Time Machine
            </button>
          )}
          {BINARY_SAMPLES.multiply.map((s) => (
            <button key={s.label} type="button" className="chip" onClick={() => handleLoadSample(s)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="module-grid">
        <div className="inputs-stack">
          <MatrixEditor
            title="Matrix A (Left)"
            grid={gridA}
            onChange={onChangeA}
            onReset={handleReset}
            cellErrors={valA.cellErrors}
            highlightedRow={computation?.ok ? selectedCell.row : null}
            savedMatrices={savedMatrices}
          />
          <MatrixEditor
            title="Matrix B (Right)"
            grid={gridB}
            onChange={onChangeB}
            onReset={handleReset}
            cellErrors={valB.cellErrors}
            highlightedCol={computation?.ok ? selectedCell.col : null}
            savedMatrices={savedMatrices}
          />
        </div>

        <div className="results-stack">
          {!valA.ok && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{valA.error}</div>
            </div>
          )}
          {!valB.ok && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{valB.error}</div>
            </div>
          )}
          {valA.ok && valB.ok && computation && !computation.ok && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{computation.error}</div>
            </div>
          )}

          {computation?.ok && (
            <>
              <MatrixDisplay
                title="Product Matrix (A × B)"
                subtitle="Tap any cell to highlight Row i of A and Column j of B and inspect its dot product."
                matrix={computation.result}
                selectedCell={selectedCell}
                onCellClick={(row, col) => setSelectedCell({ row, col })}
                onSaveToLibrary={(g) => onSaveMatrix('Product A×B', g)}
              />

              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <h3 className="panel-title">Dot Product Breakdown</h3>
                </div>
                <div className="alert alert-info" style={{ marginBottom: 12 }}>
                  <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    Each entry C<sub>i,j</sub> is the inner product of Row i from A and Column j from B.
                  </div>
                </div>

                {activeDot && (
                  <div className="steps-list">
                    <div className="step-row">
                      <span className="step-num">
                        {activeDot.row + 1},{activeDot.col + 1}
                      </span>
                      <div>
                        <div style={{ color: 'var(--text-primary)', fontWeight: 600, marginBottom: 4 }}>
                          C<sub>{activeDot.row + 1},{activeDot.col + 1}</sub> = Row {activeDot.row + 1}(A) · Col{' '}
                          {activeDot.col + 1}(B)
                        </div>
                        <div>
                          = {activeDot.formula} ={' '}
                          <strong style={{ color: 'var(--cyan-400)' }}>
                            {formatNumber(activeDot.value)}
                          </strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {computation.result.length === 2 && computation.result[0].length === 2 && (
                <Transform2DVisualizer
                  matrix={computation.result}
                  title="Composite 2D Transformation (A × B)"
                />
              )}
            </>
          )}
        </div>
      </div>

      <BeginnerCoach
        operation="multiply"
        activeStepSummary={
          activeDot
            ? `C[${activeDot.row + 1},${activeDot.col + 1}] = Row ${activeDot.row + 1}(A) · Col ${activeDot.col + 1}(B) = ${activeDot.formula} = ${formatNumber(activeDot.value)}`
            : null
        }
        onRecordAttempt={onRecordAttempt}
      />
    </div>
  );
}
