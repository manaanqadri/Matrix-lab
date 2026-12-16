import React, { useEffect, useState } from 'react';
import { HelpCircle, CheckCircle2, XCircle, Award } from 'lucide-react';
import { parseNumericInput } from '../engine/matrixMath';

export default function ExplorerPracticeZone({
  lesson,
  lang = 'english',
  answeredQuestions = {},
  lessonScore,
  onSubmitAnswer,
}) {
  const [diffFilter, setDiffFilter] = useState('All');
  const [inputs, setInputs] = useState({});
  const [hintLevels, setHintLevels] = useState({}); // { [qId]: 0 | 1 | 2 }
  const [inputErrors, setInputErrors] = useState({});

  useEffect(() => {
    setInputErrors({});
  }, [lesson.id]);

  const filteredQuestions =
    diffFilter === 'All'
      ? lesson.practiceQuestions
      : lesson.practiceQuestions.filter((q) => q.difficulty === diffFilter);

  const handleRevealHint = (q) => {
    const maxHints = (q.hints?.[lang] || q.hints?.english || []).length;
    setHintLevels((prev) => {
      const cur = prev[q.id] || 0;
      const next = cur >= maxHints ? maxHints : cur + 1;
      return { ...prev, [q.id]: next };
    });
  };

  const handleSubmit = (q) => {
    const raw = inputs[q.id];
    if (q.type === 'mcq') {
      if (!raw) {
        setInputErrors((prev) => ({ ...prev, [q.id]: 'Please choose an option before submitting.' }));
        return;
      }
      setInputErrors((prev) => ({ ...prev, [q.id]: null }));
      const isCorrect = raw === q.correctAnswer;
      onSubmitAnswer(lesson.id, q.id, raw, isCorrect);
      return;
    }

    const parsed = parseNumericInput(raw);
    if (!parsed.ok) {
      setInputErrors((prev) => ({
        ...prev,
        [q.id]: 'Please enter a valid number (for example: 5, -3, or 1/2).',
      }));
      return;
    }
    setInputErrors((prev) => ({ ...prev, [q.id]: null }));
    const isCorrect = Math.abs(parsed.value - Number(q.correctAnswer)) <= 1e-4;
    onSubmitAnswer(lesson.id, q.id, raw, isCorrect);
  };

  const correctCount = lessonScore?.correct || 0;
  const totalCount = lesson.practiceQuestions.length;

  return (
    <div className="panel">
      <div className="panel-header" style={{ marginBottom: 12 }}>
        <div>
          <h3 className="panel-title">
            <Award size={18} color="#34d399" />
            Practice Zone ({correctCount} / {totalCount} Correct)
          </h3>
          <p className="panel-subtitle">
            Answer at least 2 questions correctly to unlock the next level! Use hints anytime without losing access.
          </p>
        </div>

        <div className="chip-row">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map((d) => (
            <button
              key={d}
              type="button"
              className={`chip${diffFilter === d ? ' active' : ''}`}
              onClick={() => setDiffFilter(d)}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {filteredQuestions.map((q, qIdx) => {
          const prevRecord = answeredQuestions[q.id];
          const hintsArr = q.hints?.[lang] || q.hints?.english || [];
          const shownHintCount = hintLevels[q.id] || 0;
          const currentVal = inputs[q.id] ?? (prevRecord ? String(prevRecord.selected) : '');

          return (
            <div
              key={q.id}
              style={{
                padding: '14px 16px',
                borderRadius: 14,
                background: 'rgba(7, 11, 26, 0.72)',
                border: prevRecord
                  ? prevRecord.isCorrect
                    ? '1px solid rgba(52, 211, 153, 0.45)'
                    : '1px solid rgba(251, 113, 133, 0.45)'
                  : '1px solid var(--border-subtle)',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: 8,
                  marginBottom: 8,
                }}
              >
                <span className="tone-badge tone-purple">
                  Question {qIdx + 1} • {q.difficulty} • {q.type === 'mcq' ? 'Multiple Choice' : 'Numerical'}
                </span>
                {prevRecord && (
                  <span className={`tone-badge ${prevRecord.isCorrect ? 'tone-emerald' : 'tone-rose'}`}>
                    {prevRecord.isCorrect ? 'Correct ✓' : 'Try Again'}
                  </span>
                )}
              </div>

              <p style={{ margin: '0 0 12px', fontSize: '0.94rem', fontWeight: 600, lineHeight: 1.5 }}>
                {q.prompt}
              </p>

              {q.matrix && (
                <div className="matrix-scroll" style={{ marginBottom: 12 }}>
                  <div className="matrix-bracket-wrap">
                    <div
                      className="matrix-grid"
                      style={{
                        gridTemplateColumns: `repeat(${q.matrix[0].length}, minmax(46px, auto))`,
                      }}
                    >
                      {q.matrix.map((row, r) =>
                        row.map((val, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="matrix-cell-display"
                            style={{ minWidth: 46, padding: '6px 8px' }}
                          >
                            {val}
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              )}

              {q.type === 'mcq' ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 7, marginBottom: 12 }}>
                  {q.options.map((opt) => {
                    const selected = currentVal === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => setInputs((prev) => ({ ...prev, [q.id]: opt }))}
                        className={`nav-item${selected ? ' active' : ''}`}
                        style={{
                          marginBottom: 0,
                          border: selected ? '1px solid var(--cyan-400)' : '1px solid var(--border-subtle)',
                        }}
                      >
                        <span className="nav-item-left" style={{ whiteSpace: 'normal' }}>
                          <span style={{ whiteSpace: 'normal' }}>{opt}</span>
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="chip-row" style={{ marginBottom: 12 }}>
                  <input
                    type="text"
                    aria-label={`Answer for ${q.id}`}
                    placeholder="Enter number..."
                    className="text-input mono-input"
                    style={{ width: 160 }}
                    value={currentVal}
                    onChange={(e) => setInputs((prev) => ({ ...prev, [q.id]: e.target.value }))}
                  />
                </div>
              )}

              <div className="chip-row" style={{ marginBottom: shownHintCount > 0 || inputErrors[q.id] || prevRecord ? 10 : 0 }}>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => handleSubmit(q)}
                >
                  Check Answer
                </button>
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={shownHintCount >= hintsArr.length}
                  onClick={() => handleRevealHint(q)}
                >
                  <HelpCircle size={14} />
                  {shownHintCount === 0
                    ? 'Hint'
                    : shownHintCount < hintsArr.length
                      ? 'Next Hint'
                      : 'All Hints Shown'}
                </button>
              </div>

              {inputErrors[q.id] && (
                <div className="alert alert-error" style={{ marginBottom: 8 }}>
                  <XCircle size={16} /> <div>{inputErrors[q.id]}</div>
                </div>
              )}

              {shownHintCount > 0 && (
                <div className="alert alert-info" style={{ marginBottom: 8 }}>
                  <HelpCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    {hintsArr.slice(0, shownHintCount).map((h, i) => (
                      <div key={i} style={{ marginBottom: i < shownHintCount - 1 ? 4 : 0 }}>
                        {h}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {prevRecord && (
                <div className={`alert ${prevRecord.isCorrect ? 'alert-success' : 'alert-purple'}`}>
                  {prevRecord.isCorrect ? (
                    <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <XCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <strong>{prevRecord.isCorrect ? 'Well done!' : 'Not quite—here is the solution:'}</strong>{' '}
                    {q.solutionExplain}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
