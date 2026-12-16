import React, { useState } from 'react';
import { Bot, Send, KeyRound, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { answerRuleBasedTutor } from '../engine/tutorEngine';
import { formatNumber, parseNumericInput } from '../engine/matrixMath';

const QUICK_QUESTIONS = [
  'How does matrix multiplication work?',
  'Explain matrix transpose with an example',
  'How do I solve linear equations using Gauss-Jordan?',
  'What is the difference between rank and determinant?',
  'Compute [[1, 2], [3, 4]] + [[5, -1], [0, 2]]',
];

export default function AiTutorModule({ onRecordAttempt }) {
  const envKey = typeof import.meta !== 'undefined' ? import.meta.env?.VITE_GEMINI_API_KEY || '' : '';
  const [apiKey, setApiKey] = useState(envKey);
  const [useExternalApi, setUseExternalApi] = useState(Boolean(envKey));
  const [showKeyConfig, setShowKeyConfig] = useState(false);

  const [lang, setLang] = useState('english'); // 'english' | 'hinglish'
  const [question, setQuestion] = useState(QUICK_QUESTIONS[0]);
  const [response, setResponse] = useState(() => answerRuleBasedTutor(QUICK_QUESTIONS[0], 'english'));
  const [loadingApi, setLoadingApi] = useState(false);
  const [apiError, setApiError] = useState(null);

  const [practiceAns, setPracticeAns] = useState(() =>
    response.practice?.expectedGrid ? response.practice.expectedGrid.map((r) => r.map(() => '')) : []
  );
  const [practiceFeedback, setPracticeFeedback] = useState(null);

  const resetPracticeFor = (prob) => {
    setPracticeFeedback(null);
    if (!prob) {
      setPracticeAns([]);
      return;
    }
    setPracticeAns(
      prob.expectedGrid ? prob.expectedGrid.map((r) => r.map(() => '')) : prob.expectedVector.map(() => '')
    );
  };

  const askTutor = async (qText = question, targetLang = lang) => {
    setApiError(null);

    if (useExternalApi && apiKey.trim()) {
      setLoadingApi(true);
      try {
        const prompt = `You are a friendly undergraduate mathematics tutor for MatrixLab. Answer in ${
          targetLang === 'hinglish' ? 'clear Hinglish (Hindi + English mix)' : 'simple beginner-friendly English'
        }. Include a concise explanation, the formula, and a short worked example.\n\nStudent Question: ${qText}`;

        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(
            apiKey.trim()
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
            }),
          }
        );

        if (!res.ok) {
          throw new Error(`Gemini API returned HTTP ${res.status}`);
        }
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error('Empty response from Gemini API.');

        const fallbackPractice = answerRuleBasedTutor(qText, targetLang).practice;
        setResponse({
          title: 'Gemini AI Tutor Response',
          formula: 'External API Response',
          explanation: text,
          example: '',
          practice: fallbackPractice,
          modeLabel: 'Connected: External Gemini API',
        });
        resetPracticeFor(fallbackPractice);
        setLoadingApi(false);
        return;
      } catch (err) {
        setApiError(
          `External AI API request failed (${err.message}). Falling back to Local Rule-Based Tutor Mode.`
        );
        setLoadingApi(false);
      }
    }

    const ruleRes = answerRuleBasedTutor(qText, targetLang);
    setResponse(ruleRes);
    resetPracticeFor(ruleRes.practice);
  };

  const checkPractice = () => {
    const prob = response?.practice;
    if (!prob) return;
    let ok = true;
    if (prob.expectedGrid) {
      for (let i = 0; i < prob.expectedGrid.length; i++) {
        for (let j = 0; j < prob.expectedGrid[0].length; j++) {
          const p = parseNumericInput(practiceAns[i]?.[j]);
          if (!p.ok || Math.abs(p.value - Number(prob.expectedGrid[i][j])) > 1e-4) ok = false;
        }
      }
    } else if (prob.expectedVector) {
      for (let i = 0; i < prob.expectedVector.length; i++) {
        const p = parseNumericInput(practiceAns[i]);
        if (!p.ok || Math.abs(p.value - Number(prob.expectedVector[i])) > 1e-4) ok = false;
      }
    }
    if (onRecordAttempt) {
      onRecordAttempt({
        topic: prob.operation,
        correct: ok,
        source: 'ai-tutor',
        points: ok ? 20 : 5,
        label: `Tutor Practice (${prob.operation})`,
      });
    }
    setPracticeFeedback({
      ok,
      msg: ok
        ? 'Great job! Your practice answer is completely correct.'
        : 'Not quite—check your row/column numbers and try again!',
    });
  };

  return (
    <div>
      <div className="compat-banner">
        <div className="chip-row">
          <span className={`tone-badge ${useExternalApi && apiKey ? 'tone-emerald' : 'tone-amber'}`}>
            <Bot size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            {useExternalApi && apiKey
              ? 'External Gemini API Configured'
              : 'Rule-Based Tutor Mode (No External AI API Configured)'}
          </span>

          <div className="segmented" role="tablist" aria-label="Tutor language">
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'english'}
              className={lang === 'english' ? 'active' : ''}
              onClick={() => {
                setLang('english');
                askTutor(question, 'english');
              }}
            >
              Simple English
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === 'hinglish'}
              className={lang === 'hinglish' ? 'active' : ''}
              onClick={() => {
                setLang('hinglish');
                askTutor(question, 'hinglish');
              }}
            >
              Hinglish
            </button>
          </div>
        </div>

        <button type="button" className="btn btn-sm" onClick={() => setShowKeyConfig((s) => !s)}>
          <KeyRound size={14} /> {showKeyConfig ? 'Hide API Settings' : 'Configure Optional AI API'}
        </button>
      </div>

      {showKeyConfig && (
        <div className="panel" style={{ marginBottom: 16 }}>
          <h3 className="panel-title" style={{ marginBottom: 6 }}>
            Optional External AI API Configuration
          </h3>
          <p className="panel-subtitle" style={{ marginBottom: 10 }}>
            By default, MatrixLab runs an honest, offline <strong>Rule-Based Math Tutor</strong>. To
            enable live LLM answers, paste a Google Gemini API key (kept in memory only) or set{' '}
            <code>VITE_GEMINI_API_KEY</code> in your environment.
          </p>
          <div className="chip-row">
            <input
              type="password"
              className="text-input"
              style={{ flex: '1 1 240px' }}
              placeholder="Optional Gemini API Key (AIza...)"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
            />
            <button
              type="button"
              className={`btn btn-sm ${useExternalApi ? 'btn-primary' : ''}`}
              disabled={!apiKey.trim()}
              onClick={() => setUseExternalApi((v) => !v)}
            >
              {useExternalApi ? 'External API: Enabled' : 'Use External API'}
            </button>
          </div>
        </div>
      )}

      {apiError && (
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          <AlertCircle size={17} /> <div>{apiError}</div>
        </div>
      )}

      <div className="module-grid">
        {/* Left: Ask Question */}
        <div className="inputs-stack">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              Ask Your Matrix Question
            </h3>
            <textarea
              rows={4}
              aria-label="Tutor question"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask about formulas, concepts, or paste [[1,2],[3,4]] + [[5,6],[7,8]]"
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--border-mid)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                fontSize: '0.88rem',
                marginBottom: 10,
              }}
            />

            <button
              type="button"
              className="btn btn-primary"
              disabled={loadingApi}
              onClick={() => askTutor(question, lang)}
            >
              <Send size={15} /> {loadingApi ? 'Asking Gemini API...' : 'Ask Tutor'}
            </button>

            <div style={{ marginTop: 14 }}>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, marginBottom: 6 }}>
                Popular Questions:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {QUICK_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="chip"
                    style={{ justifyContent: 'flex-start', textAlign: 'left' }}
                    onClick={() => {
                      setQuestion(q);
                      askTutor(q, lang);
                    }}
                  >
                    <Sparkles size={12} /> {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Structured Tutor Answer + Practice Question */}
        <div className="results-stack">
          {response && (
            <>
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="panel-title">{response.title}</h3>
                    <p className="panel-subtitle">{response.modeLabel}</p>
                  </div>
                </div>

                {response.formula && (
                  <div
                    style={{
                      padding: '10px 12px',
                      borderRadius: 10,
                      background: 'rgba(139,92,246,0.12)',
                      border: '1px solid var(--border-mid)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.86rem',
                      marginBottom: 12,
                    }}
                  >
                    <strong>Formula:</strong> {response.formula}
                  </div>
                )}

                <div style={{ whiteSpace: 'pre-line', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 12 }}>
                  {response.explanation}
                </div>

                {response.example && (
                  <div
                    style={{
                      padding: '12px 14px',
                      borderRadius: 12,
                      background: 'rgba(7,11,26,0.72)',
                      border: '1px solid var(--border-subtle)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.82rem',
                      whiteSpace: 'pre-line',
                      lineHeight: 1.55,
                    }}
                  >
                    <strong style={{ color: 'var(--cyan-400)', display: 'block', marginBottom: 4 }}>
                      Worked Example:
                    </strong>
                    {response.example}
                  </div>
                )}
              </div>

              {response.practice && (
                <div className="panel">
                  <h3 className="panel-title" style={{ marginBottom: 8 }}>
                    Quick Practice Question: {response.practice.prompt}
                  </h3>
                  <div className="chip-row" style={{ gap: 16, alignItems: 'flex-start', marginBottom: 12 }}>
                    <div className="matrix-bracket-wrap">
                      <div
                        className="matrix-grid"
                        style={{ gridTemplateColumns: `repeat(${response.practice.A[0].length}, minmax(38px, auto))` }}
                      >
                        {response.practice.A.map((r, ri) =>
                          r.map((v, ci) => (
                            <div key={`${ri}-${ci}`} className="matrix-cell-display" style={{ minWidth: 40, padding: '6px' }}>
                              {formatNumber(v)}
                            </div>
                          ))
                        )}
                      </div>
                    </div>

                    {response.practice.B && (
                      <div className="matrix-bracket-wrap">
                        <div
                          className="matrix-grid"
                          style={{ gridTemplateColumns: `repeat(${response.practice.B[0].length}, minmax(38px, auto))` }}
                        >
                          {response.practice.B.map((r, ri) =>
                            r.map((v, ci) => (
                              <div key={`${ri}-${ci}`} className="matrix-cell-display" style={{ minWidth: 40, padding: '6px' }}>
                                {formatNumber(v)}
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  {response.practice.expectedGrid ? (
                    <div className="matrix-scroll" style={{ marginBottom: 10 }}>
                      <div className="matrix-bracket-wrap">
                        <div
                          className="matrix-grid"
                          style={{
                            gridTemplateColumns: `repeat(${response.practice.expectedGrid[0].length}, minmax(52px, auto))`,
                          }}
                        >
                          {practiceAns.map((row, ri) =>
                            row.map((val, ci) => (
                              <input
                                key={`${ri}-${ci}`}
                                type="text"
                                className="matrix-cell-input"
                                style={{ width: 54, minHeight: 36 }}
                                value={val}
                                onChange={(e) => {
                                  const v = e.target.value;
                                  setPracticeAns((prev) =>
                                    prev.map((pr, r2) =>
                                      r2 === ri ? pr.map((pc, c2) => (c2 === ci ? v : pc)) : pr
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
                    <div className="chip-row" style={{ marginBottom: 10 }}>
                      {response.practice.varNames.map((vn, idx) => (
                        <label key={vn} className="dim-picker">
                          <span>{vn} =</span>
                          <input
                            type="text"
                            className="text-input mono-input"
                            style={{ width: 64, minHeight: 34 }}
                            value={practiceAns[idx] ?? ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              setPracticeAns((prev) => prev.map((p, i) => (i === idx ? v : p)));
                            }}
                          />
                        </label>
                      ))}
                    </div>
                  )}

                  <button type="button" className="btn btn-sm btn-primary" onClick={checkPractice}>
                    Check Practice Answer
                  </button>

                  {practiceFeedback && (
                    <div className={`alert ${practiceFeedback.ok ? 'alert-success' : 'alert-error'}`} style={{ marginTop: 10 }}>
                      <CheckCircle2 size={16} /> <div>{practiceFeedback.msg}</div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
