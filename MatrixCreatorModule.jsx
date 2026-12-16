import React, { useMemo, useState } from 'react';
import { BookmarkPlus, AlertCircle, Send, CheckCircle2 } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import { Transform2DVisualizer } from '../components/Visualizations';
import { validateMatrixGrid } from '../engine/matrixMath';
import { CREATOR_PRESETS } from '../engine/samples';

const DEFAULT_CREATOR_GRID = [
  ['2', '1', '0'],
  ['1', '3', '1'],
  ['0', '1', '2'],
];

export default function MatrixCreatorModule({
  grid,
  onChangeGrid,
  savedMatrices,
  onSaveMatrix,
  onSendToModule,
}) {
  const [matrixName, setMatrixName] = useState('Custom Matrix');
  const [saveFeedback, setSaveFeedback] = useState('');

  const rows = grid.length;
  const cols = grid[0]?.length || 1;
  const isSquare = rows === cols;

  const validation = useMemo(() => validateMatrixGrid(grid, 'Created Matrix'), [grid]);

  const handleApplyPreset = (preset) => {
    onChangeGrid(preset.build(rows, cols));
  };

  const handleSave = () => {
    if (!validation.ok) return;
    const trimmed = matrixName.trim() || `Matrix ${rows}×${cols}`;
    onSaveMatrix(trimmed, grid);
    setSaveFeedback(`Saved "${trimmed}" to Saved Matrices`);
    setTimeout(() => setSaveFeedback(''), 2200);
  };

  return (
    <div className="module-grid">
      <div className="inputs-stack">
        <MatrixEditor
          title="Matrix Creator"
          subtitle="Pick a size (1×1 up to 8×8), enter numbers or choose a preset, then save or send to an operation."
          grid={grid}
          onChange={onChangeGrid}
          onReset={() => onChangeGrid(DEFAULT_CREATOR_GRID.map((r) => [...r]))}
          cellErrors={validation.cellErrors}
          savedMatrices={savedMatrices}
        />

        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 10 }}>
            <div>
              <h3 className="panel-title">Quick Presets</h3>
              <p className="panel-subtitle">Fill your {rows}×{cols} matrix with a ready-made pattern.</p>
            </div>
          </div>

          <div className="chip-row" style={{ marginBottom: 16 }}>
            {CREATOR_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                className="chip"
                onClick={() => handleApplyPreset(preset)}
              >
                {preset.label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <input
              type="text"
              className="text-input"
              style={{ flex: '1 1 180px' }}
              placeholder="Name this matrix (e.g. Matrix A)"
              value={matrixName}
              onChange={(e) => setMatrixName(e.target.value)}
              aria-label="Matrix name"
            />
            <button
              type="button"
              className="btn btn-primary"
              disabled={!validation.ok}
              onClick={handleSave}
            >
              <BookmarkPlus size={16} />
              Save to Library
            </button>
          </div>

          {saveFeedback && (
            <div className="alert alert-success" style={{ marginTop: 12 }}>
              <CheckCircle2 size={16} />
              <span>{saveFeedback}</span>
            </div>
          )}
        </div>
      </div>

      <div className="results-stack">
        {!validation.ok ? (
          <div className="alert alert-error">
            <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>{validation.error}</div>
          </div>
        ) : (
          <>
            <MatrixDisplay
              title="Live Matrix Preview"
              subtitle="Clean formatted preview with optional heatmap and one-click copy."
              matrix={validation.matrix}
              onSaveToLibrary={(g) => onSaveMatrix(matrixName.trim() || `Matrix ${rows}×${cols}`, g)}
            />

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="panel-title">Send to Operation</h3>
                  <p className="panel-subtitle">Use this matrix directly in any of the four matrix operations.</p>
                </div>
              </div>

              <div className="chip-row" style={{ marginBottom: 16 }}>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'add')}>
                  <Send size={13} /> Addition (A)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'subtract')}>
                  <Send size={13} /> Subtraction (A)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'multiply')}>
                  <Send size={13} /> Multiply (A)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'transpose')}>
                  <Send size={13} /> Transpose
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'inverse')}>
                  <Send size={13} /> Inverse
                </button>
                <button type="button" className="btn btn-sm btn-cyan" onClick={() => onSendToModule(grid, 'linear-solver')}>
                  <Send size={13} /> Linear Solver (A)
                </button>
              </div>

              <div className="stat-grid">
                <div className="stat-card">
                  <div className="stat-label">Dimensions</div>
                  <div className="stat-value cyan">{rows} × {cols}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Total Entries</div>
                  <div className="stat-value purple">{rows * cols}</div>
                </div>
                <div className="stat-card">
                  <div className="stat-label">Shape</div>
                  <div className="stat-value">{isSquare ? 'Square' : 'Rectangular'}</div>
                </div>
              </div>
            </div>

            {rows === 2 && cols === 2 && (
              <Transform2DVisualizer matrix={validation.matrix} title="2×2 Linear Map Preview" />
            )}
          </>
        )}
      </div>
    </div>
  );
}
