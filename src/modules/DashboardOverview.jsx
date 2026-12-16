import React, { useState } from 'react';
import {
  ArrowRight,
  Sparkles,
  BookOpen,
  Grid3X3,
  Calculator,
  SearchCheck,
  Compass,
  GraduationCap,
} from 'lucide-react';
import { MODULE_DEFS } from '../engine/samples';
import { MATRIX_LESSONS } from '../engine/lessons';
import { analyzePerformance } from '../engine/progressStore';
import { MODULE_ICONS } from '../components/Navigation';

const LAB_CATEGORIES = [
  { id: 'all', label: 'All Labs & Tools' },
  { id: 'Solvers & Labs', label: 'Visualizer, History, CSV & OCR' },
  { id: 'Learn & Intelligence', label: 'Explorer, Missions & AI Tutor' },
];

export default function DashboardOverview({
  onSelectModule,
  savedMatrices,
  onSendMatrix,
  progress,
}) {
  const [labFilter, setLabFilter] = useState('all');

  const operationModules = MODULE_DEFS.filter((m) => m.category === 'Operations');
  const solverDef = MODULE_DEFS.find((m) => m.id === 'linear-solver');
  const learningDef = MODULE_DEFS.find((m) => m.id === 'learning');

  const nextGenModules = MODULE_DEFS.filter(
    (m) =>
      m.id !== 'dashboard' &&
      m.id !== 'creator' &&
      m.category !== 'Operations' &&
      m.id !== 'linear-solver' &&
      m.id !== 'learning'
  );

  const filteredLabs =
    labFilter === 'all'
      ? nextGenModules
      : nextGenModules.filter((m) => m.category === labFilter);

  const perf = progress ? analyzePerformance(progress) : { overallAccuracy: 0 };

  return (
    <div>
      <section className="hero-banner">
        <div className="hero-badge">
          <Sparkles size={14} />
          MatrixLab – Next Generation Interactive Matrix Intelligence Lab
        </div>
        <h2 className="hero-title">MatrixLab – Operations, Visual Labs &amp; Smart Tutoring</h2>
        <p className="hero-copy">
          Practice Addition, Subtraction, Multiplication, Transpose, and Inverse Matrix calculations
          with Beginner Mode (English &amp; Hinglish), solve linear equations step by step, convert
          CSV &amp; handwritten matrices, or start from zero in Beginners Explorer.
        </p>

        <div className="chip-row">
          <button type="button" className="btn btn-primary" onClick={() => onSelectModule('beginners-explorer')}>
            <Compass size={16} />
            Beginners Explorer
          </button>
          <button type="button" className="btn btn-cyan" onClick={() => onSelectModule('add')}>
            Start Matrix Operations
            <ArrowRight size={16} />
          </button>
          <button
            type="button"
            className="btn"
            onClick={() => onSelectModule('linear-solver')}
          >
            <Calculator size={16} />
            Linear Equation Solver
          </button>
          <button type="button" className="btn" onClick={() => onSelectModule('mistake-detector')}>
            <SearchCheck size={16} />
            Smart Mistake Detector
          </button>
          <button type="button" className="btn" onClick={() => onSelectModule('learning')}>
            <GraduationCap size={16} />
            Learning Mode (12 Lessons)
          </button>
          <button type="button" className="btn" onClick={() => onSelectModule('creator')}>
            <Grid3X3 size={16} />
            Matrix Creator
          </button>
        </div>

        <div className="stat-grid" style={{ marginTop: 20 }}>
          <div className="stat-card">
            <div className="stat-label">Matrix Operations</div>
            <div className="stat-value purple">5 Tools</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Equation Solver</div>
            <div className="stat-value cyan">REF &amp; RREF</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Learning Mode</div>
            <div className="stat-value emerald">{MATRIX_LESSONS.length} Lessons</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Your Progress</div>
            <div className="stat-value">
              {progress?.xp || 0} XP ({perf.overallAccuracy}%)
            </div>
          </div>
        </div>
      </section>

      {/* Core 4 Matrix Operations */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 14,
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
            Matrix Operations &amp; Quick Instructions
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Every operation includes Beginner Mode (Simple English &amp; Hinglish) + Try Yourself practice.
          </p>
        </div>
        <span className="chip">
          <BookOpen size={13} /> Click any card to start
        </span>
      </div>

      <section className="modules-grid" aria-label="Matrix Operations">
        {operationModules.map((mod, idx) => {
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
                <p style={{ marginBottom: 12 }}>{mod.description}</p>

                {mod.instructions && (
                  <div
                    style={{
                      background: 'rgba(5, 8, 20, 0.48)',
                      border: '1px solid rgba(139, 92, 246, 0.18)',
                      borderRadius: 10,
                      padding: '10px 12px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '0.7rem',
                        fontWeight: 700,
                        textTransform: 'uppercase',
                        letterSpacing: '0.06em',
                        color: 'var(--cyan-400)',
                        marginBottom: 6,
                      }}
                    >
                      How to use
                    </div>
                    <ol
                      style={{
                        margin: 0,
                        paddingLeft: 16,
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 4,
                        fontSize: '0.77rem',
                        color: 'var(--text-secondary)',
                        lineHeight: 1.4,
                      }}
                    >
                      {mod.instructions.map((step, stepIdx) => (
                        <li key={stepIdx}>{step}</li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.8rem',
                  fontWeight: 600,
                  color: 'var(--purple-400)',
                }}
              >
                Open {mod.label} <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </section>

      {/* Linear Equation Solver & Learning Mode Cards */}
      <div style={{ marginTop: 24, marginBottom: 14 }}>
        <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
          Linear Equation Solver &amp; Learning Mode
        </h3>
        <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
          Solve systems of equations step by step or learn matrix mathematics from scratch.
        </p>
      </div>

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))',
          gap: 14,
        }}
        aria-label="Linear Equation Solver and Learning Mode"
      >
        {solverDef && (
          <button
            type="button"
            className="module-card"
            onClick={() => onSelectModule('linear-solver')}
          >
            <div>
              <div className="module-card-top" style={{ marginBottom: 12 }}>
                <div className="module-icon-box">
                  <Calculator size={20} />
                </div>
                <span className="nav-badge">{solverDef.badge}</span>
              </div>
              <h3>{solverDef.label}</h3>
              <p style={{ marginBottom: 12 }}>{solverDef.description}</p>

              <div
                style={{
                  background: 'rgba(5, 8, 20, 0.48)',
                  border: '1px solid rgba(34, 211, 238, 0.2)',
                  borderRadius: 10,
                  padding: '10px 12px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--cyan-400)',
                    marginBottom: 6,
                  }}
                >
                  How to use
                </div>
                <ol
                  style={{
                    margin: 0,
                    paddingLeft: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 4,
                    fontSize: '0.77rem',
                    color: 'var(--text-secondary)',
                    lineHeight: 1.4,
                  }}
                >
                  {solverDef.instructions.map((step, stepIdx) => (
                    <li key={stepIdx}>{step}</li>
                  ))}
                </ol>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--cyan-400)',
              }}
            >
              Open Linear Equation Solver <ArrowRight size={14} />
            </div>
          </button>
        )}

        {learningDef && (
          <button
            type="button"
            className="module-card"
            onClick={() => onSelectModule('learning')}
          >
            <div>
              <div className="module-card-top" style={{ marginBottom: 12 }}>
                <div className="module-icon-box">
                  <GraduationCap size={20} />
                </div>
                <span className="nav-badge">{learningDef.badge}</span>
              </div>
              <h3>Learning Mode – Learn Matrix Mathematics</h3>
              <p style={{ marginBottom: 12 }}>{learningDef.description}</p>

              <div
                style={{
                  background: 'rgba(5, 8, 20, 0.48)',
                  border: '1px solid rgba(139, 92, 246, 0.2)',
                  borderRadius: 10,
                  padding: '10px 12px',
                }}
              >
                <div
                  style={{
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    color: 'var(--purple-400)',
                    marginBottom: 6,
                  }}
                >
                  Included Lessons (12 Topics)
                </div>
                <div className="chip-row">
                  {MATRIX_LESSONS.map((lesson) => (
                    <span
                      key={lesson.id}
                      style={{
                        fontSize: '0.71rem',
                        padding: '2px 8px',
                        borderRadius: 99,
                        background: 'rgba(139, 92, 246, 0.14)',
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {lesson.number}. {lesson.title}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                fontSize: '0.8rem',
                fontWeight: 600,
                color: 'var(--purple-400)',
              }}
            >
              Start Learning Mode <ArrowRight size={14} />
            </div>
          </button>
        )}
      </section>

      {/* Categorized Intelligence, Visual Labs, Gamification & Classroom Tools */}
      <div
        style={{
          marginTop: 26,
          marginBottom: 14,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 10,
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
            Interactive Labs, Simulations &amp; Learning Tools
          </h3>
          <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Filter by category so everything stays clean and easy to explore.
          </p>
        </div>

        <div className="chip-row">
          {LAB_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={`chip${labFilter === cat.id ? ' active' : ''}`}
              onClick={() => setLabFilter(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <section className="modules-grid" aria-label="Interactive Matrix Labs">
        {filteredLabs.map((mod) => {
          const Icon = MODULE_ICONS[mod.id] || Grid3X3;
          return (
            <button
              key={mod.id}
              type="button"
              className="module-card"
              onClick={() => onSelectModule(mod.id)}
            >
              <div>
                <div className="module-card-top" style={{ marginBottom: 10 }}>
                  <div className="module-icon-box">
                    <Icon size={20} />
                  </div>
                  <span className="nav-badge">{mod.badge}</span>
                </div>
                <h3>{mod.label}</h3>
                <p>{mod.description}</p>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  fontSize: '0.78rem',
                  fontWeight: 600,
                  color: 'var(--cyan-400)',
                }}
              >
                Launch {mod.shortLabel} <ArrowRight size={14} />
              </div>
            </button>
          );
        })}
      </section>

      {savedMatrices.length > 0 && (
        <section className="panel" style={{ marginTop: 22 }}>
          <div className="panel-header">
            <div>
              <h3 className="panel-title">Saved Workspace Matrices</h3>
              <p className="panel-subtitle">
                Jump right in by sending a saved matrix to Matrix Creator, an operation, or Linear Solver.
              </p>
            </div>
            <button type="button" className="btn btn-sm" onClick={() => onSelectModule('creator')}>
              <Grid3X3 size={14} /> Create New
            </button>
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
                    onClick={() => onSendMatrix(item.grid, 'add')}
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'subtract')}
                  >
                    Subtract
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'multiply')}
                  >
                    Multiply
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'transpose')}
                  >
                    Transpose
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'inverse')}
                  >
                    Inverse
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => onSendMatrix(item.grid, 'linear-solver')}
                  >
                    Solver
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
