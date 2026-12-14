import React from 'react';
import { formatNumber } from '../engine/matrixMath';

/**
 * 2D Linear Transformation Visualizer for 2×2 Matrices
 */
export function Transform2DVisualizer({ matrix, title = '2D Geometric Transformation' }) {
  if (!matrix || matrix.length !== 2 || matrix[0].length !== 2) return null;

  const iHat = { x: matrix[0][0], y: matrix[1][0] };
  const jHat = { x: matrix[0][1], y: matrix[1][1] };
  const corner = { x: iHat.x + jHat.x, y: iHat.y + jHat.y };
  const det = matrix[0][0] * matrix[1][1] - matrix[0][1] * matrix[1][0];

  const maxCoord = Math.max(
    2.5,
    Math.abs(iHat.x),
    Math.abs(iHat.y),
    Math.abs(jHat.x),
    Math.abs(jHat.y),
    Math.abs(corner.x),
    Math.abs(corner.y)
  );
  const range = Math.ceil(maxCoord * 1.25);

  const size = 280;
  const half = size / 2;
  const scale = (half - 24) / range;
  const toSvg = (x, y) => [half + x * scale, half - y * scale];

  const [ox, oy] = toSvg(0, 0);
  const [ix, iy] = toSvg(iHat.x, iHat.y);
  const [jx, jy] = toSvg(jHat.x, jHat.y);
  const [cx, cy] = toSvg(corner.x, corner.y);

  // Unit square corners
  const [u00x, u00y] = toSvg(0, 0);
  const [u10x, u10y] = toSvg(1, 0);
  const [u11x, u11y] = toSvg(1, 1);
  const [u01x, u01y] = toSvg(0, 1);

  // Grid lines
  const step = range <= 5 ? 1 : range <= 12 ? 2 : Math.ceil(range / 5);
  const ticks = [];
  for (let t = -range; t <= range; t += step) {
    if (t !== 0) ticks.push(t);
  }

  return (
    <div className="viz-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{title}</span>
        <span className="tone-badge tone-cyan">Area scale: |det| = {formatNumber(Math.abs(det), 3)}</span>
      </div>

      <svg viewBox={`0 0 ${size} ${size}`} className="viz-svg" role="img" aria-label={title}>
        <defs>
          <marker id="arrow-i" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#22d3ee" />
          </marker>
          <marker id="arrow-j" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#c084fc" />
          </marker>
          <marker id="arrow-eig" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
            <path d="M0,0 L7,3.5 L0,7 Z" fill="#34d399" />
          </marker>
        </defs>

        {/* Grid */}
        {ticks.map((t) => {
          const [gx] = toSvg(t, 0);
          const [, gy] = toSvg(0, t);
          return (
            <g key={t}>
              <line x1={gx} y1={16} x2={gx} y2={size - 16} stroke="rgba(139,92,246,0.12)" strokeWidth="1" />
              <line x1={16} y1={gy} x2={size - 16} y2={gy} stroke="rgba(139,92,246,0.12)" strokeWidth="1" />
            </g>
          );
        })}

        {/* Axes */}
        <line x1={16} y1={oy} x2={size - 16} y2={oy} stroke="rgba(165,176,214,0.35)" strokeWidth="1.2" />
        <line x1={ox} y1={16} x2={ox} y2={size - 16} stroke="rgba(165,176,214,0.35)" strokeWidth="1.2" />

        {/* Original Unit Square */}
        <polygon
          points={`${u00x},${u00y} ${u10x},${u10y} ${u11x},${u11y} ${u01x},${u01y}`}
          fill="rgba(165, 176, 214, 0.08)"
          stroke="rgba(165, 176, 214, 0.4)"
          strokeDasharray="4 3"
          strokeWidth="1.2"
        />

        {/* Transformed Parallelogram */}
        <polygon
          points={`${ox},${oy} ${ix},${iy} ${cx},${cy} ${jx},${jy}`}
          fill={det >= 0 ? 'rgba(139, 92, 246, 0.22)' : 'rgba(251, 113, 133, 0.2)'}
          stroke={det >= 0 ? '#a78bfa' : '#fb7185'}
          strokeWidth="1.8"
        />

        {/* Basis vectors A*i and A*j */}
        {(Math.abs(iHat.x) > 1e-6 || Math.abs(iHat.y) > 1e-6) && (
          <line x1={ox} y1={oy} x2={ix} y2={iy} stroke="#22d3ee" strokeWidth="2.5" markerEnd="url(#arrow-i)" />
        )}
        {(Math.abs(jHat.x) > 1e-6 || Math.abs(jHat.y) > 1e-6) && (
          <line x1={ox} y1={oy} x2={jx} y2={jy} stroke="#c084fc" strokeWidth="2.5" markerEnd="url(#arrow-j)" />
        )}

        <circle cx={ox} cy={oy} r="3.5" fill="#ffffff" />
      </svg>

      <div className="viz-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#22d3ee' }} />
          T(î) = ({formatNumber(iHat.x, 2)}, {formatNumber(iHat.y, 2)})
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#c084fc' }} />
          T(ĵ) = ({formatNumber(jHat.x, 2)}, {formatNumber(jHat.y, 2)})
        </span>
      </div>
    </div>
  );
}
