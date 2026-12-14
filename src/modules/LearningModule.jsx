import React, { useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Lightbulb,
  ArrowRight,
} from 'lucide-react';
import { MATRIX_LESSONS } from '../engine/lessons';

export default function LearningModule({ onSelectModule }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const lesson = MATRIX_LESSONS[currentIndex];
  const total = MATRIX_LESSONS.length;
  const progressPct = Math.round(((currentIndex + 1) / total) * 100);

  const handlePrev = () => {
    setCurrentIndex((i) => Math.max(0, i - 1));
  };

  const handleNext = () => {
    setCurrentIndex((i) => Math.min(total - 1, i + 1));
  };

  return (
    <div>
      {/* Lesson Header & Progress */}
      <div className="compat-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <span className="tone-badge tone-purple">
            <BookOpen size={13} style={{ marginRight: 5, verticalAlign: '-2px' }} />
            Lesson {lesson.number} of {total}
          </span>
          <span style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
            Progress: <strong style={{ color: 'var(--cyan-400)' }}>{progressPct}%</strong>
          </span>
        </div>

        <div className="chip-row">
          <button
            type="button"
            className="btn btn-sm"
            onClick={handlePrev}
            disabled={currentIndex === 0}
          >
            <ChevronLeft size={15} />
            Previous Lesson
          </button>
          <button
            type="button"
            className="btn btn-sm btn-primary"
            onClick={handleNext}
            disabled={currentIndex === total - 1}
          >
            Next Lesson
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div
        aria-hidden="true"
        style={{
          height: 6,
          borderRadius: 99,
          background: 'rgba(139, 92, 246, 0.14)',
          overflow: 'hidden',
          marginBottom: 18,
        }}
      >
        <div
          style={{
            height: '100%',
            width: `${progressPct}%`,
            background: 'linear-gradient(90deg, var(--purple-500), var(--cyan-400))',
            borderRadius: 99,
            transition: 'width 0.25s ease',
          }}
        />
      </div>

      <div className="module-grid">
        {/* Left: Curriculum Lesson List */}
        <div className="inputs-stack">
          <div className="panel">
            <div className="panel-header" style={{ marginBottom: 10 }}>
              <div>
                <h3 className="panel-title">Curriculum Topics (12)</h3>
                <p className="panel-subtitle">Select any topic or step through one lesson at a time.</p>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {MATRIX_LESSONS.map((item, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className={`nav-item${isActive ? ' active' : ''}`}
                    onClick={() => setCurrentIndex(idx)}
                    style={{ marginBottom: 0 }}
                  >
                    <span className="nav-item-left">
                      <span
                        className="step-num"
                        style={{
                          width: 24,
                          height: 24,
                          background: isActive
                            ? 'rgba(34, 211, 238, 0.22)'
                            : 'rgba(139, 92, 246, 0.2)',
                          color: isActive ? '#67e8f9' : '#e9d5ff',
                        }}
                      >
                        {item.number}
                      </span>
                      <span>{item.title}</span>
                    </span>
                    {idx < currentIndex && (
                      <CheckCircle2 size={15} color="#34d399" style={{ flexShrink: 0 }} />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Active Lesson Card */}
        <div className="results-stack">
          <article className="panel" aria-label={`Lesson ${lesson.number}: ${lesson.title}`}>
            <div className="panel-header" style={{ marginBottom: 14 }}>
              <div>
                <div className="hero-badge" style={{ marginBottom: 8 }}>
                  Lesson {lesson.number} • Matrix Mathematics
                </div>
                <h2 style={{ margin: 0, fontSize: '1.35rem', fontWeight: 800 }}>
                  {lesson.title}
                </h2>
                <p className="panel-subtitle" style={{ marginTop: 4 }}>
                  {lesson.subtitle}
                </p>
              </div>

              {lesson.practiceModule && onSelectModule && (
                <button
                  type="button"
                  className="btn btn-sm btn-cyan"
                  onClick={() => onSelectModule(lesson.practiceModule)}
                >
                  {lesson.practiceLabel || 'Practice Now'}
                  <ArrowRight size={14} />
                </button>
              )}
            </div>

            {/* 1. Definition */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'rgba(7, 11, 26, 0.72)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: 'var(--purple-400)',
                  marginBottom: 6,
                }}
              >
                Definition
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem', lineHeight: 1.6, color: 'var(--text-primary)' }}>
                {lesson.definition}
              </p>
            </div>

            {/* 2. Formula */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'rgba(139, 92, 246, 0.1)',
                border: '1px solid var(--border-mid)',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: 'var(--cyan-400)',
                  marginBottom: 6,
                }}
              >
                Formula
              </div>
              <div
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.94rem',
                  fontWeight: 600,
                  color: '#ffffff',
                  overflowX: 'auto',
                }}
              >
                {lesson.formula}
              </div>
            </div>

            {/* 3. Solved Example */}
            <div
              style={{
                padding: '14px 16px',
                borderRadius: 12,
                background: 'rgba(7, 11, 26, 0.72)',
                border: '1px solid var(--border-subtle)',
                marginBottom: 14,
              }}
            >
              <div
                style={{
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.07em',
                  color: 'var(--emerald-400)',
                  marginBottom: 8,
                }}
              >
                Solved Example
              </div>
              <p
                style={{
                  margin: '0 0 10px',
                  fontSize: '0.9rem',
                  fontWeight: 600,
                  color: 'var(--text-primary)',
                  fontFamily: 'var(--font-mono)',
                }}
              >
                {lesson.example.problem}
              </p>
              <div className="steps-list" style={{ marginBottom: 10 }}>
                {lesson.example.steps.map((step, sIdx) => (
                  <div key={sIdx} className="step-row">
                    <span className="step-num">{sIdx + 1}</span>
                    <span>{step}</span>
                  </div>
                ))}
              </div>
              <div className="alert alert-success">
                <CheckCircle2 size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <strong>Answer:</strong>{' '}
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{lesson.example.answer}</span>
                </div>
              </div>
            </div>

            {/* 4. Simple Explanation */}
            <div className="alert alert-info" style={{ marginBottom: 16 }}>
              <Lightbulb size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <strong style={{ display: 'block', marginBottom: 4 }}>Simple Explanation</strong>
                {lesson.explanation}
              </div>
            </div>

            {/* Bottom Previous / Next Navigation */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 10,
                flexWrap: 'wrap',
                paddingTop: 10,
                borderTop: '1px solid var(--border-subtle)',
              }}
            >
              <button
                type="button"
                className="btn"
                onClick={handlePrev}
                disabled={currentIndex === 0}
              >
                <ChevronLeft size={16} />
                Previous Lesson
              </button>

              <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                {lesson.number} / {total}
              </span>

              <button
                type="button"
                className="btn btn-primary"
                onClick={handleNext}
                disabled={currentIndex === total - 1}
              >
                Next Lesson
                <ChevronRight size={16} />
              </button>
            </div>
          </article>
        </div>
      </div>
    </div>
  );
}
