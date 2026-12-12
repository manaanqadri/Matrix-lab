import React from 'react';
import { ArrowRight, Sparkles, Cpu, Smartphone, ShieldCheck } from 'lucide-react';
import { MODULE_DEFS } from '../engine/samples';
import { MODULE_ICONS } from '../components/Navigation';

export default function DashboardOverview({ onSelectModule, savedMatrices, onSendMatrix }) {
  const featureModules = MODULE_DEFS.filter((m) => m.id !== 'dashboard');

  return (
    <div>
      <section className="hero-banner">
        <div className="hero-badge">
          <Sparkles size={14} />
          Browser-Native Linear Algebra Studio • Powered by Math.js
        </div>
        <h2 className="hero-title">MatrixLab – Interactive Matrix Operations</h2>
        <p className="hero-copy">
          Create matrices of any dimension up to 8×8, perform symbolic-friendly arithmetic, compute
          determinants and Gauss-Jordan inverses, classify matrix structures, and visualize 2D
          linear transformations and eigenspectra across laptop, Android, and iPhone.
        </p>

        <div className="chip-row">
          <button type="button" className="btn btn-primary" onClick={() => onSelectModule('creator')}>
            Open Matrix Creator
            <ArrowRight size={16} />
          </button>
          <button type="button" className="btn btn-cyan" onClick={() => onSelectModule('eigen')}>
            Explore Eigenvalues & Vectors
          </button>
        </div>

        <div className="stat-grid" style={{ marginTop: 20 }}>
          <div className="stat-card">
            <div className="stat-label">Interactive Modules</div>
            <div className="stat-value purple">9 Solvers</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Calculation Engine</div>
            <div className="stat-value cyan">Math.js</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Saved Workspace</div>
            <div className="stat-value emerald">{savedMatrices.length} Matrices</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Deployment Ready</div>
            <div className="stat-value">No Install</div>
          </div>
        </div>
      </section>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, flexWrap: 'wrap', gap: 10 }}>
        <div>
          <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700 }}>All Matrix Modules</h3>
          <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
            Every module runs client-side with real-time input validation and mathematical explanations.
          </p>
        </div>
        <div className="chip-row" style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
          <span className="chip"><Cpu size={13} /> Zero Server Latency</span>
          <span className="chip"><Smartphone size={13} /> Mobile & Desktop</span>
          <span className="chip"><ShieldCheck size={13} /> Strict Validation</span>
        </div>
      </div>

      <section className="modules-grid" aria-label="Matrix Modules">
        {featureModules.map((mod, idx) => {
          const Icon = MODULE_ICONS[mod.id];
          return (
            <button
              key={mod.id}
              type="button"
              className="module-card"
              onClick={() => onSelectModule(mod.id)}
            >
              <div>
                <div className="module-card-top" style={{ marginBottom: 12 }}>
                  <div className="module-icon-box">
                    <Icon size={20} />
                  </div>
                  <span className="nav-badge">
                    {idx + 1}. {mod.badge}
                  </span>
                </div>
                <h3>{mod.label}</h3>
                <p>{mod.description}</p>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', fontWeight: 600, color: 'var(--purple-400)' }}>
                Launch Module <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </section>

      {savedMatrices.length > 0 && (
        <section className="panel" style={{ marginTop: 22 }}>
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Quick Workspace Matrices</h3>
              <p className="panel-subtitle">
                Load any saved matrix directly into a calculator or create new ones in Matrix Creator.
              </p>
            </div>
          </div>

          <div className="type-cards">
            {savedMatrices.map((item) => (
              <div key={item.id} className="type-card">
                <div className="type-card-head">
                  <span className="type-card-name">{item.name}</span>
                  <span className="tone-badge tone-purple">
                    {item.grid.length}×{item.grid[0].length}
                  </span>
                </div>
                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.76rem',
                    color: 'var(--text-secondary)',
                    marginBottom: 10,
                    overflowX: 'auto',
                  }}
                >
                  {item.grid.slice(0, 3).map((r, ri) => (
                    <div key={ri}>[ {r.join('  ')} ]</div>
                  ))}
                  {item.grid.length > 3 && <div style={{ color: 'var(--text-muted)' }}>…</div>}
                </div>
                <div className="chip-row">
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'detector')}
                  >
                    Detect Type
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'eigen')}
                  >
                    Eigen
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'inverse')}
                  >
                    Inverse
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
