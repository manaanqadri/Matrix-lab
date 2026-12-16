import React from 'react';
import { Brain, TrendingUp, AlertTriangle, ArrowRight, RotateCcw, Info } from 'lucide-react';
import { analyzePerformance } from '../engine/progressStore';

export default function MathIntelligenceModule({
  progress,
  onSelectModule,
  onResetProgress,
}) {
  const analysis = analyzePerformance(progress);

  return (
    <div>
      <div className="compat-banner">
        <div className="chip-row">
          <span className="tone-badge tone-purple">
            <Brain size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            Personal Math Intelligence
          </span>
          <span className="tone-badge tone-cyan">Local Browser Storage</span>
        </div>

        <button type="button" className="btn btn-sm" onClick={onResetProgress}>
          <RotateCcw size={14} /> Reset Progress
        </button>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 16 }}>
        <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          Your progress, accuracy, and weak-topic diagnostics are stored locally in this browser
          using <code>localStorage</code> (no external cloud database is configured).
        </div>
      </div>

      <div className="stat-grid" style={{ marginBottom: 18 }}>
        <div className="stat-card">
          <div className="stat-label">Completed Exercises</div>
          <div className="stat-value cyan">{progress.totalCompleted}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Correct / Incorrect</div>
          <div className="stat-value emerald">
            {progress.totalCorrect} / {progress.totalIncorrect}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Overall Accuracy</div>
          <div className="stat-value purple">{analysis.overallAccuracy}%</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Best Streak / XP</div>
          <div className="stat-value">
            {progress.bestStreak} • {progress.xp} XP
          </div>
        </div>
      </div>

      <div className="module-grid">
        {/* Performance Chart */}
        <div className="panel">
          <div className="panel-header" style={{ marginBottom: 12 }}>
            <div>
              <h3 className="panel-title">
                <TrendingUp size={17} /> Topic Accuracy Chart
              </h3>
              <p className="panel-subtitle">
                Updates dynamically from Try Yourself, Beginners Explorer, Mission Mode, and AI Tutor.
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {analysis.topics.map((t) => {
              const pct = t.accuracy ?? 0;
              return (
                <div key={t.id}>
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '0.82rem',
                      marginBottom: 4,
                    }}
                  >
                    <strong>{t.label}</strong>
                    <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>
                      {t.total > 0 ? `${pct}% (${t.correct}/${t.total})` : 'Not practiced yet'}
                    </span>
                  </div>
                  <div style={{ height: 10, borderRadius: 99, background: 'rgba(139, 92, 246, 0.14)' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${pct}%`,
                        borderRadius: 99,
                        background:
                          pct >= 75
                            ? 'linear-gradient(90deg, #10b981, #22d3ee)'
                            : pct > 0
                              ? 'linear-gradient(90deg, #f59e0b, #fb7185)'
                              : 'transparent',
                        transition: 'width 0.3s ease',
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Weak Topics & Recommendations */}
        <div className="results-stack">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Weak Topics &amp; Recommended Practice
            </h3>

            {analysis.weakTopics.length === 0 && analysis.unpracticed.length === 0 ? (
              <div className="alert alert-success">
                <div>
                  Great work! All topics are above 75% accuracy. Try Advanced level in Beginners
                  Explorer or Mission Mode!
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {analysis.weakTopics.map((w) => (
                  <div
                    key={w.id}
                    className="step-row"
                    style={{ justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div>
                      <AlertTriangle
                        size={14}
                        color="#fbbf24"
                        style={{ marginRight: 6, verticalAlign: '-2px' }}
                      />
                      <strong>{w.label}</strong> ({w.accuracy}% accuracy) — needs more practice
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-cyan"
                      onClick={() => onSelectModule(w.id)}
                    >
                      Practice <ArrowRight size={13} />
                    </button>
                  </div>
                ))}

                {analysis.unpracticed.map((u) => (
                  <div
                    key={u.id}
                    className="step-row"
                    style={{ justifyContent: 'space-between', alignItems: 'center' }}
                  >
                    <div>
                      <strong>{u.label}</strong> — try your first exercise!
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() => onSelectModule(u.id)}
                    >
                      Open <ArrowRight size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Recent Exercise Activity
            </h3>
            {(progress.recentAttempts || []).length === 0 ? (
              <p className="panel-subtitle">No activity logged yet. Complete an exercise to see your history.</p>
            ) : (
              <div className="steps-list">
                {progress.recentAttempts.slice(0, 8).map((att) => (
                  <div key={att.id} className="step-row">
                    <span
                      className="step-num"
                      style={{
                        background: att.correct
                          ? 'rgba(52, 211, 153, 0.22)'
                          : 'rgba(251, 113, 133, 0.22)',
                        color: att.correct ? '#6ee7b7' : '#fda4af',
                      }}
                    >
                      {att.correct ? '✓' : '✗'}
                    </span>
                    <span>
                      <strong>{att.label}</strong> ({att.source}) • +{att.xpGain} XP
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
