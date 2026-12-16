import React, { useState } from 'react';
import { Rocket, Lock, CheckCircle2, HelpCircle, Award, XCircle } from 'lucide-react';
import { formatNumber, parseNumericInput } from '../engine/matrixMath';

export const MISSIONS = [
  {
    id: 'm1-cafe',
    order: 1,
    level: 'Beginner',
    title: 'Café Inventory Merge',
    rewardXp: 50,
    topic: 'add',
    story:
      'Two campus cafés sold Coffees & Teas over Sat and Sun. Combine Café A and Café B sales matrices using Matrix Addition.',
    A: [[12, 8], [15, 10]],
    B: [[9, 6], [11, 14]],
    expectedGrid: [['21', '14'], ['26', '24']],
    hint: 'Add matching cells: Row 1 Col 1 = 12 + 9 = 21.',
  },
  {
    id: 'm2-robot',
    order: 2,
    level: 'Beginner',
    title: 'Robotics Sensor Flip',
    rewardXp: 60,
    topic: 'transpose',
    story:
      'Your rover logged a 2×3 sensor matrix A, but the navigation module expects columns as rows. Compute Aᵀ.',
    A: [[4, 7, 2], [1, 9, 5]],
    B: null,
    expectedGrid: [['4', '1'], ['7', '9'], ['2', '5']],
    hint: 'A is 2×3, so Aᵀ will be 3×2. Column 1 of Aᵀ is Row 1 of A.',
  },
  {
    id: 'm3-stock',
    order: 3,
    level: 'Intermediate',
    title: 'Warehouse Dispatch Audit',
    rewardXp: 75,
    topic: 'subtract',
    story:
      'Starting stock is Matrix A and afternoon shipments are Matrix B. Compute remaining stock A − B.',
    A: [[30, 18], [22, 14]],
    B: [[12, 20], [8, 14]],
    expectedGrid: [['18', '-2'], ['14', '0']],
    hint: 'Notice Row 1 Col 2: 18 − 20 = −2 (backorder!).',
  },
  {
    id: 'm4-thruster',
    order: 4,
    level: 'Intermediate',
    title: 'Rocket Thruster Fuel Mix',
    rewardXp: 90,
    topic: 'multiply',
    story:
      'Multiply Burn Plan A (2×2) by Fuel Density Matrix B (2×2) to compute thrust output A × B.',
    A: [[2, 3], [1, 4]],
    B: [[5, 1], [2, 3]],
    expectedGrid: [['16', '11'], ['13', '13']],
    hint: 'Top-left cell = (2×5) + (3×2) = 10 + 6 = 16.',
  },
  {
    id: 'm5-traffic',
    order: 5,
    level: 'Advanced',
    title: 'Smart City Ticket Pricing',
    rewardXp: 120,
    topic: 'linear-solver',
    story:
      '2 adult tickets + 1 student ticket = 11, and 1 adult + 2 student = 10. Solve for (adult x, student y).',
    A: [[2, 1], [1, 2]],
    b: [11, 10],
    varNames: ['x', 'y'],
    expectedVector: ['4', '3'],
    hint: 'Subtract 2 × Eq2 from Eq1 to eliminate x first.',
  },
  {
    id: 'm6-cipher',
    order: 6,
    level: 'Advanced',
    title: 'Satellite Signal Transform',
    rewardXp: 150,
    topic: 'multiply',
    story:
      'Apply encoding matrix A (3×2) to coordinate packet B (2×2) by computing A × B.',
    A: [[1, 2], [0, -1], [3, 1]],
    B: [[2, 1], [-1, 3]],
    expectedGrid: [['0', '7'], ['1', '-3'], ['5', '6']],
    hint: 'Output size is 3×2. Row 2 Col 1 = (0×2) + (−1×−1) = 1.',
  },
];

export default function MissionModeModule({
  progress,
  onCompleteMission,
  onRecordAttempt,
}) {
  const completedSet = new Set(progress?.completedMissions || []);
  const [activeIdx, setActiveIdx] = useState(0);
  const mission = MISSIONS[activeIdx];

  const [answerGrid, setAnswerGrid] = useState(() =>
    mission.expectedGrid
      ? mission.expectedGrid.map((r) => r.map(() => ''))
      : mission.expectedVector.map(() => '')
  );
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const isUnlocked = (idx) => idx === 0 || completedSet.has(MISSIONS[idx - 1].id);

  const selectMission = (idx) => {
    if (!isUnlocked(idx)) return;
    const m = MISSIONS[idx];
    setActiveIdx(idx);
    setAnswerGrid(
      m.expectedGrid
        ? m.expectedGrid.map((r) => r.map(() => ''))
        : m.expectedVector.map(() => '')
    );
    setShowHint(false);
    setFeedback(null);
  };

  const handleCheck = () => {
    let ok = true;
    if (mission.expectedGrid) {
      for (let i = 0; i < mission.expectedGrid.length; i++) {
        for (let j = 0; j < mission.expectedGrid[0].length; j++) {
          const parsed = parseNumericInput(answerGrid[i][j]);
          if (!parsed.ok || Math.abs(parsed.value - Number(mission.expectedGrid[i][j])) > 1e-4) {
            ok = false;
          }
        }
      }
    } else if (mission.expectedVector) {
      for (let i = 0; i < mission.expectedVector.length; i++) {
        const parsed = parseNumericInput(answerGrid[i]);
        if (!parsed.ok || Math.abs(parsed.value - Number(mission.expectedVector[i])) > 1e-4) {
          ok = false;
        }
      }
    }

    if (onRecordAttempt) {
      onRecordAttempt({
        topic: mission.topic,
        correct: ok,
        source: 'mission-mode',
        points: ok ? mission.rewardXp : 5,
        label: mission.title,
      });
    }

    if (ok) {
      if (onCompleteMission) {
        onCompleteMission(mission.id, mission.rewardXp);
      }
      setFeedback({
        ok: true,
        msg: `Mission Accomplished! Earned +${mission.rewardXp} XP${
          activeIdx < MISSIONS.length - 1 ? ' and unlocked the next mission!' : '!'
        }`,
      });
    } else {
      setFeedback({
        ok: false,
        msg: 'Mission check failed—review the numbers or open the mission hint.',
      });
    }
  };

  return (
    <div>
      <div className="compat-banner">
        <div className="chip-row">
          <span className="tone-badge tone-purple">
            <Rocket size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            Matrix Mission Journey
          </span>
          <span className="tone-badge tone-emerald">
            Completed: {completedSet.size} / {MISSIONS.length}
          </span>
        </div>
        <span className="tone-badge tone-cyan">
          <Award size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
          Total XP: {progress?.xp || 0}
        </span>
      </div>

      <div className="module-grid">
        {/* Mission Map */}
        <div className="inputs-stack">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Mission Map
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {MISSIONS.map((m, idx) => {
                const unlocked = isUnlocked(idx);
                const done = completedSet.has(m.id);
                const active = idx === activeIdx;
                return (
                  <button
                    key={m.id}
                    type="button"
                    disabled={!unlocked}
                    className={`nav-item${active ? ' active' : ''}`}
                    onClick={() => selectMission(idx)}
                    style={{ opacity: unlocked ? 1 : 0.5, marginBottom: 0 }}
                  >
                    <span className="nav-item-left">
                      <span className="step-num">{m.order}</span>
                      <span>{m.title}</span>
                    </span>
                    <span className="nav-badge">
                      {done ? (
                        <CheckCircle2 size={14} color="#34d399" />
                      ) : unlocked ? (
                        `${m.level} • +${m.rewardXp}XP`
                      ) : (
                        <Lock size={13} />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Active Mission Challenge */}
        <div className="results-stack">
          <div className="panel">
            <div className="panel-header" style={{ marginBottom: 10 }}>
              <div>
                <div className="hero-badge" style={{ marginBottom: 6 }}>
                  Mission {mission.order} • {mission.level} • +{mission.rewardXp} XP
                </div>
                <h3 className="panel-title" style={{ fontSize: '1.15rem' }}>
                  {mission.title}
                </h3>
              </div>
              {completedSet.has(mission.id) && (
                <span className="tone-badge tone-emerald">Completed</span>
              )}
            </div>

            <p style={{ margin: '0 0 14px', fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.55 }}>
              {mission.story}
            </p>

            <div className="chip-row" style={{ gap: 18, alignItems: 'flex-start', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                  Matrix A
                </div>
                <div className="matrix-bracket-wrap">
                  <div
                    className="matrix-grid"
                    style={{ gridTemplateColumns: `repeat(${mission.A[0].length}, minmax(40px, auto))` }}
                  >
                    {mission.A.map((row, r) =>
                      row.map((val, c) => (
                        <div key={`${r}-${c}`} className="matrix-cell-display" style={{ minWidth: 44, padding: '6px 8px' }}>
                          {formatNumber(val)}
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {mission.B && (
                <div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    Matrix B
                  </div>
                  <div className="matrix-bracket-wrap">
                    <div
                      className="matrix-grid"
                      style={{ gridTemplateColumns: `repeat(${mission.B[0].length}, minmax(40px, auto))` }}
                    >
                      {mission.B.map((row, r) =>
                        row.map((val, c) => (
                          <div key={`${r}-${c}`} className="matrix-cell-display" style={{ minWidth: 44, padding: '6px 8px' }}>
                            {formatNumber(val)}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {mission.b && (
                <div>
                  <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    Totals b
                  </div>
                  <div className="matrix-bracket-wrap">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {mission.b.map((val, r) => (
                        <div key={r} className="matrix-cell-display" style={{ minWidth: 44, padding: '6px 8px' }}>
                          {formatNumber(val)}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div style={{ marginBottom: 12 }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, marginBottom: 6 }}>
                Enter Mission Solution:
              </div>
              {mission.expectedGrid ? (
                <div className="matrix-scroll">
                  <div className="matrix-bracket-wrap">
                    <div
                      className="matrix-grid"
                      style={{ gridTemplateColumns: `repeat(${mission.expectedGrid[0].length}, minmax(56px, auto))` }}
                    >
                      {answerGrid.map((row, r) =>
                        row.map((val, c) => (
                          <input
                            key={`${r}-${c}`}
                            type="text"
                            className="matrix-cell-input"
                            style={{ width: 60, minHeight: 38 }}
                            value={val}
                            onChange={(e) => {
                              const v = e.target.value;
                              setAnswerGrid((prev) =>
                                prev.map((pr, ri) =>
                                  ri === r ? pr.map((pc, ci) => (ci === c ? v : pc)) : pr
                                )
                              );
                            }}
                          />
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="chip-row">
                  {mission.varNames.map((vn, idx) => (
                    <label key={vn} className="dim-picker">
                      <span>{vn} =</span>
                      <input
                        type="text"
                        className="text-input mono-input"
                        style={{ width: 70, minHeight: 34 }}
                        value={answerGrid[idx] ?? ''}
                        onChange={(e) => {
                          const v = e.target.value;
                          setAnswerGrid((prev) => prev.map((p, i) => (i === idx ? v : p)));
                        }}
                      />
                    </label>
                  ))}
                </div>
              )}
            </div>

            <div className="chip-row" style={{ marginBottom: 12 }}>
              <button type="button" className="btn btn-primary" onClick={handleCheck}>
                Complete Mission
              </button>
              <button type="button" className="btn" onClick={() => setShowHint((h) => !h)}>
                <HelpCircle size={15} /> {showHint ? 'Hide Hint' : 'Show Hint'}
              </button>
            </div>

            {showHint && (
              <div className="alert alert-info" style={{ marginBottom: 10 }}>
                <HelpCircle size={16} /> <div>{mission.hint}</div>
              </div>
            )}

            {feedback && (
              <div className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}>
                {feedback.ok ? <CheckCircle2 size={17} /> : <XCircle size={17} />}
                <div>{feedback.msg}</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
