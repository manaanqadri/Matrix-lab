import React from 'react';
import { formatNumber, formatComplex } from '../engine/matrixMath';

/**
 * 2D Linear Transformation Visualizer for 2×2 Matrices
 */
export function Transform2DVisualizer({ matrix, eigenPairs = null, title = '2D Geometric Transformation' }) {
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

  const realEigens = (eigenPairs || []).filter(
    (p) => p.isReal && p.vector && p.vector.length === 2
  );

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

        {/* Real Eigenvector Rays & Arrows */}
        {realEigens.map((pair, idx) => {
          const vx = pair.vector[0].re;
          const vy = pair.vector[1].re;
          const rayLen = range * 0.95;
          const [r1x, r1y] = toSvg(-vx * rayLen, -vy * rayLen);
          const [r2x, r2y] = toSvg(vx * rayLen, vy * rayLen);
          const vecScale = Math.min(range * 0.7, Math.max(0.6, Math.abs(pair.value.re) || 1));
          const [ex, ey] = toSvg(vx * vecScale, vy * vecScale);
          return (
            <g key={idx}>
              <line
                x1={r1x}
                y1={r1y}
                x2={r2x}
                y2={r2y}
                stroke="rgba(52, 211, 153, 0.35)"
                strokeDasharray="3 3"
                strokeWidth="1.2"
              />
              <line
                x1={ox}
                y1={oy}
                x2={ex}
                y2={ey}
                stroke="#34d399"
                strokeWidth="2.2"
                markerEnd="url(#arrow-eig)"
              />
            </g>
          );
        })}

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
        {realEigens.length > 0 && (
          <span className="legend-item">
            <span className="legend-swatch" style={{ background: '#34d399' }} />
            Real Eigenvector Lines
          </span>
        )}
      </div>
    </div>
  );
}

/**
 * Argand / Complex Plane Eigenvalue Spectrum Plot
 */
export function EigenSpectrumPlot({ pairs, spectralRadius }) {
  if (!pairs || pairs.length === 0) return null;

  const maxMag = Math.max(1.2, spectralRadius * 1.25);
  const size = 280;
  const half = size / 2;
  const scale = (half - 28) / maxMag;
  const toSvg = (re, im) => [half + re * scale, half - im * scale];
  const [ox, oy] = toSvg(0, 0);
  const unitR = 1 * scale;
  const specR = spectralRadius * scale;

  return (
    <div className="viz-box">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>Eigenvalue Complex Plane</span>
        <span className="tone-badge tone-purple">ρ(A) = {formatNumber(spectralRadius, 3)}</span>
      </div>

      <svg viewBox={`0 0 ${size} ${size}`} className="viz-svg" role="img" aria-label="Eigenvalue Complex Plane">
        {/* Axes */}
        <line x1={18} y1={oy} x2={size - 18} y2={oy} stroke="rgba(165,176,214,0.35)" strokeWidth="1.2" />
        <line x1={ox} y1={18} x2={ox} y2={size - 18} stroke="rgba(165,176,214,0.35)" strokeWidth="1.2" />

        {/* Unit Circle |λ| = 1 */}
        {unitR < half - 10 && (
          <circle
            cx={ox}
            cy={oy}
            r={unitR}
            fill="none"
            stroke="rgba(34, 211, 238, 0.35)"
            strokeDasharray="4 4"
            strokeWidth="1.3"
          />
        )}

        {/* Spectral Radius Circle */}
        {specR > 2 && (
          <circle
            cx={ox}
            cy={oy}
            r={specR}
            fill="rgba(139, 92, 246, 0.06)"
            stroke="rgba(168, 85, 247, 0.45)"
            strokeWidth="1.2"
          />
        )}

        <text x={size - 32} y={oy - 6} fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Re
        </text>
        <text x={ox + 6} y={26} fill="#94a3b8" fontSize="10" fontFamily="monospace">
          Im
        </text>

        {/* Eigenvalue Markers */}
        {pairs.map((p, idx) => {
          const [px, py] = toSvg(p.value.re, p.value.im);
          const color = p.isReal ? '#34d399' : '#22d3ee';
          return (
            <g key={idx}>
              <line x1={ox} y1={oy} x2={px} y2={py} stroke={color} strokeOpacity="0.45" strokeWidth="1.5" />
              <circle cx={px} cy={py} r="5.5" fill={color} stroke="#070b1a" strokeWidth="1.5" />
              <text
                x={px + 8}
                y={py - 6 + (idx % 2 === 0 ? 0 : 14)}
                fill="#f3f5ff"
                fontSize="10"
                fontFamily="monospace"
              >
                λ{p.index}: {formatComplex(p.value, 2)}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="viz-legend">
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#22d3ee' }} />
          Dashed ring: Unit circle |λ|=1
        </span>
        <span className="legend-item">
          <span className="legend-swatch" style={{ background: '#a855f7' }} />
          Spectral radius ρ(A)
        </span>
      </div>
    </div>
  );
}
