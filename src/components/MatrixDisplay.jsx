import React, { useState } from 'react';
import { Copy, Check, Flame, BookmarkPlus } from 'lucide-react';
import { formatNumber, matrixToGrid } from '../engine/matrixMath';

function getHeatmapStyle(val, maxAbs) {
  if (typeof val !== 'number' || !Number.isFinite(val) || maxAbs === 0) return {};
  const ratio = Math.min(1, Math.abs(val) / maxAbs);
  const alpha = (0.12 + ratio * 0.42).toFixed(2);
  if (Math.abs(val) < 1e-11) {
    return { background: 'rgba(15, 23, 52, 0.45)', color: 'var(--text-muted)' };
  }
  if (val > 0) {
    return {
      background: `rgba(34, 211, 238, ${alpha})`,
      borderColor: `rgba(34, 211, 238, ${Math.min(0.7, 0.22 + ratio * 0.48)})`,
    };
  }
  return {
    background: `rgba(168, 85, 247, ${alpha})`,
    borderColor: `rgba(192, 132, 252, ${Math.min(0.7, 0.22 + ratio * 0.48)})`,
  };
}

export default function MatrixDisplay({
  title = 'Result Matrix',
  matrix,
  subtitle,
  decimals = 4,
  selectedCell = null,
  onCellClick = null,
  onSaveToLibrary = null,
  compact = false,
}) {
  const [heatmap, setHeatmap] = useState(false);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState(false);

  if (!matrix || matrix.length === 0) return null;
  const rows = matrix.length;
  const cols = matrix[0].length;

  let maxAbs = 0;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const v = matrix[i][j];
      if (typeof v === 'number' && Number.isFinite(v)) {
        maxAbs = Math.max(maxAbs, Math.abs(v));
      }
    }
  }

  const handleCopy = async () => {
    const text = matrix.map((r) => r.map((v) => formatNumber(v, decimals)).join('\t')).join('\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="panel" style={compact ? { padding: 14 } : undefined}>
      <div className="panel-header" style={{ marginBottom: 12 }}>
        <div>
          <h3 className="panel-title">
            {title}
            <span className="nav-badge">
              {rows} × {cols}
            </span>
          </h3>
          {subtitle && <p className="panel-subtitle">{subtitle}</p>}
        </div>

        <div className="chip-row">
          <button
            type="button"
            className={`chip${heatmap ? ' active' : ''}`}
            onClick={() => setHeatmap((h) => !h)}
            title="Toggle magnitude heatmap coloring"
          >
            <Flame size={13} />
            Heatmap
          </button>

          <button type="button" className="chip" onClick={handleCopy} title="Copy tab-separated matrix">
            {copied ? <Check size={13} color="#34d399" /> : <Copy size={13} />}
            {copied ? 'Copied' : 'Copy'}
          </button>

          {onSaveToLibrary && (
            <button
              type="button"
              className="chip"
              onClick={() => {
                onSaveToLibrary(matrixToGrid(matrix, decimals));
                setSaved(true);
                setTimeout(() => setSaved(false), 1800);
              }}
              title="Save result to Matrix Library"
            >
              {saved ? <Check size={13} color="#34d399" /> : <BookmarkPlus size={13} />}
              {saved ? 'Saved' : 'Save'}
            </button>
          )}
        </div>
      </div>

      <div className="matrix-scroll">
        <div className="matrix-bracket-wrap">
          <div
            className="matrix-grid"
            style={{ gridTemplateColumns: `repeat(${cols}, minmax(${compact ? 50 : 60}px, auto))` }}
          >
            {matrix.map((row, r) =>
              row.map((val, c) => {
                const isSelected =
                  selectedCell && selectedCell.row === r && selectedCell.col === c;
                const hmStyle = heatmap ? getHeatmapStyle(val, maxAbs) : {};

                return (
                  <div
                    key={`${r}-${c}`}
                    role={onCellClick ? 'button' : undefined}
                    tabIndex={onCellClick ? 0 : undefined}
                    onClick={onCellClick ? () => onCellClick(r, c) : undefined}
                    onKeyDown={
                      onCellClick
                        ? (e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              onCellClick(r, c);
                            }
                          }
                        : undefined
                    }
                    className={`matrix-cell-display${onCellClick ? ' interactive' : ''}${
                      isSelected ? ' selected' : ''
                    }`}
                    style={hmStyle}
                    title={`(${r + 1}, ${c + 1}) = ${formatNumber(val, 6)}`}
                  >
                    {formatNumber(val, decimals)}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
