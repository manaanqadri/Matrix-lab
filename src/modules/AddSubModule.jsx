import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, AlertCircle, Info, CopyCheck, History } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import BeginnerCoach from '../components/BeginnerCoach';
import {
  validateMatrixGrid,
  addOrSubtractMatrices,
  resizeGrid,
  matrixToGrid,
} from '../engine/matrixMath';
import { BINARY_SAMPLES } from '../engine/samples';

const DEFAULT_A = BINARY_SAMPLES.addSub[0].A;
const DEFAULT_B = BINARY_SAMPLES.addSub[0].B;

export default function AddSubModule({
  mode = 'add',
  gridA,
  onChangeA,
  gridB,
  onChangeB,
  savedMatrices,
  onSaveMatrix,
  onRecordAttempt,
  onRecordHistory,
}) {
  const isSubtract = mode === 'subtract';
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });

  const valA = useMemo(() => validateMatrixGrid(gridA, 'Matrix A'), [gridA]);
  const valB = useMemo(() => validateMatrixGrid(gridB, 'Matrix B'), [gridB]);

  const computation = useMemo(() => {
    if (!valA.ok || !valB.ok) return null;
    return addOrSubtractMatrices(valA.matrix, valB.matrix, mode);
  }, [valA, valB, mode]);

  const rowsA = gridA.length;
  const colsA = gridA[0]?.length || 1;
  const rowsB = gridB.length;
  const colsB = gridB[0]?.length || 1;
  const dimsMatch = rowsA === rowsB && colsA === colsB;

  const handleLoadSample = (sample) => {
    onChangeA(sample.A.map((r) => [...r]));
    onChangeB(sample.B.map((r) => [...r]));
    setSelectedCell({ row: 0, col: 0 });
  };

  const handleSwap = () => {
    const prevA = gridA.map((r) => [...r]);
    onChangeA(gridB.map((r) => [...r]));
    onChangeB(prevA);
  };

  const handleSyncDims = () => {
    onChangeB(resizeGrid(gridB, rowsA, colsA, '0'));
  };

  const handleReset = () => {
    onChangeA(DEFAULT_A.map((r) => [...r]));
    onChangeB(DEFAULT_B.map((r) => [...r]));
    setSelectedCell({ row: 0, col: 0 });
  };

  const safeRow = Math.min(selectedCell.row, rowsA - 1);
  const safeCol = Math.min(selectedCell.col, colsA - 1);
  const activeStep =
    computation?.ok &&
    computation.cellSteps[safeRow]?.[safeCol];

  return (
    <div>
      <div className="compat-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="tone-badge tone-purple">
            {isSubtract ? 'Matrix Subtraction (A − B)' : 'Matrix Addition (A + B)'}
          </span>

          <div className="dim-chain">
            <span>A ({rowsA}×{colsA})</span>
            <span>{isSubtract ? '−' : '+'}</span>
            <span>B ({rowsB}×{colsB})</span>
            <span className={`tone-badge ${dimsMatch ? 'tone-emerald' : 'tone-rose'}`}>
              {dimsMatch ? `Valid → ${rowsA}×${colsA}` : 'Dimension Mismatch'}
            </span>
          </div>
        </div>

        <div className="chip-row">
          {!dimsMatch && (
            <button type="button" className="btn btn-sm btn-cyan" onClick={handleSyncDims}>
              <CopyCheck size={14} /> Match B to {rowsA}×{colsA}
            </button>
          )}
          <button type="button" className="btn btn-sm" onClick={handleSwap}>
            <ArrowLeftRight size={14} /> Swap A ↔ B
          </button>
          {computation?.ok && onRecordHistory && (
            <button
              type="button"
              className="btn btn-sm"
              onClick={() =>
                onRecordHistory({
                  operation: isSubtract ? 'subtract' : 'add',
                  title: isSubtract ? 'Matrix Subtraction (A − B)' : 'Matrix Addition (A + B)',
                  gridA: gridA.map((r) => [...r]),
                  gridB: gridB.map((r) => [...r]),
                  resultGrid: matrixToGrid(computation.result),
                  steps: computation.cellSteps.flat().map((s) => `C[${s.row + 1},${s.col + 1}] = ${s.expression}`),
                })
              }
            >
              <History size={14} /> Save to Time Machine
            </button>
          )}
          {BINARY_SAMPLES.addSub.map((s) => (
            <button key={s.label} type="button" className="chip" onClick={() => handleLoadSample(s)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="module-grid">
        <div className="inputs-stack">
          <MatrixEditor
            title="Matrix A"
            grid={gridA}
            onChange={onChangeA}
            onReset={handleReset}
            cellErrors={valA.cellErrors}
            savedMatrices={savedMatrices}
          />
          <MatrixEditor
            title="Matrix B"
            grid={gridB}
            onChange={onChangeB}
            onReset={handleReset}
            cellErrors={valB.cellErrors}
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
                title={isSubtract ? 'Difference Matrix (A − B)' : 'Sum Matrix (A + B)'}
                subtitle="Tap or click any result cell to inspect its exact element-wise calculation."
                matrix={computation.result}
                selectedCell={{ row: safeRow, col: safeCol }}
                onCellClick={(row, col) => setSelectedCell({ row, col })}
                onSaveToLibrary={(g) =>
                  onSaveMatrix(isSubtract ? 'Diff A−B' : 'Sum A+B', g)
                }
              />

              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <h3 className="panel-title">Step-by-Step Explanation</h3>
                </div>
                <div className="alert alert-info" style={{ marginBottom: 12 }}>
                  <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>{computation.explanation}</div>
                </div>
                {activeStep && (
                  <div className="step-row">
                    <span className="step-num">
                      {activeStep.row + 1},{activeStep.col + 1}
                    </span>
                    <span>
                      <strong>
                        C<sub>{activeStep.row + 1},{activeStep.col + 1}</sub>
                      </strong>{' '}
                      = {activeStep.expression}
                    </span>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>

      <BeginnerCoach
        operation={isSubtract ? 'subtract' : 'add'}
        activeStepSummary={
          activeStep
            ? `C[${activeStep.row + 1},${activeStep.col + 1}] = ${activeStep.expression}`
            : null
        }
        onRecordAttempt={onRecordAttempt}
      />
    </div>
  );
}
