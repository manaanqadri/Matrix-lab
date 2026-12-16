import React, { useMemo, useState } from 'react';
import {
  SearchCheck,
  AlertCircle,
  CheckCircle2,
  XCircle,
  HelpCircle,
  Eye,
  RotateCcw,
  RefreshCw,
  Trash2,
  TrendingUp,
  ArrowRight,
  Sparkles,
  Info,
} from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';
import {
  analyzeStudentSubmission,
  MISTAKE_DETECTOR_SAMPLES,
} from '../engine/mistakeDetector';
import { generatePracticeProblem } from '../engine/beginnerGuides';
import { analyzeMistakeReport, TOPIC_LABELS } from '../engine/progressStore';
import { formatNumber, resizeGrid } from '../engine/matrixMath';

const TOPICS = [
  { id: 'add', label: 'Addition' },
  { id: 'subtract', label: 'Subtraction' },
  { id: 'multiply', label: 'Multiplication' },
  { id: 'transpose', label: 'Transpose' },
  { id: 'inverse', label: 'Inverse' },
  { id: 'linear-solver', label: 'Linear Solver' },
];

export default function SmartMistakeDetectorModule({
  savedMatrices = [],
  progress,
  onRecordDetectorCheck,
  onClearMistakeHistory,
  onSelectModule,
}) {
  const [topic, setTopic] = useState(MISTAKE_DETECTOR_SAMPLES[0].topic);
  const [lang, setLang] = useState('english'); // 'english' | 'hinglish'
  const [gridA, setGridA] = useState(() => MISTAKE_DETECTOR_SAMPLES[0].A.map((r) => [...r]));
  const [gridB, setGridB] = useState(() => MISTAKE_DETECTOR_SAMPLES[0].B.map((r) => [...r]));
  const [vectorB, setVectorB] = useState(['5', '1']);
  const [studentGrid, setStudentGrid] = useState(() =>
    MISTAKE_DETECTOR_SAMPLES[0].studentGrid.map((r) => [...r])
  );
  const [studentVector, setStudentVector] = useState(['1', '2']);

  const [result, setResult] = useState(() =>
    analyzeStudentSubmission({
      topic: MISTAKE_DETECTOR_SAMPLES[0].topic,
      gridA: MISTAKE_DETECTOR_SAMPLES[0].A,
      gridB: MISTAKE_DETECTOR_SAMPLES[0].B,
      studentGrid: MISTAKE_DETECTOR_SAMPLES[0].studentGrid,
    })
  );
  const [hintStep, setHintStep] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [selectedCell, setSelectedCell] = useState(null);

  const needsB = topic === 'add' || topic === 'subtract' || topic === 'multiply';
  const isLinear = topic === 'linear-solver';

  const report = useMemo(() => analyzeMistakeReport(progress || {}), [progress]);

  const loadTopicProblem = (nextTopic) => {
    setTopic(nextTopic);
    const prob = generatePracticeProblem(nextTopic, 'beginner');
    const strA = prob.A.map((r) => r.map(String));
    setGridA(strA);

    if (prob.B) {
      setGridB(prob.B.map((r) => r.map(String)));
    }
    if (prob.b) {
      setVectorB(prob.b.map(String));
      setStudentVector(prob.b.map(() => ''));
    } else if (prob.expectedGrid) {
      setStudentGrid(prob.expectedGrid.map((r) => r.map(() => '')));
    }
    setResult(null);
    setHintStep(0);
    setShowSolution(false);
    setSelectedCell(null);
  };

  const handleTopicSwitch = (nextTopic) => {
    setTopic(nextTopic);
    setResult(null);
    setHintStep(0);
    setShowSolution(false);
    setSelectedCell(null);

    if (nextTopic === 'inverse') {
      const n = Math.max(2, Math.min(4, gridA.length));
      setGridA((prev) => resizeGrid(prev, n, n, '1'));
      setStudentGrid(Array.from({ length: n }, () => Array.from({ length: n }, () => '0')));
    } else if (nextTopic === 'linear-solver') {
      const n = Math.max(2, Math.min(4, gridA.length));
      setGridA((prev) => resizeGrid(prev, n, n, '1'));
      setVectorB(Array.from({ length: n }, () => '1'));
      setStudentVector(Array.from({ length: n }, () => '0'));
    } else if (nextTopic === 'transpose') {
      setStudentGrid(
        Array.from({ length: gridA[0]?.length || 2 }, () =>
          Array.from({ length: gridA.length || 2 }, () => '0')
        )
      );
    } else if (nextTopic === 'add' || nextTopic === 'subtract') {
      setGridB((prev) => resizeGrid(prev, gridA.length, gridA[0]?.length || 2, '1'));
      setStudentGrid(
        Array.from({ length: gridA.length }, () =>
          Array.from({ length: gridA[0]?.length || 2 }, () => '0')
        )
      );
    } else if (nextTopic === 'multiply') {
      const cA = gridA[0]?.length || 2;
      setGridB((prev) => resizeGrid(prev, cA, Math.max(2, prev[0]?.length || 2), '1'));
      setStudentGrid(
        Array.from({ length: gridA.length }, () =>
          Array.from({ length: Math.max(2, gridB[0]?.length || 2) }, () => '0')
        )
      );
    }
  };

  const handleLoadSample = (sample) => {
    setTopic(sample.topic);
    setGridA(sample.A.map((r) => [...r]));
    if (sample.B) setGridB(sample.B.map((r) => [...r]));
    if (sample.b) setVectorB([...sample.b]);
    if (sample.studentGrid) setStudentGrid(sample.studentGrid.map((r) => [...r]));
    if (sample.studentVector) setStudentVector([...sample.studentVector]);

    const checked = analyzeStudentSubmission({
      topic: sample.topic,
      gridA: sample.A,
      gridB: sample.B || null,
      vectorB: sample.b || null,
      studentGrid: sample.studentGrid || null,
      studentVector: sample.studentVector || null,
    });
    setResult(checked);
    setHintStep(0);
    setShowSolution(false);
    setSelectedCell(null);
  };

  const handleCheckAnswer = () => {
    const checked = analyzeStudentSubmission({
      topic,
      gridA,
      gridB: needsB ? gridB : null,
      vectorB: isLinear ? vectorB : null,
      studentGrid: isLinear ? null : studentGrid,
      studentVector: isLinear ? studentVector : null,
    });
    setResult(checked);
    setHintStep(0);
    setShowSolution(Boolean(checked.isCorrect));
    setSelectedCell(null);

    if (onRecordDetectorCheck) {
      onRecordDetectorCheck({
        topic,
        isCorrect: Boolean(checked.ok && checked.isCorrect),
        errorCategory: checked.errorCategory || 'calculation-error',
        mistakeType: checked.mistakeType || 'Calculation Error',
        summary: checked.summaryEnglish,
      });
    }
  };

  const handleTryAgain = () => {
    setResult(null);
    setHintStep(0);
    setShowSolution(false);
    setSelectedCell(null);
  };

  const handleClearStudentAnswer = () => {
    if (isLinear) {
      setStudentVector((prev) => prev.map(() => ''));
    } else {
      setStudentGrid((prev) => prev.map((r) => r.map(() => '')));
    }
    setResult(null);
    setHintStep(0);
    setShowSolution(false);
  };

  const activeCellInfo =
    selectedCell && result?.cellDiffs?.[selectedCell.row]?.[selectedCell.col];

  const hintsList = result?.hints?.[lang] || result?.hints?.english || [];
  const stepsList = result?.correctSteps?.[lang] || result?.correctSteps?.english || [];

  const categoryBadge = !result
    ? null
    : result.isCorrect
      ? { label: '100% Correct ✓', tone: 'tone-emerald' }
      : result.errorCategory === 'invalid-input'
        ? { label: 'Invalid Input', tone: 'tone-amber' }
        : result.errorCategory === 'dimension-error'
          ? { label: 'Dimension Error', tone: 'tone-rose' }
          : { label: `Calculation Error • ${result.mistakeType}`, tone: 'tone-rose' };

  return (
    <div>
      {/* Controls Banner */}
      <div className="compat-banner">
        <div className="chip-row">
          <span className="tone-badge tone-purple">
            <SearchCheck size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            Rule-Based Mistake Analyzer
          </span>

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
        </div>

        <div className="chip-row">
          <button type="button" className="btn btn-sm btn-cyan" onClick={() => loadTopicProblem(topic)}>
            <RefreshCw size={14} /> New Practice Problem
          </button>
          {MISTAKE_DETECTOR_SAMPLES.map((s) => (
            <button key={s.id} type="button" className="chip" onClick={() => handleLoadSample(s)}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {/* Topic Selector */}
      <div className="chip-row" style={{ marginBottom: 16 }}>
        <span style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)' }}>
          Topic:
        </span>
        {TOPICS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`chip${topic === t.id ? ' active' : ''}`}
            onClick={() => handleTopicSwitch(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Main Checker Grid */}
      <div className="module-grid">
        {/* Left: Problem Inputs + Student Answer */}
        <div className="inputs-stack">
          <MatrixEditor
            title="Problem Matrix A"
            squareOnly={topic === 'inverse'}
            grid={gridA}
            onChange={(g) => {
              setGridA(g);
              setResult(null);
            }}
            cellErrors={result?.cellErrorsA || {}}
            savedMatrices={savedMatrices}
          />

          {needsB && (
            <MatrixEditor
              title="Problem Matrix B"
              grid={gridB}
              onChange={(g) => {
                setGridB(g);
                setResult(null);
              }}
              cellErrors={result?.cellErrorsB || {}}
              savedMatrices={savedMatrices}
            />
          )}

          {isLinear && (
            <div className="panel">
              <h3 className="panel-title" style={{ marginBottom: 10 }}>
                Constants Vector (b)
              </h3>
              <div className="chip-row">
                {gridA.map((_, r) => (
                  <label key={r} className="dim-picker">
                    <span>b{r + 1}</span>
                    <input
                      type="text"
                      className="text-input mono-input"
                      style={{ width: 64, minHeight: 34 }}
                      value={vectorB[r] ?? '0'}
                      onChange={(e) => {
                        const v = e.target.value;
                        setVectorB((prev) =>
                          Array.from({ length: gridA.length }, (_, idx) =>
                            idx === r ? v : prev[idx] ?? '0'
                          )
                        );
                        setResult(null);
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          {!isLinear ? (
            <MatrixEditor
              title="Your Submitted Answer"
              subtitle="Enter your calculated matrix below and click Check My Answer."
              grid={studentGrid}
              onChange={(g) => {
                setStudentGrid(g);
                setResult(null);
              }}
              cellErrors={result?.cellErrorsStudent || {}}
              savedMatrices={savedMatrices}
            />
          ) : (
            <div className="panel">
              <h3 className="panel-title" style={{ marginBottom: 10 }}>
                Your Submitted Variable Answers
              </h3>
              <div className="chip-row">
                {(gridA[0] || []).map((_, idx) => (
                  <label key={idx} className="dim-picker">
                    <span>x{idx + 1} =</span>
                    <input
                      type="text"
                      className="text-input mono-input"
                      style={{ width: 68, minHeight: 34 }}
                      value={studentVector[idx] ?? ''}
                      onChange={(e) => {
                        const v = e.target.value;
                        setStudentVector((prev) =>
                          Array.from({ length: gridA[0].length }, (_, i) =>
                            i === idx ? v : prev[i] ?? ''
                          )
                        );
                        setResult(null);
                      }}
                    />
                  </label>
                ))}
              </div>
            </div>
          )}

          <div className="chip-row">
            <button type="button" className="btn btn-primary" onClick={handleCheckAnswer}>
              <SearchCheck size={16} /> Check My Answer
            </button>
            <button type="button" className="btn btn-cyan" onClick={handleTryAgain}>
              <RotateCcw size={15} /> Try Again
            </button>
            <button type="button" className="btn" onClick={handleClearStudentAnswer}>
              Clear Answer
            </button>
          </div>
        </div>

        {/* Right: Mistake Feedback, Highlighted Cells, Hints, Correct Steps */}
        <div className="results-stack">
          {!result && (
            <div className="panel">
              <div className="alert alert-info">
                <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  Enter your answer on the left (or click a sample mistake above) and press{' '}
                  <strong>Check My Answer</strong> to detect exact mistakes, get hints, and view step-by-step corrections.
                </div>
              </div>
            </div>
          )}

          {result && (
            <>
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 12 }}>
                  <div>
                    <h3 className="panel-title">Mistake Detection Result</h3>
                    <p className="panel-subtitle">
                      Topic: {TOPIC_LABELS[topic] || topic} • Mathematical verification via Math.js
                    </p>
                  </div>
                  {categoryBadge && <span className={`tone-badge ${categoryBadge.tone}`}>{categoryBadge.label}</span>}
                </div>

                <div className={`alert ${result.isCorrect ? 'alert-success' : 'alert-error'}`} style={{ marginBottom: 12 }}>
                  {result.isCorrect ? (
                    <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  ) : (
                    <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
                  )}
                  <div>
                    <strong>{result.isCorrect ? 'Correct Solution!' : result.mistakeType}</strong>
                    <div style={{ marginTop: 4 }}>
                      {lang === 'hinglish' ? result.summaryHinglish : result.summaryEnglish}
                    </div>
                  </div>
                </div>

                {/* Highlighted Matrix Cells (Incorrect in Red, Correct in Green) */}
                {result.cellDiffs && (
                  <div style={{ marginBottom: 12 }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', marginBottom: 6 }}>
                      {result.isCorrect
                        ? 'All cells verified:'
                        : 'Red cells show exactly where your calculation went wrong. Click any cell to see why:'}
                    </div>
                    <div className="matrix-scroll">
                      <div className="matrix-bracket-wrap">
                        <div
                          className="matrix-grid"
                          style={{
                            gridTemplateColumns: `repeat(${result.cellDiffs[0].length}, minmax(66px, auto))`,
                          }}
                        >
                          {result.cellDiffs.map((row) =>
                            row.map((cell) => (
                              <button
                                key={`${cell.row}-${cell.col}`}
                                type="button"
                                onClick={() => setSelectedCell({ row: cell.row, col: cell.col })}
                                className={`matrix-cell-display interactive${
                                  selectedCell?.row === cell.row && selectedCell?.col === cell.col
                                    ? ' selected'
                                    : ''
                                }`}
                                style={{
                                  minWidth: 66,
                                  borderColor: cell.isMatch
                                    ? 'rgba(52, 211, 153, 0.5)'
                                    : 'rgba(251, 113, 133, 0.85)',
                                  background: cell.isMatch
                                    ? 'rgba(52, 211, 153, 0.14)'
                                    : 'rgba(244, 63, 94, 0.2)',
                                }}
                              >
                                <div>{formatNumber(cell.yours, 3)}</div>
                                {!cell.isMatch && (
                                  <div style={{ fontSize: '0.66rem', color: '#fecdd3', marginTop: 2 }}>
                                    ✗ Wrong
                                  </div>
                                )}
                              </button>
                            ))
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {activeCellInfo && (
                  <div className="alert alert-purple" style={{ marginBottom: 12 }}>
                    <Sparkles size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      <strong>
                        Cell ({activeCellInfo.row + 1}, {activeCellInfo.col + 1}):
                      </strong>{' '}
                      {lang === 'hinglish' ? activeCellInfo.reasonHi : activeCellInfo.reasonEn}
                    </div>
                  </div>
                )}

                {/* Highlighted Linear Variables */}
                {result.varDiffs && (
                  <div className="steps-list" style={{ marginBottom: 12 }}>
                    {result.varDiffs.map((vd) => (
                      <div
                        key={vd.name}
                        className="step-row"
                        style={{
                          borderColor: vd.isMatch
                            ? 'rgba(52, 211, 153, 0.4)'
                            : 'rgba(251, 113, 133, 0.7)',
                          background: vd.isMatch
                            ? 'rgba(52, 211, 153, 0.1)'
                            : 'rgba(244, 63, 94, 0.14)',
                        }}
                      >
                        <span className="step-num">{vd.name}</span>
                        <span>
                          Your answer: <strong>{formatNumber(vd.yours, 4)}</strong>{' '}
                          {vd.isMatch ? '✓ Correct' : '✗ Incorrect'}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Gradual Hints BEFORE Revealing Solution */}
                {!result.isCorrect && (
                  <div className="chip-row">
                    {hintsList.length > 0 && (
                      <button
                        type="button"
                        className="btn btn-sm"
                        disabled={hintStep >= hintsList.length}
                        onClick={() => setHintStep((h) => Math.min(hintsList.length, h + 1))}
                      >
                        <HelpCircle size={14} />
                        {hintStep === 0
                          ? 'Get Hint'
                          : hintStep < hintsList.length
                            ? 'Next Hint'
                            : 'All Hints Shown'}
                      </button>
                    )}

                    <button
                      type="button"
                      className="btn btn-sm btn-cyan"
                      onClick={() => setShowSolution((s) => !s)}
                    >
                      <Eye size={14} />
                      {showSolution ? 'Hide Correct Solution' : 'Reveal Correct Solution & Steps'}
                    </button>

                    <button type="button" className="btn btn-sm" onClick={handleTryAgain}>
                      <RotateCcw size={14} /> Try Again
                    </button>
                  </div>
                )}

                {hintStep > 0 && !result.isCorrect && (
                  <div className="alert alert-info" style={{ marginTop: 12 }}>
                    <HelpCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                    <div>
                      {hintsList.slice(0, hintStep).map((h, i) => (
                        <div key={i} style={{ marginBottom: i < hintStep - 1 ? 4 : 0 }}>
                          {h}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Separate Correct Solution & Step-by-Step Panel */}
              {showSolution && (result.correctResult || result.correctVector || stepsList.length > 0) && (
                <div className="panel" style={{ borderColor: 'rgba(52, 211, 153, 0.45)' }}>
                  <div className="panel-header" style={{ marginBottom: 10 }}>
                    <h3 className="panel-title">
                      <CheckCircle2 size={18} color="#34d399" />
                      Correct Solution &amp; Steps
                    </h3>
                    <span className="tone-badge tone-emerald">Verified Steps</span>
                  </div>

                  {result.correctResult && (
                    <div style={{ marginBottom: 14 }}>
                      <MatrixDisplay
                        title="Correct Answer Matrix"
                        matrix={result.correctResult}
                        compact
                      />
                    </div>
                  )}

                  {result.correctVector && (
                    <div className="stat-grid" style={{ marginBottom: 14 }}>
                      {result.correctVector.map((val, idx) => (
                        <div key={idx} className="stat-card">
                          <div className="stat-label">{result.varNames[idx]}</div>
                          <div className="stat-value emerald">
                            {result.varNames[idx]} = {formatNumber(val, 4)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {stepsList.length > 0 && (
                    <div className="steps-list">
                      {stepsList.map((st, idx) => (
                        <div key={idx} className="step-row">
                          <span className="step-num">{idx + 1}</span>
                          <span>{st}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Special Feature: Your Mistake Report & Mistake History */}
      <section className="panel" style={{ marginTop: 22 }} aria-label="Your Mistake Report">
        <div className="panel-header" style={{ marginBottom: 14 }}>
          <div>
            <h3 className="panel-title">
              <TrendingUp size={18} color="#22d3ee" /> Your Mistake Report
            </h3>
            <p className="panel-subtitle">
              Tracks mistakes locally in browser storage (<code>localStorage</code>) to spot repeated patterns and guide your next practice.
            </p>
          </div>
          {(progress?.mistakeHistory || []).length > 0 && onClearMistakeHistory && (
            <button type="button" className="btn btn-sm" onClick={onClearMistakeHistory}>
              <Trash2 size={14} /> Clear Mistake History
            </button>
          )}
        </div>

        <div className="stat-grid" style={{ marginBottom: 16 }}>
          <div className="stat-card">
            <div className="stat-label">Total Mistakes</div>
            <div className="stat-value rose">{report.totalMistakes}</div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Most Common Mistake</div>
            <div className="stat-value purple" style={{ fontSize: '0.96rem' }}>
              {report.mostCommonMistake
                ? `${report.mostCommonMistake.type} (${report.mostCommonMistake.count}×)`
                : 'None recorded yet'}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Improvement Over Time</div>
            <div className="stat-value cyan" style={{ fontSize: '0.94rem' }}>
              {report.improvementOverTime.message}
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-label">Recommended Practice</div>
            <div className="stat-value emerald" style={{ fontSize: '0.96rem' }}>
              {report.recommendedTopic?.label || 'Matrix Addition'}
            </div>
          </div>
        </div>

        <div className="module-grid">
          {/* Topics Needing Improvement + Practice Recommendation CTA */}
          <div className="panel" style={{ padding: 16 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.95rem' }}>
              Topics Needing Improvement &amp; Next Practice
            </h4>
            {report.topicsNeedingImprovement.length === 0 ? (
              <p className="panel-subtitle" style={{ marginBottom: 12 }}>
                No repeated weak topics recorded yet. Check a problem above to build your report!
              </p>
            ) : (
              <div className="steps-list" style={{ marginBottom: 12 }}>
                {report.topicsNeedingImprovement.map((t) => (
                  <div key={t.id} className="step-row" style={{ justifyContent: 'space-between' }}>
                    <span>
                      <strong>{t.label}</strong> — {t.mistakes} mistake(s)
                      {t.accuracy !== null ? ` • ${t.accuracy}% accuracy` : ''}
                    </span>
                    <button
                      type="button"
                      className="chip"
                      onClick={() => loadTopicProblem(t.id)}
                    >
                      Practice Here
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div className="chip-row">
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={() => loadTopicProblem(report.recommendedTopic?.id || 'add')}
              >
                Practice Recommended: {report.recommendedTopic?.label || 'Matrix Addition'}
              </button>
              {onSelectModule && report.recommendedTopic?.id && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => onSelectModule(report.recommendedTopic.id)}
                >
                  Open {report.recommendedTopic.label} <ArrowRight size={13} />
                </button>
              )}
            </div>
          </div>

          {/* Mistake History */}
          <div className="panel" style={{ padding: 16 }}>
            <h4 style={{ margin: '0 0 10px', fontSize: '0.95rem' }}>
              Mistake History ({(progress?.mistakeHistory || []).length})
            </h4>
            {(progress?.mistakeHistory || []).length === 0 ? (
              <p className="panel-subtitle">
                No mistakes logged yet. Any incorrect submission will appear here for review.
              </p>
            ) : (
              <div className="steps-list">
                {(progress?.mistakeHistory || []).slice(0, 8).map((err) => (
                  <div key={err.id} className="step-row">
                    <span
                      className="step-num"
                      style={{ background: 'rgba(244, 63, 94, 0.22)', color: '#fecdd3' }}
                    >
                      <XCircle size={12} />
                    </span>
                    <div>
                      <div style={{ color: 'var(--text-primary)', fontWeight: 600 }}>
                        {TOPIC_LABELS[err.topic] || err.topic} • {err.mistakeType}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                        {err.summary}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
