import React, { useState } from 'react';
import {
  Sparkles,
  Lightbulb,
  HelpCircle,
  CheckCircle2,
  XCircle,
  RefreshCw,
  Eye,
  GraduationCap,
} from 'lucide-react';
import { BEGINNER_CONTENT, generatePracticeProblem } from '../engine/beginnerGuides';
import { formatNumber, parseNumericInput } from '../engine/matrixMath';

export default function BeginnerCoach({
  operation,
  activeStepSummary = null,
  onRecordAttempt = null,
}) {
  const [enabled, setEnabled] = useState(true);
  const [lang, setLang] = useState('english'); // 'english' | 'hinglish'
  const [level, setLevel] = useState('beginner'); // 'beginner' | 'intermediate' | 'advanced'
  const [hintStep, setHintStep] = useState(0);
  const [tryOpen, setTryOpen] = useState(false);
  const [problem, setProblem] = useState(() => generatePracticeProblem(operation, 'beginner'));
  const [userGrid, setUserGrid] = useState(() =>
    problem.expectedGrid
      ? problem.expectedGrid.map((r) => r.map(() => ''))
      : problem.expectedVector.map(() => '')
  );
  const [revealAnswer, setRevealAnswer] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const guide = BEGINNER_CONTENT[operation];
  if (!guide) return null;

  const startNewProblem = (nextLevel = level) => {
    const nextProb = generatePracticeProblem(operation, nextLevel);
    setProblem(nextProb);
    setUserGrid(
      nextProb.expectedGrid
        ? nextProb.expectedGrid.map((r) => r.map(() => ''))
        : nextProb.expectedVector.map(() => '')
    );
    setHintStep(0);
    setRevealAnswer(false);
    setFeedback(null);
  };

  const handleLevelChange = (nextLevel) => {
    setLevel(nextLevel);
    if (tryOpen) startNewProblem(nextLevel);
  };

  const handleCheckPractice = () => {
    if (problem.expectedGrid) {
      let wrong = 0;
      let invalid = false;
      for (let i = 0; i < problem.expectedGrid.length; i++) {
        for (let j = 0; j < problem.expectedGrid[0].length; j++) {
          const parsed = parseNumericInput(userGrid[i][j]);
          if (!parsed.ok) {
            invalid = true;
            break;
          }
          if (Math.abs(parsed.value - Number(problem.expectedGrid[i][j])) > 1e-4) {
            wrong++;
          }
        }
      }
      if (invalid) {
        setFeedback({
          ok: false,
          message:
            lang === 'hinglish'
              ? 'Sabhi cells mein valid number ya fraction bharo (khaali mat chhodo).'
              : 'Please enter a valid number in every answer cell before checking.',
        });
        return;
      }
      const isCorrect = wrong === 0;
      if (onRecordAttempt) {
        onRecordAttempt({
          topic: operation,
          correct: isCorrect,
          source: 'beginner-try',
          points: level === 'advanced' ? 35 : level === 'intermediate' ? 25 : 15,
          label: `${guide.title} (${level})`,
        });
      }
      setFeedback({
        ok: isCorrect,
        message: isCorrect
          ? lang === 'hinglish'
            ? 'Shabash! Bilkul sahi jawab! Har cell ekdum accurate hai.'
            : 'Awesome! Every entry is 100% correct!'
          : lang === 'hinglish'
            ? `${wrong} cell(s) galat hain. Hint dekho ya Reveal Answer try karo!`
            : `${wrong} entry(ies) differ from the exact answer. Try using a hint or check your steps!`,
      });
    } else if (problem.expectedVector) {
      let wrong = 0;
      let invalid = false;
      for (let i = 0; i < problem.expectedVector.length; i++) {
        const parsed = parseNumericInput(userGrid[i]);
        if (!parsed.ok) {
          invalid = true;
          break;
        }
        if (Math.abs(parsed.value - Number(problem.expectedVector[i])) > 1e-4) {
          wrong++;
        }
      }
      if (invalid) {
        setFeedback({
          ok: false,
          message: 'Please enter a valid number for every variable.',
        });
        return;
      }
      const isCorrect = wrong === 0;
      if (onRecordAttempt) {
        onRecordAttempt({
          topic: operation,
          correct: isCorrect,
          source: 'beginner-try',
          points: level === 'advanced' ? 40 : 25,
          label: `Linear System (${level})`,
        });
      }
      setFeedback({
        ok: isCorrect,
        message: isCorrect
          ? 'Exact match! All variable values satisfy the system.'
          : `${wrong} variable(s) need another look. Plug your numbers back into Equation 1 to double check!`,
      });
    }
  };

  return (
    <section className="panel" style={{ marginTop: 18, borderColor: 'rgba(168, 85, 247, 0.4)' }}>
      <div className="panel-header" style={{ marginBottom: enabled ? 12 : 0 }}>
        <div>
          <h3 className="panel-title">
            <GraduationCap size={18} color="#a78bfa" />
            Explain Like I&apos;m a Beginner
            <span className="tone-badge tone-purple">Beginner Coach</span>
          </h3>
          <p className="panel-subtitle">
            Simple English &amp; Hinglish guide, WHY behind every step, real-life example, and Try Yourself mode.
          </p>
        </div>

        <div className="chip-row">
          <button
            type="button"
            className={`btn btn-sm ${enabled ? 'btn-primary' : ''}`}
            onClick={() => setEnabled((v) => !v)}
          >
            <Sparkles size={14} />
            {enabled ? 'Beginner Mode: ON' : 'Beginner Mode: OFF'}
          </button>
        </div>
      </div>

      {enabled && (
        <div>
          {/* Language & Level Controls */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 10,
              marginBottom: 14,
            }}
          >
            <div className="segmented" role="tablist" aria-label="Explanation language">
              <button
                type="button"
                role="tab"
                aria-selected={lang === 'english'}
                className={lang === 'english' ? 'active' : ''}
                onClick={() => setLang('english')}
              >
                Simple English
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={lang === 'hinglish'}
                className={lang === 'hinglish' ? 'active' : ''}
                onClick={() => setLang('hinglish')}
              >
                Hinglish
              </button>
            </div>

            <div className="chip-row">
              <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                Level:
              </span>
              {['beginner', 'intermediate', 'advanced'].map((lvl) => (
                <button
                  key={lvl}
                  type="button"
                  className={`chip${level === lvl ? ' active' : ''}`}
                  onClick={() => handleLevelChange(lvl)}
                >
                  {lvl.charAt(0).toUpperCase() + lvl.slice(1)}
                </button>
              ))}
            </div>
          </div>

          {/* Active Highlighted Step + Simple Formula */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
              gap: 12,
              marginBottom: 12,
            }}
          >
            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid var(--border-mid)',
              }}
            >
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--cyan-400)',
                  marginBottom: 4,
                }}
              >
                Simple Formula
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontWeight: 700,
                  fontSize: '0.92rem',
                  marginBottom: 6,
                }}
              >
                {guide.formula}
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {guide.formulaExplain[lang]}
              </p>
            </div>

            <div
              style={{
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(7, 11, 26, 0.72)',
                border: '1px solid var(--border-subtle)',
              }}
            >
              <div
                style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  color: 'var(--emerald-400)',
                  marginBottom: 4,
                }}
              >
                Real-Life Example
              </div>
              <p style={{ margin: 0, fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {guide.realLife[lang]}
              </p>
            </div>
          </div>

          {/* Highlighted Live Numbers */}
          {activeStepSummary && (
            <div className="alert alert-purple" style={{ marginBottom: 12 }}>
              <Sparkles size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong>Highlighted Current Step: </strong>
                <span style={{ fontFamily: 'var(--font-mono)' }}>{activeStepSummary}</span>
              </div>
            </div>
          )}

          {/* Why Each Step Is Performed */}
          <div className="steps-list" style={{ marginBottom: 12 }}>
            {guide.whySteps[lang].map((line, idx) => (
              <div key={idx} className="step-row">
                <span className="step-num">{idx + 1}</span>
                <span>{line}</span>
              </div>
            ))}
          </div>

          {/* Progressive Hints & Try Yourself Toggle */}
          <div className="chip-row" style={{ marginBottom: 12 }}>
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => setHintStep((h) => (h >= guide.hints[lang].length ? 0 : h + 1))}
            >
              <HelpCircle size={14} />
              {hintStep === 0
                ? 'Show Hint 1'
                : hintStep < guide.hints[lang].length
                  ? 'Show Next Hint'
                  : 'Hide Hints'}
            </button>

            <button
              type="button"
              className={`btn btn-sm ${tryOpen ? 'btn-cyan' : 'btn-primary'}`}
              onClick={() => setTryOpen((v) => !v)}
            >
              <Lightbulb size={14} />
              {tryOpen ? 'Close Try Yourself Mode' : 'Try Yourself Practice'}
            </button>
          </div>

          {hintStep > 0 && (
            <div className="alert alert-info" style={{ marginBottom: 12 }}>
              <HelpCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                {guide.hints[lang].slice(0, hintStep).map((h, i) => (
                  <div key={i} style={{ marginBottom: i < hintStep - 1 ? 4 : 0 }}>
                    {h}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Try Yourself Practice Area */}
          {tryOpen && (
            <div
              style={{
                padding: 14,
                borderRadius: 14,
                background: 'rgba(5, 8, 20, 0.78)',
                border: '1px solid var(--border-mid)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 12,
                }}
              >
                <div>
                  <strong style={{ fontSize: '0.94rem' }}>{problem.prompt}</strong>
                  <span className="tone-badge tone-cyan" style={{ marginLeft: 8 }}>
                    {level}
                  </span>
                </div>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => startNewProblem(level)}
                >
                  <RefreshCw size={13} /> New Question
                </button>
              </div>

              {/* Given Matrices */}
              <div className="chip-row" style={{ gap: 18, alignItems: 'flex-start', marginBottom: 14 }}>
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                    Matrix A
                  </div>
                  <div className="matrix-bracket-wrap">
                    <div
                      className="matrix-grid"
                      style={{
                        gridTemplateColumns: `repeat(${problem.A[0].length}, minmax(40px, auto))`,
                      }}
                    >
                      {problem.A.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="matrix-cell-display"
                            style={{ minWidth: 42, padding: '6px 8px', fontSize: '0.84rem' }}
                          >
                            {formatNumber(val)}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                {problem.B && (
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      Matrix B
                    </div>
                    <div className="matrix-bracket-wrap">
                      <div
                        className="matrix-grid"
                        style={{
                          gridTemplateColumns: `repeat(${problem.B[0].length}, minmax(40px, auto))`,
                        }}
                      >
                        {problem.B.map((row, r) =>
                          row.map((val, c) => (
                            <div
                              key={`${r}-${c}`}
                              className="matrix-cell-display"
                              style={{ minWidth: 42, padding: '6px 8px', fontSize: '0.84rem' }}
                            >
                              {formatNumber(val)}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                )}

                {problem.b && (
                  <div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                      Constants (b)
                    </div>
                    <div className="matrix-bracket-wrap">
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                        {problem.b.map((val, r) => (
                          <div
                            key={r}
                            className="matrix-cell-display"
                            style={{ minWidth: 42, padding: '6px 8px', fontSize: '0.84rem' }}
                          >
                            {formatNumber(val)}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Student Answer Grid */}
              <div style={{ marginBottom: 12 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 6 }}>
                  Your Answer:
                </div>
                {problem.expectedGrid ? (
                  <div className="matrix-scroll">
                    <div className="matrix-bracket-wrap">
                      <div
                        className="matrix-grid"
                        style={{
                          gridTemplateColumns: `repeat(${problem.expectedGrid[0].length}, minmax(54px, auto))`,
                        }}
                      >
                        {userGrid.map((row, r) =>
                          row.map((val, c) => (
                            <input
                              key={`${r}-${c}`}
                              type="text"
                              aria-label={`Practice answer row ${r + 1} col ${c + 1}`}
                              className="matrix-cell-input"
                              style={{ width: 58, minHeight: 38 }}
                              value={val}
                              onChange={(e) => {
                                const v = e.target.value;
                                setUserGrid((prev) =>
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
                    {problem.varNames.map((vName, idx) => (
                      <label key={vName} className="dim-picker">
                        <span>{vName} =</span>
                        <input
                          type="text"
                          className="text-input mono-input"
                          style={{ width: 72, minHeight: 34 }}
                          value={userGrid[idx] ?? ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setUserGrid((prev) => prev.map((x, i) => (i === idx ? val : x)));
                          }}
                        />
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="chip-row" style={{ marginBottom: feedback || revealAnswer ? 12 : 0 }}>
                <button type="button" className="btn btn-sm btn-primary" onClick={handleCheckPractice}>
                  <CheckCircle2 size={14} /> Check Answer
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => setRevealAnswer((v) => !v)}
                >
                  <Eye size={14} /> {revealAnswer ? 'Hide Answer' : 'Reveal Answer'}
                </button>
              </div>

              {feedback && (
                <div
                  className={`alert ${feedback.ok ? 'alert-success' : 'alert-error'}`}
                  style={{ marginBottom: revealAnswer ? 10 : 0 }}
                >
                  {feedback.ok ? (
                    <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
                  ) : (
                    <XCircle size={17} style={{ flexShrink: 0 }} />
                  )}
                  <div>{feedback.message}</div>
                </div>
              )}

              {revealAnswer && (
                <div className="alert alert-info">
                  <Eye size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <strong>Correct Answer:</strong>{' '}
                    <span style={{ fontFamily: 'var(--font-mono)' }}>
                      {problem.expectedGrid
                        ? problem.expectedGrid.map((r) => `[${r.join(', ')}]`).join(' ')
                        : problem.varNames
                            .map((vn, i) => `${vn}=${problem.expectedVector[i]}`)
                            .join(', ')}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
