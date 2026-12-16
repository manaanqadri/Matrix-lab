import React, { useEffect, useState } from 'react';
import { History, Undo2, Redo2, Play, Trash2, Send, Info, ChevronRight } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import MatrixDisplay from '../components/MatrixDisplay';

export default function TimeMachineModule({
  historyState,
  onUndo,
  onRedo,
  onClearHistory,
  onSelectEntry,
  onSendToModule,
}) {
  const { entries = [], cursor = -1 } = historyState || {};
  const activeEntry = cursor >= 0 && entries[cursor] ? entries[cursor] : entries[0] || null;

  const [replayStep, setReplayStep] = useState(0);
  const [editedA, setEditedA] = useState(activeEntry?.gridA || null);

  useEffect(() => {
    setReplayStep(0);
    setEditedA(activeEntry?.gridA ? activeEntry.gridA.map((r) => [...r]) : null);
  }, [activeEntry?.id]);

  const canUndo = entries.length > 0 && cursor < entries.length - 1;
  const canRedo = entries.length > 0 && cursor > 0;

  return (
    <div>
      <div className="compat-banner">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <span className="tone-badge tone-purple">
            <History size={13} style={{ marginRight: 4, verticalAlign: '-2px' }} />
            Calculation Time Machine ({entries.length} snapshots)
          </span>
        </div>

        <div className="chip-row">
          <button type="button" className="btn btn-sm" disabled={!canUndo} onClick={onUndo}>
            <Undo2 size={14} /> Undo
          </button>
          <button type="button" className="btn btn-sm" disabled={!canRedo} onClick={onRedo}>
            <Redo2 size={14} /> Redo
          </button>
          <button
            type="button"
            className="btn btn-sm"
            disabled={entries.length === 0}
            onClick={onClearHistory}
          >
            <Trash2 size={14} /> Clear History
          </button>
        </div>
      </div>

      {entries.length === 0 ? (
        <div className="panel">
          <div className="alert alert-info">
            <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
            <div>
              No calculations saved yet! Perform a calculation in <strong>Addition</strong>,{' '}
              <strong>Subtraction</strong>, <strong>Multiplication</strong>, <strong>Transpose</strong>{' '}
              (click <em>Save to Time Machine</em>), or click <strong>Calculate</strong> in{' '}
              <strong>Linear Equation Solver</strong> to record snapshots here.
            </div>
          </div>
        </div>
      ) : (
        <div className="module-grid">
          {/* History Timeline */}
          <div className="inputs-stack">
            <div className="panel">
              <div className="panel-header" style={{ marginBottom: 10 }}>
                <div>
                  <h3 className="panel-title">Calculation Timeline</h3>
                  <p className="panel-subtitle">Click any snapshot to replay or edit its inputs.</p>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {entries.map((item, idx) => {
                  const isCurrent = idx === cursor;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      className={`nav-item${isCurrent ? ' active' : ''}`}
                      onClick={() => onSelectEntry(idx)}
                      style={{ marginBottom: 0 }}
                    >
                      <span className="nav-item-left">
                        <span className="step-num">{entries.length - idx}</span>
                        <span>{item.title}</span>
                      </span>
                      <span className="nav-badge">
                        {new Date(item.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Snapshot Replay & Editor */}
          {activeEntry && (
            <div className="results-stack">
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <div>
                    <h3 className="panel-title">{activeEntry.title}</h3>
                    <p className="panel-subtitle">
                      Recorded {new Date(activeEntry.timestamp).toLocaleString()}
                    </p>
                  </div>
                  {onSendToModule && editedA && (
                    <button
                      type="button"
                      className="btn btn-sm btn-primary"
                      onClick={() => onSendToModule(editedA, activeEntry.operation)}
                    >
                      <Send size={13} /> Re-open Edited Matrix in {activeEntry.operation}
                    </button>
                  )}
                </div>

                {activeEntry.steps && activeEntry.steps.length > 0 && (
                  <div style={{ marginBottom: 14 }}>
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 8,
                        flexWrap: 'wrap',
                        gap: 8,
                      }}
                    >
                      <strong style={{ fontSize: '0.84rem' }}>
                        Replay Steps ({Math.min(replayStep + 1, activeEntry.steps.length)} /{' '}
                        {activeEntry.steps.length})
                      </strong>
                      <div className="chip-row">
                        <button
                          type="button"
                          className="btn btn-sm"
                          onClick={() => setReplayStep(0)}
                        >
                          Restart Replay
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-cyan"
                          disabled={replayStep >= activeEntry.steps.length - 1}
                          onClick={() =>
                            setReplayStep((s) => Math.min(activeEntry.steps.length - 1, s + 1))
                          }
                        >
                          <Play size={13} /> Next Replay Step <ChevronRight size={13} />
                        </button>
                      </div>
                    </div>

                    <div className="steps-list">
                      {activeEntry.steps.slice(0, replayStep + 1).map((st, sIdx) => (
                        <div key={sIdx} className="step-row">
                          <span className="step-num">{sIdx + 1}</span>
                          <span>{st}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeEntry.resultGrid && (
                  <MatrixDisplay
                    title="Recorded Result Matrix"
                    matrix={activeEntry.resultGrid.map((r) => r.map(Number))}
                    compact
                  />
                )}
              </div>

              {editedA && (
                <MatrixEditor
                  title="Edit Previous Matrix A"
                  subtitle="Modify values here and click Re-open Edited Matrix above to recalculate."
                  grid={editedA}
                  onChange={setEditedA}
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
