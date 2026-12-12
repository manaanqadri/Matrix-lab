import React, { useMemo, useState } from 'react';
import { BookmarkPlus, AlertCircle, Send, CheckCircle2 } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import { Transform2DVisualizer } from '../components/Visualizations';
import { validateMatrixGrid, detectMatrixTypes, formatNumber } from '../engine/matrixMath';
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

  const validation = useMemo(() => validateMatrixGrid(grid, 'Created Matrix'), [grid]);
  const analysis = useMemo(() => {
    if (!validation.ok) return null;
    return detectMatrixTypes(validation.matrix);
  }, [validation]);

  const handleApplyPreset = (preset) => {
    onChangeGrid(preset.build(rows, cols));
  };

  const handleSave = () => {
    if (!validation.ok) return;
    const trimmed = matrixName.trim() || `Matrix ${rows}×${cols}`;
    onSaveMatrix(trimmed, grid);
    setSaveFeedback(`Saved "${trimmed}" to Workspace Library`);
    setTimeout(() => setSaveFeedback(''), 2200);
  };

  return (
    <div className="module-grid">
      <div className="inputs-stack">
        <MatrixEditor
          title="Matrix Creator"
          subtitle="Configure dimensions (1×1 up to 8×8), populate values or presets, and export anywhere."
          grid={grid}
          onChange={onChangeGrid}
          onReset={() => onChangeGrid(DEFAULT_CREATOR_GRID.map((r) => [...r]))}
          cellErrors={validation.cellErrors}
          savedMatrices={savedMatrices}
        />

        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 10 }}>
            <div>
              <h3 className="panel-title">Generator Presets</h3>
              <p className="panel-subtitle">Fill your current {rows}×{cols} dimensions with structured templates.</p>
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
              placeholder="Name this matrix (e.g. Rotation A)"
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
              subtitle="Formatted grid with optional magnitude heatmap and clipboard export."
              matrix={validation.matrix}
              onSaveToLibrary={(g) => onSaveMatrix(matrixName.trim() || `Matrix ${rows}×${cols}`, g)}
            />

            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 12 }}>
                <div>
                  <h3 className="panel-title">Send to Operation</h3>
                  <p className="panel-subtitle">Transfer this matrix directly into any MatrixLab solver.</p>
                </div>
              </div>

              <div className="chip-row" style={{ marginBottom: 16 }}>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'add-sub')}>
                  <Send size={13} /> Add / Sub (A)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'multiply')}>
                  <Send size={13} /> Multiply (A)
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'scalar')}>
                  <Send size={13} /> Scalar
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'transpose')}>
                  <Send size={13} /> Transpose
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'determinant')}>
                  <Send size={13} /> Determinant
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'inverse')}>
                  <Send size={13} /> Inverse
                </button>
                <button type="button" className="btn btn-sm" onClick={() => onSendToModule(grid, 'detector')}>
                  <Send size={13} /> Type Detector
                </button>
                <button type="button" className="btn btn-sm btn-cyan" onClick={() => onSendToModule(grid, 'eigen')}>
                  <Send size={13} /> Eigenvalues
                </button>
              </div>

              {analysis && (
                <>
                  <div className="stat-grid" style={{ marginBottom: 12 }}>
                    <div className="stat-card">
                      <div className="stat-label">Rank</div>
                      <div className="stat-value cyan">{analysis.rank}</div>
                    </div>
                    <div className="stat-card">
                      <div className="stat-label">Frobenius Norm</div>
                      <div className="stat-value purple">{formatNumber(analysis.froNorm, 3)}</div>
                    </div>
                    {analysis.isSquare && (
                      <div className="stat-card">
                        <div className="stat-label">Determinant</div>
                        <div className="stat-value">{formatNumber(analysis.determinant, 3)}</div>
                      </div>
                    )}
                  </div>
                  <div className="chip-row">
                    {analysis.detected.slice(0, 6).map((item) => (
                      <span key={item.name} className={`tone-badge tone-${item.tone}`}>
                        {item.name}
                      </span>
                    ))}
                  </div>
                </>
              )}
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
