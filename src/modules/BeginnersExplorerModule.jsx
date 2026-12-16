import React, { useEffect, useState } from 'react';
import {
  Compass,
  Play,
  ArrowRight,
  Lock,
  CheckCircle2,
  Sparkles,
  BookOpen,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
} from 'lucide-react';
import { EXPLORER_LESSONS } from '../engine/beginnersExplorerData';
import {
  loadExplorerState,
  saveExplorerState,
  createInitialExplorerState,
  isExplorerLessonUnlocked,
  recordExplorerAnswer,
} from '../engine/beginnersExplorerStore';
import ExplorerPlayground from '../components/ExplorerPlayground';
import ExplorerPracticeZone from '../components/ExplorerPracticeZone';

export default function BeginnersExplorerModule({ onRecordAttempt }) {
  const [explorerState, setExplorerState] = useState(() => loadExplorerState());
  const [viewMode, setViewMode] = useState('dashboard'); // 'dashboard' | 'lesson'

  useEffect(() => {
    saveExplorerState(explorerState);
  }, [explorerState]);

  const lang = explorerState.language || 'english';
  const completedIds = explorerState.completedLessonIds || [];
  const totalLessons = EXPLORER_LESSONS.length;

  const activeIdx = Math.max(
    0,
    EXPLORER_LESSONS.findIndex((l) => l.id === explorerState.activeLessonId)
  );
  const activeLesson = EXPLORER_LESSONS[activeIdx];

  const totalScore = EXPLORER_LESSONS.reduce(
    (sum, l) => sum + (explorerState.lessonScores?.[l.id]?.correct || 0),
    0
  );
  const totalPossible = EXPLORER_LESSONS.reduce(
    (sum, l) => sum + l.practiceQuestions.length,
    0
  );

  // Next unlocked incomplete lesson for "Continue Learning"
  const nextTargetLesson =
    EXPLORER_LESSONS.find(
      (l, idx) =>
        isExplorerLessonUnlocked(EXPLORER_LESSONS, idx, completedIds) &&
        !completedIds.includes(l.id)
    ) || EXPLORER_LESSONS[activeIdx];

  const handleOpenLesson = (lessonId, idx) => {
    if (!isExplorerLessonUnlocked(EXPLORER_LESSONS, idx, completedIds)) return;
    setExplorerState((prev) => ({
      ...prev,
      started: true,
      activeLessonId: lessonId,
    }));
    setViewMode('lesson');
  };

  const handleStartOrContinue = () => {
    const idx = EXPLORER_LESSONS.findIndex((l) => l.id === nextTargetLesson.id);
    handleOpenLesson(nextTargetLesson.id, idx);
  };

  const handleSubmitPractice = (lessonId, questionId, selected, isCorrect) => {
    setExplorerState((prev) =>
      recordExplorerAnswer(prev, EXPLORER_LESSONS, lessonId, questionId, selected, isCorrect)
    );
    if (onRecordAttempt) {
      const topicMap = {
        'be-intro': 'add',
        'be-order': 'add',
        'be-positions': 'transpose',
        'be-types': 'transpose',
        'be-add-sub': 'add',
        'be-transpose': 'transpose',
      };
      onRecordAttempt({
        topic: topicMap[lessonId] || 'add',
        correct: isCorrect,
        source: 'beginners-explorer',
        points: isCorrect ? 20 : 5,
        label: `Beginners Explorer (${lessonId})`,
      });
    }
  };

  const handleResetExplorer = () => {
    setExplorerState(createInitialExplorerState());
    setViewMode('dashboard');
  };

  const progressPct = Math.round((completedIds.length / totalLessons) * 100);
  const nextLessonUnlocked =
    activeIdx < totalLessons - 1 &&
    isExplorerLessonUnlocked(EXPLORER_LESSONS, activeIdx + 1, completedIds);

  return (
    <div>
      {/* Top Explorer Controls */}
      <div className="compat-banner">
        <div className="chip-row">
          <span className="tone-badge tone-cyan">
            <Compass size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            Beginners Explorer • Start From Zero
          </span>

          <div className="segmented" role="tablist" aria-label="Beginners Explorer language">
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'english'}
              className={lang === 'english' ? 'active' : ''}
              onClick={() => setExplorerState((p) => ({ ...p, language: 'english' }))}
            >
              Simple English
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'hinglish'}
              className={lang === 'hinglish' ? 'active' : ''}
              onClick={() => setExplorerState((p) => ({ ...p, language: 'hinglish' }))}
            >
              Hinglish
            </button>
          </div>
        </div>

        <div className="chip-row">
          <button
            type="button"
            className={`btn btn-sm ${viewMode === 'dashboard' ? 'btn-primary' : ''}`}
            onClick={() => setViewMode('dashboard')}
          >
            <LayoutGrid size={14} /> Learning Dashboard
          </button>
          <button type="button" className="btn btn-sm btn-cyan" onClick={handleStartOrContinue}>
            <Play size={14} />
            {explorerState.started || completedIds.length > 0
              ? 'Continue Learning'
              : 'Start Learning'}
          </button>
          <button type="button" className="btn btn-sm" onClick={handleResetExplorer}>
            <RotateCcw size={14} /> Reset Progress
          </button>
        </div>
      </div>

      {viewMode === 'dashboard' ? (
        <div>
          {/* Learning Dashboard Hero */}
          <section className="hero-banner">
            <div className="hero-badge">
              <Sparkles size={14} />
              Zero Prior Knowledge Needed • Interactive Learning Journey
            </div>
            <h2 className="hero-title">Beginners Explorer – Master Matrices From Scratch</h2>
            <p className="hero-copy">
              {lang === 'hinglish'
                ? 'Agar aapne pehle kabhi matrices nahi padhe hain, toh yahan se shuru karo! Step-by-step visual examples, interactive playground aur fun practice quizzes ke saath beginner se advanced level tak unlock karo.'
                : 'Never studied matrices before? Start right here! Learn rows, columns, positions, matrix types, and core operations with interactive diagrams, live editing, gradual hints, and unlockable levels.'}
            </p>

            <div className="chip-row">
              <button type="button" className="btn btn-primary" onClick={handleStartOrContinue}>
                <Play size={16} />
                {explorerState.started || completedIds.length > 0
                  ? `Continue Learning (Lesson ${nextTargetLesson.order})`
                  : 'Start Learning (Lesson 1)'}
                <ArrowRight size={16} />
              </button>
            </div>

            <div className="stat-grid" style={{ marginTop: 20 }}>
              <div className="stat-card">
                <div className="stat-label">Completed Lessons</div>
                <div className="stat-value emerald">
                  {completedIds.length} / {totalLessons}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Practice Score</div>
                <div className="stat-value cyan">
                  {totalScore} / {totalPossible}
                </div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Journey Progress</div>
                <div className="stat-value purple">{progressPct}%</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Current Level</div>
                <div className="stat-value">{nextTargetLesson.level}</div>
              </div>
            </div>
          </section>

          {/* Visual Learning Journey Path */}
          <div style={{ marginBottom: 14 }}>
            <h3 style={{ margin: 0, fontSize: '1.08rem', fontWeight: 700 }}>
              Your Structured Learning Journey (Beginner → Intermediate → Advanced)
            </h3>
            <p style={{ margin: '3px 0 0', fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
              Complete at least 2 practice questions in a lesson to unlock the next level. You can revisit completed lessons anytime.
            </p>
          </div>

          <section className="modules-grid" aria-label="Beginners Explorer Learning Path" style={{ marginBottom: 22 }}>
            {EXPLORER_LESSONS.map((lesson, idx) => {
              const unlocked = isExplorerLessonUnlocked(EXPLORER_LESSONS, idx, completedIds);
              const completed = completedIds.includes(lesson.id);
              const scoreObj = explorerState.lessonScores?.[lesson.id];

              const statusLabel = completed ? 'Completed' : unlocked ? 'Available' : 'Locked';
              const statusTone = completed
                ? 'tone-emerald'
                : unlocked
                  ? 'tone-cyan'
                  : 'tone-purple';

              return (
                <button
                  key={lesson.id}
                  type="button"
                  disabled={!unlocked}
                  className="module-card"
                  onClick={() => handleOpenLesson(lesson.id, idx)}
                  style={{ opacity: unlocked ? 1 : 0.56, cursor: unlocked ? 'pointer' : 'not-allowed' }}
                >
                  <div>
                    <div className="module-card-top" style={{ marginBottom: 10 }}>
                      <div className="module-icon-box">
                        {completed ? (
                          <CheckCircle2 size={20} color="#34d399" />
                        ) : unlocked ? (
                          <BookOpen size={20} />
                        ) : (
                          <Lock size={19} />
                        )}
                      </div>
                      <span className={`tone-badge ${statusTone}`}>{statusLabel}</span>
                    </div>

                    <div style={{ fontSize: '0.73rem', color: 'var(--purple-400)', fontWeight: 700, marginBottom: 4 }}>
                      Lesson {lesson.order} • {lesson.level}
                    </div>
                    <h3>{lesson.title}</h3>
                    <p style={{ marginBottom: 10 }}>{lesson.shortDesc}</p>

                    {scoreObj && (
                      <div style={{ fontSize: '0.76rem', color: 'var(--cyan-400)', fontFamily: 'var(--font-mono)' }}>
                        Score: {scoreObj.correct} / {scoreObj.total}
                      </div>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 6,
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      color: unlocked ? 'var(--cyan-400)' : 'var(--text-muted)',
                    }}
                  >
                    {completed
                      ? 'Revisit Lesson'
                      : unlocked
                        ? 'Open Lesson'
                        : `Complete Lesson ${lesson.order - 1} to Unlock`}
                    {unlocked && <ArrowRight size={14} />}
                  </div>
                </button>
              );
            })}
          </section>

          {/* Topic-Wise Progress Summary */}
          <section className="panel">
            <h3 className="panel-title" style={{ marginBottom: 12 }}>
              Topic-Wise Progress (Completed &amp; Pending)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {EXPLORER_LESSONS.map((lesson, idx) => {
                const done = completedIds.includes(lesson.id);
                const unlocked = isExplorerLessonUnlocked(EXPLORER_LESSONS, idx, completedIds);
                const sc = explorerState.lessonScores?.[lesson.id] || {
                  correct: 0,
                  total: lesson.practiceQuestions.length,
                };
                const pct = Math.round((sc.correct / sc.total) * 100);
                return (
                  <div key={lesson.id}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: '0.82rem',
                        marginBottom: 4,
                        gap: 8,
                        flexWrap: 'wrap',
                      }}
                    >
                      <span>
                        <strong>
                          {lesson.order}. {lesson.title}
                        </strong>{' '}
                        <span className="nav-badge">{lesson.level}</span>
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', color: done ? 'var(--emerald-400)' : 'var(--text-secondary)' }}>
                        {done ? 'Completed' : unlocked ? 'Pending (Unlocked)' : 'Locked'} • {sc.correct}/{sc.total}
                      </span>
                    </div>
                    <div style={{ height: 8, borderRadius: 99, background: 'rgba(139, 92, 246, 0.14)' }}>
                      <div
                        style={{
                          height: '100%',
                          width: `${pct}%`,
                          borderRadius: 99,
                          background: done
                            ? 'linear-gradient(90deg, #10b981, #22d3ee)'
                            : 'linear-gradient(90deg, var(--purple-500), var(--cyan-400))',
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      ) : (
        /* Active Lesson Workspace */
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Lesson Stepper Bar */}
          <div className="panel" style={{ padding: '14px 18px' }}>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: 10,
              }}
            >
              <div>
                <div className="hero-badge" style={{ marginBottom: 6 }}>
                  Lesson {activeLesson.order} of {totalLessons} • {activeLesson.level} Level
                </div>
                <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>
                  {activeLesson.title}
                </h2>
              </div>

              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn-sm"
                  disabled={activeIdx === 0}
                  onClick={() => handleOpenLesson(EXPLORER_LESSONS[activeIdx - 1].id, activeIdx - 1)}
                >
                  <ChevronLeft size={14} /> Previous
                </button>
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  disabled={!nextLessonUnlocked}
                  onClick={() => handleOpenLesson(EXPLORER_LESSONS[activeIdx + 1].id, activeIdx + 1)}
                >
                  {activeIdx === totalLessons - 1
                    ? 'Final Lesson'
                    : nextLessonUnlocked
                      ? 'Next Lesson'
                      : 'Complete Practice to Unlock Next'}
                  <ChevronRight size={14} />
                </button>
              </div>
            </div>
          </div>

          {/* 1. Start From Zero Explanation & Visual Example */}
          <div className="module-grid">
            <div className="panel">
              <h3 className="panel-title" style={{ marginBottom: 10 }}>
                1. Start From Zero ({lang === 'hinglish' ? 'Hinglish' : 'Simple English'})
              </h3>
              <p style={{ margin: '0 0 12px', fontSize: '0.92rem', lineHeight: 1.6 }}>
                {activeLesson.intro[lang]}
              </p>

              <div className="alert alert-info" style={{ marginBottom: 12 }}>
                <div>
                  <strong style={{ display: 'block', marginBottom: 3 }}>Why is this used?</strong>
                  {activeLesson.whyUsed[lang]}
                </div>
              </div>

              <div className="alert alert-purple" style={{ marginBottom: 12 }}>
                <div>
                  <strong style={{ display: 'block', marginBottom: 3 }}>Real-Life Example</strong>
                  {activeLesson.realLifeStory[lang]}
                </div>
              </div>

              <div className="steps-list">
                {activeLesson.keyConcepts.map((kc) => (
                  <div key={kc.term} className="step-row">
                    <span className="step-num">★</span>
                    <span>
                      <strong>{kc.term}:</strong>{' '}
                      {lang === 'hinglish' ? kc.meaningHinglish : kc.meaningEnglish}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Visual Diagram Card */}
            <div className="panel">
              <h3 className="panel-title" style={{ marginBottom: 10 }}>
                2. Visual Diagram: {activeLesson.visualExample.title}
              </h3>

              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  gap: 14,
                  marginBottom: 14,
                }}
              >
                <div className="matrix-scroll">
                  <div className="matrix-bracket-wrap">
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      {activeLesson.visualExample.colLabels && (
                        <div style={{ display: 'flex', gap: 7, marginBottom: 2 }}>
                          {activeLesson.visualExample.colLabels.map((lbl) => (
                            <div
                              key={lbl}
                              style={{
                                minWidth: 56,
                                textAlign: 'center',
                                fontSize: '0.72rem',
                                fontWeight: 700,
                                color: 'var(--cyan-400)',
                              }}
                            >
                              {lbl}
                            </div>
                          ))}
                        </div>
                      )}
                      {activeLesson.visualExample.matrix.map((row, r) => (
                        <div key={r} style={{ display: 'flex', alignItems: 'center', gap: 7 }}>
                          {row.map((val, c) => (
                            <div
                              key={c}
                              className="matrix-cell-display"
                              style={{
                                minWidth: 56,
                                padding: '8px 10px',
                                background:
                                  r === 0
                                    ? 'rgba(34, 211, 238, 0.14)'
                                    : 'rgba(139, 92, 246, 0.14)',
                                borderColor:
                                  r === 0
                                    ? 'rgba(34, 211, 238, 0.35)'
                                    : 'rgba(139, 92, 246, 0.35)',
                              }}
                            >
                              {val}
                            </div>
                          ))}
                          {activeLesson.visualExample.rowLabels?.[r] && (
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: 4 }}>
                              ← {activeLesson.visualExample.rowLabels[r]}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {activeLesson.visualExample.matrixB && (
                  <>
                    <span style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--purple-400)' }}>
                      +
                    </span>
                    <div className="matrix-bracket-wrap">
                      <div
                        className="matrix-grid"
                        style={{
                          gridTemplateColumns: `repeat(${activeLesson.visualExample.matrixB[0].length}, minmax(52px, auto))`,
                        }}
                      >
                        {activeLesson.visualExample.matrixB.map((row, r) =>
                          row.map((val, c) => (
                            <div key={`${r}-${c}`} className="matrix-cell-display" style={{ minWidth: 52 }}>
                              {val}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              <div className="alert alert-success">
                <CheckCircle2 size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  {lang === 'hinglish'
                    ? activeLesson.visualExample.captionHinglish
                    : activeLesson.visualExample.captionEnglish}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Interactive Matrix Playground */}
          <ExplorerPlayground config={activeLesson.playgroundConfig} lang={lang} />

          {/* 4. Practice Zone */}
          <ExplorerPracticeZone
            lesson={activeLesson}
            lang={lang}
            answeredQuestions={explorerState.answeredQuestions}
            lessonScore={explorerState.lessonScores?.[activeLesson.id]}
            onSubmitAnswer={handleSubmitPractice}
          />
        </div>
      )}
    </div>
  );
}
