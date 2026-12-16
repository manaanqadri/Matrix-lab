import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Minus,
  RotateCcw,
  Play,
  Pause,
  Sparkles,
  Info,
} from 'lucide-react';
import {
  resizeGrid,
  validateMatrixGrid,
  addOrSubtractMatrices,
  transposeMatrix,
  formatNumber,
} from '../engine/matrixMath';

function classifyBeginnerMatrix(matrix) {
  const rows = matrix.length;
  const cols = matrix[0].length;
  const isSquare = rows === cols;
  const badges = [];

  if (isSquare) {
    badges.push({ name: 'Square Matrix', tone: 'purple', reason: `Rows (${rows}) equal Columns (${cols}).` });
  } else {
    badges.push({ name: 'Rectangular Matrix', tone: 'blue', reason: `Rows (${rows}) ≠ Columns (${cols}).` });
  }

  if (rows === 1) {
    badges.push({ name: 'Row Matrix', tone: 'cyan', reason: 'Only 1 horizontal row.' });
  }
  if (cols === 1) {
    badges.push({ name: 'Column Matrix', tone: 'cyan', reason: 'Only 1 vertical column.' });
  }

  const allZero = matrix.every((r) => r.every((v) => Math.abs(v) < 1e-9));
  if (allZero) {
    badges.push({ name: 'Zero Matrix', tone: 'amber', reason: 'Every element is 0.' });
  }

  if (isSquare && !allZero) {
    let isDiag = true;
    let isIdentity = true;
    for (let i = 0; i < rows; i++) {
      for (let j = 0; j < cols; j++) {
        if (i !== j && Math.abs(matrix[i][j]) > 1e-9) {
          isDiag = false;
          isIdentity = false;
        }
        if (i === j && Math.abs(matrix[i][j] - 1) > 1e-9) {
          isIdentity = false;
        }
      }
    }
    if (isIdentity) {
      badges.push({ name: 'Identity Matrix (I)', tone: 'emerald', reason: '1s on main diagonal, 0s everywhere else.' });
    } else if (isDiag) {
      badges.push({ name: 'Diagonal Matrix', tone: 'emerald', reason: 'All entries outside the main diagonal are 0.' });
    }
  }

  return badges;
}

export default function ExplorerPlayground({ config, lang = 'english' }) {
  const [grid, setGrid] = useState(() => config.initialGrid.map((r) => [...r]));
  const [gridB, setGridB] = useState(() =>
    config.initialGridB ? config.initialGridB.map((r) => [...r]) : null
  );
  const [selectedCell, setSelectedCell] = useState({ row: 0, col: 0 });
  const [scanning, setScanning] = useState(false);

  useEffect(() => {
    setGrid(config.initialGrid.map((r) => [...r]));
    setGridB(config.initialGridB ? config.initialGridB.map((r) => [...r]) : null);
    setSelectedCell({ row: 0, col: 0 });
    setScanning(false);
  }, [config]);

  const rows = grid.length;
  const cols = grid[0]?.length || 1;
  const safeRow = Math.min(selectedCell.row, rows - 1);
  const safeCol = Math.min(selectedCell.col, cols - 1);

  // Animated scan across cells
  useEffect(() => {
    if (!scanning) return;
    const timer = setInterval(() => {
      setSelectedCell((prev) => {
        const curIdx = prev.row * cols + prev.col;
        const nextIdx = (curIdx + 1) % (rows * cols);
        return { row: Math.floor(nextIdx / cols), col: nextIdx % cols };
      });
    }, 850);
    return () => clearInterval(timer);
  }, [scanning, rows, cols]);

  const valA = useMemo(() => validateMatrixGrid(grid, 'Matrix A'), [grid]);
  const valB = useMemo(
    () => (gridB ? validateMatrixGrid(gridB, 'Matrix B') : null),
    [gridB]
  );

  const detectedTypes = useMemo(() => {
    if (!valA.ok) return [];
    return classifyBeginnerMatrix(valA.matrix);
  }, [valA]);

  const opsSum = useMemo(() => {
    if (config.mode !== 'ops' || !valA.ok || !valB?.ok) return null;
    return addOrSubtractMatrices(valA.matrix, valB.matrix, 'add');
  }, [config.mode, valA, valB]);

  const transposed = useMemo(() => {
    if (config.mode !== 'transpose' || !valA.ok) return null;
    return transposeMatrix(valA.matrix);
  }, [config.mode, valA]);

  const handleResize = (nextR, nextC) => {
    const r = Math.max(1, Math.min(5, nextR));
    const c = Math.max(1, Math.min(5, nextC));
    setGrid((prev) => resizeGrid(prev, r, c, '0'));
    if (gridB) {
      setGridB((prev) => resizeGrid(prev, r, c, '0'));
    }
  };

  const handleCellChange = (r, c, value, isB = false) => {
    const setter = isB ? setGridB : setGrid;
    setter((prev) =>
      prev.map((row, ri) => (ri === r ? row.map((cell, ci) => (ci === c ? value : cell)) : row))
    );
    setSelectedCell({ row: r, col: c });
  };

  const applyExample = (ex) => {
    setScanning(false);
    setGrid(ex.grid.map((r) => [...r]));
    if (ex.gridB) setGridB(ex.gridB.map((r) => [...r]));
    setSelectedCell({ row: 0, col: 0 });
  };

  const handleReset = () => {
    setScanning(false);
    setGrid(config.initialGrid.map((r) => [...r]));
    if (config.initialGridB) setGridB(config.initialGridB.map((r) => [...r]));
    setSelectedCell({ row: 0, col: 0 });
  };

  const activeVal = grid[safeRow]?.[safeCol] ?? '0';

  return (
    <div className="panel">
      <div className="panel-header" style={{ marginBottom: 12 }}>
        <div>
          <h3 className="panel-title">
            <Sparkles size={17} color="#22d3ee" />
            Interactive Matrix Playground
            <span className="nav-badge">
              {rows} × {cols}
            </span>
          </h3>
          <p className="panel-subtitle">
            {lang === 'hinglish'
              ? 'Numbers badlo, rows/columns add ya remove karo, aur kisi bhi cell par click karke dekho!'
              : 'Edit any number, add or remove rows/columns, and click any cell to inspect its row, column, and position.'}
          </p>
        </div>

        <div className="chip-row">
          <button
            type="button"
            className={`btn btn-sm ${scanning ? 'btn-cyan' : ''}`}
            onClick={() => setScanning((s) => !s)}
          >
            {scanning ? <Pause size={13} /> : <Play size={13} />}
            {scanning ? 'Pause Scan' : 'Animate Rows & Cols'}
          </button>
          <button type="button" className="btn btn-sm" onClick={handleReset}>
            <RotateCcw size={13} /> Reset
          </button>
        </div>
      </div>

      {/* Add/Remove Row & Column + Examples */}
      <div className="chip-row" style={{ marginBottom: 14 }}>
        <button type="button" className="chip" disabled={rows >= 5} onClick={() => handleResize(rows + 1, cols)}>
          <Plus size={13} /> Row
        </button>
        <button type="button" className="chip" disabled={rows <= 1} onClick={() => handleResize(rows - 1, cols)}>
          <Minus size={13} /> Row
        </button>
        <button type="button" className="chip" disabled={cols >= 5} onClick={() => handleResize(rows, cols + 1)}>
          <Plus size={13} /> Col
        </button>
        <button type="button" className="chip" disabled={cols <= 1} onClick={() => handleResize(rows, cols - 1)}>
          <Minus size={13} /> Col
        </button>

        {config.examples && config.examples.length > 0 && (
          <>
            <span style={{ fontSize: '0.73rem', color: 'var(--text-muted)', fontWeight: 600, marginLeft: 4 }}>
              Examples:
            </span>
            {config.examples.map((ex) => (
              <button key={ex.label} type="button" className="chip" onClick={() => applyExample(ex)}>
                {ex.label}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Interactive Matrices */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center', marginBottom: 14 }}>
        <div>
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--purple-400)', marginBottom: 6 }}>
            Matrix A ({rows} × {cols})
          </div>
          <div className="matrix-scroll">
            <div className="matrix-bracket-wrap">
              <div
                className="matrix-grid"
                style={{ gridTemplateColumns: `repeat(${cols}, minmax(56px, auto))` }}
              >
                {grid.map((row, r) =>
                  row.map((val, c) => {
                    const isRow = r === safeRow;
                    const isCol = c === safeCol;
                    const isExact = isRow && isCol;
                    return (
                      <input
                        key={`${r}-${c}`}
                        type="text"
                        aria-label={`Playground A row ${r + 1} col ${c + 1}`}
                        value={val}
                        onFocus={() => {
                          setScanning(false);
                          setSelectedCell({ row: r, col: c });
                        }}
                        onClick={() => {
                          setScanning(false);
                          setSelectedCell({ row: r, col: c });
                        }}
                        onChange={(e) => handleCellChange(r, c, e.target.value, false)}
                        className="matrix-cell-input"
                        style={{
                          width: 58,
                          minHeight: 40,
                          borderColor: isExact
                            ? 'var(--emerald-400)'
                            : isRow
                              ? 'var(--cyan-400)'
                              : isCol
                                ? 'var(--purple-400)'
                                : undefined,
                          background: isExact
                            ? 'rgba(52, 211, 153, 0.24)'
                            : isRow
                              ? 'rgba(34, 211, 238, 0.14)'
                              : isCol
                                ? 'rgba(168, 85, 247, 0.16)'
                                : undefined,
                          transform: isExact ? 'scale(1.06)' : undefined,
                        }}
                      />
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Optional Matrix B + Live Sum for Lesson 5 */}
        {config.mode === 'ops' && gridB && (
          <>
            <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--purple-400)' }}>+</span>
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--cyan-400)', marginBottom: 6 }}>
                Matrix B ({rows} × {cols})
              </div>
              <div className="matrix-scroll">
                <div className="matrix-bracket-wrap">
                  <div
                    className="matrix-grid"
                    style={{ gridTemplateColumns: `repeat(${cols}, minmax(56px, auto))` }}
                  >
                    {gridB.map((row, r) =>
                      row.map((val, c) => {
                        const isExact = r === safeRow && c === safeCol;
                        return (
                          <input
                            key={`${r}-${c}`}
                            type="text"
                            aria-label={`Playground B row ${r + 1} col ${c + 1}`}
                            value={val}
                            onFocus={() => setSelectedCell({ row: r, col: c })}
                            onClick={() => setSelectedCell({ row: r, col: c })}
                            onChange={(e) => handleCellChange(r, c, e.target.value, true)}
                            className="matrix-cell-input"
                            style={{
                              width: 58,
                              minHeight: 40,
                              borderColor: isExact ? 'var(--emerald-400)' : undefined,
                              background: isExact ? 'rgba(52, 211, 153, 0.2)' : undefined,
                            }}
                          />
                        );
                      })
                    )}
                  </div>
                </div>
              </div>
            </div>

            {opsSum?.ok && (
              <>
                <span style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--emerald-400)' }}>=</span>
                <div>
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--emerald-400)', marginBottom: 6 }}>
                    Result A + B
                  </div>
                  <div className="matrix-bracket-wrap">
                    <div
                      className="matrix-grid"
                      style={{ gridTemplateColumns: `repeat(${cols}, minmax(48px, auto))` }}
                    >
                      {opsSum.result.map((row, r) =>
                        row.map((val, c) => {
                          const isExact = r === safeRow && c === safeCol;
                          return (
                            <div
                              key={`${r}-${c}`}
                              className="matrix-cell-display"
                              style={{
                                minWidth: 48,
                                padding: '7px 8px',
                                borderColor: isExact ? 'var(--emerald-400)' : undefined,
                                background: isExact ? 'rgba(52, 211, 153, 0.25)' : undefined,
                              }}
                            >
                              {formatNumber(val, 2)}
                            </div>
                          );
                        })
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {/* Live Transpose Output for Lesson 6 */}
        {config.mode === 'transpose' && transposed?.ok && (
          <>
            <span style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--emerald-400)' }}>→ Aᵀ</span>
            <div>
              <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--emerald-400)', marginBottom: 6 }}>
                Transposed Aᵀ ({cols} × {rows})
              </div>
              <div className="matrix-bracket-wrap">
                <div
                  className="matrix-grid"
                  style={{ gridTemplateColumns: `repeat(${rows}, minmax(48px, auto))` }}
                >
                  {transposed.result.map((row, r) =>
                    row.map((val, c) => {
                      const isPartner = r === safeCol && c === safeRow;
                      return (
                        <div
                          key={`${r}-${c}`}
                          className="matrix-cell-display"
                          style={{
                            minWidth: 48,
                            padding: '7px 8px',
                            borderColor: isPartner ? 'var(--emerald-400)' : undefined,
                            background: isPartner ? 'rgba(52, 211, 153, 0.25)' : undefined,
                          }}
                        >
                          {formatNumber(val, 2)}
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Live Visual Feedback Strip */}
      <div className="stat-grid" style={{ marginBottom: 12 }}>
        <div className="stat-card">
          <div className="stat-label">Order (Rows × Cols)</div>
          <div className="stat-value cyan">
            {rows} × {cols}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Elements</div>
          <div className="stat-value purple">{rows * cols}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Highlighted Position</div>
          <div className="stat-value emerald">
            A[{safeRow + 1}, {safeCol + 1}] = {activeVal}
          </div>
        </div>
      </div>

      <div className="alert alert-info" style={{ marginBottom: detectedTypes.length > 0 ? 12 : 0 }}>
        <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          {lang === 'hinglish' ? (
            <>
              <strong>Live Highlight:</strong> Cyan color <strong>Row {safeRow + 1}</strong> dikha raha hai,
              Purple color <strong>Column {safeCol + 1}</strong> dikha raha hai, aur Green cell{' '}
              <code>A[{safeRow + 1}, {safeCol + 1}] = {activeVal}</code> hai!
            </>
          ) : (
            <>
              <strong>Live Highlight:</strong> Cyan highlights <strong>Row {safeRow + 1}</strong>, Purple
              highlights <strong>Column {safeCol + 1}</strong>, and the green box is{' '}
              <code>A[{safeRow + 1}, {safeCol + 1}] = {activeVal}</code>.
            </>
          )}
        </div>
      </div>

      {detectedTypes.length > 0 && (
        <div className="chip-row">
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
            Live Matrix Type:
          </span>
          {detectedTypes.map((t) => (
            <span key={t.name} className={`tone-badge tone-${t.tone}`} title={t.reason}>
              {t.name} — {t.reason}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
