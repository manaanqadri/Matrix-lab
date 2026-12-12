import React from 'react';
import { RotateCcw, Sparkles, Eraser, FolderOpen } from 'lucide-react';
import { createGrid, resizeGrid } from '../engine/matrixMath';

const DIM_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8];

export default function MatrixEditor({
  title = 'Matrix A',
  subtitle,
  grid,
  onChange,
  onReset,
  squareOnly = false,
  cellErrors = {},
  highlightedRow = null,
  highlightedCol = null,
  savedMatrices = [],
  samples = [],
  onSelectSample,
  actionsExtra = null,
}) {
  const rows = grid.length;
  const cols = grid[0]?.length || 1;

  const handleRowChange = (e) => {
    const nextRows = Number(e.target.value);
    const nextCols = squareOnly ? nextRows : cols;
    onChange(resizeGrid(grid, nextRows, nextCols, '0'));
  };

  const handleColChange = (e) => {
    const nextCols = Number(e.target.value);
    const nextRows = squareOnly ? nextCols : rows;
    onChange(resizeGrid(grid, nextRows, nextCols, '0'));
  };

  const handleCellChange = (r, c, value) => {
    const next = grid.map((row, ri) =>
      ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row
    );
    onChange(next);
  };

  const handleFillIdentity = () => {
    onChange(
      Array.from({ length: rows }, (_, i) =>
        Array.from({ length: cols }, (_, j) => (i === j ? '1' : '0'))
      )
    );
  };

  const handleRandomize = () => {
    onChange(
      Array.from({ length: rows }, () =>
        Array.from({ length: cols }, () => String(Math.floor(Math.random() * 11) - 5))
      )
    );
  };

  const handleClear = () => {
    onChange(createGrid(rows, cols, '0'));
  };

  const handleLoadSaved = (e) => {
    const id = e.target.value;
    if (!id) return;
    const found = savedMatrices.find((m) => m.id === id);
    if (found) {
      if (squareOnly && found.grid.length !== found.grid[0].length) {
        const n = Math.min(8, Math.max(found.grid.length, found.grid[0].length));
        onChange(resizeGrid(found.grid, n, n, '0'));
      } else {
        onChange(found.grid.map((r) => [...r]));
      }
    }
    e.target.value = '';
  };

  return (
    <div className="panel">
      <div className="panel-header">
        <div>
          <h3 className="panel-title">
            {title}
            <span className="nav-badge">
              {rows} × {cols}
            </span>
          </h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>

        <div className="dim-controls">
          <label className="dim-picker" aria-label={`${title} rows`}>
            <span>{squareOnly ? 'Size' : 'Rows'}</span>
            <select value={rows} onChange={handleRowChange}>
              {DIM_OPTIONS.map((n) => (
                <option key={n} value={n}>
                  {squareOnly ? `${n}×${n}` : n}
                </option>
              ))}
            </select>
          </label>

          {!squareOnly && (
            <label className="dim-picker" aria-label={`${title} columns`}>
              <span>Cols</span>
              <select value={cols} onChange={handleColChange}>
                {DIM_OPTIONS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
      </div>

      {/* Quick Tools Row */}
      <div className="chip-row" style={{ marginBottom: 12 }}>
        {savedMatrices.length > 0 && (
          <label className="chip" style={{ cursor: 'pointer', paddingRight: 8 }}>
            <FolderOpen size={13} />
            <select
              aria-label={`Load saved matrix into ${title}`}
              defaultValue=""
              onChange={handleLoadSaved}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'inherit',
                fontSize: '0.76rem',
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="" style={{ background: '#0e1632' }}>
                Load Saved...
              </option>
              {savedMatrices.map((m) => (
                <option key={m.id} value={m.id} style={{ background: '#0e1632' }}>
                  {m.name} ({m.grid.length}×{m.grid[0].length})
                </option>
              ))}
            </select>
          </label>
        )}

        <button type="button" className="chip" onClick={handleRandomize} title="Fill with random integers">
          <Sparkles size={13} />
          Random
        </button>

        {rows === cols && (
          <button type="button" className="chip" onClick={handleFillIdentity} title="Set to Identity matrix">
            I<sub>{rows}</sub>
          </button>
        )}

        <button type="button" className="chip" onClick={handleClear} title="Fill all cells with 0">
          <Eraser size={13} />
          Zero
        </button>

        {onReset && (
          <button type="button" className="chip" onClick={onReset} title="Reset to default sample">
            <RotateCcw size={13} />
            Reset
          </button>
        )}
      </div>

      {/* Sample Chips */}
      {samples.length > 0 && onSelectSample && (
        <div className="chip-row" style={{ marginBottom: 12 }}>
          <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Samples:
          </span>
          {samples.map((s, idx) => (
            <button
              key={s.label || idx}
              type="button"
              className="chip"
              onClick={() => onSelectSample(s)}
            >
              {s.label}
            </button>
          ))}
        </div>
      )}

      {/* Mathematical Grid */}
      <div className="matrix-scroll">
        <div className="matrix-bracket-wrap">
          <div
            className="matrix-grid"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(56px, auto))` }}
          >
            {grid.map((row, r) =>
              row.map((val, c) => {
                const errKey = `${r}-${c}`;
                const hasError = Boolean(cellErrors[errKey]);
                const isHighlighted =
                  (highlightedRow !== null && highlightedRow === r) ||
                  (highlightedCol !== null && highlightedCol === c);

                return (
                  <input
                    key={errKey}
                    type="text"
                    inputMode="text"
                    aria-label={`${title} row ${r + 1} column ${c + 1}`}
                    title={hasError ? cellErrors[errKey] : `Entry (${r + 1}, ${c + 1})`}
                    value={val}
                    onChange={(e) => handleCellChange(r, c, e.target.value)}
                    className={`matrix-cell-input${hasError ? ' invalid' : ''}${
                      isHighlighted ? ' highlighted' : ''
                    }`}
                  />
                );
              })
            )}
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 8,
        }}
      >
        <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)' }}>
          Supports decimals, negatives, fractions (e.g. <code>1/2</code>), and expressions (<code>sqrt(2)</code>).
        </span>
        {actionsExtra}
      </div>
    </div>
  );
}
