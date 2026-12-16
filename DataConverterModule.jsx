import React, { useMemo, useState } from 'react';
import { Upload, FileSpreadsheet, AlertCircle, Send, CheckCircle2 } from 'lucide-react';
import MatrixDisplay from '../components/MatrixDisplay';
import { parseCsvToMatrix } from '../engine/csvParser';
import { formatNumber, matrixToGrid, transposeMatrix } from '../engine/matrixMath';

const CSV_SAMPLES = [
  {
    label: 'Student Scores',
    csv: 'Student,Math,Physics,CS\nAsha,88,92,95\nRohan,76,81,84\nMeera,94,89,97\nKabir,70,75,78',
  },
  {
    label: 'Sensor Temps (°C)',
    csv: 'Hour,ZoneA,ZoneB,ZoneC\n08:00,22.5,24.0,21.8\n12:00,27.1,28.4,26.0\n16:00,29.0,30.2,27.5',
  },
  {
    label: 'Quarterly Sales',
    csv: 'Quarter,Laptops,Tablets,Phones\nQ1,120,85,210\nQ2,145,90,235\nQ3,160,110,250\nQ4,195,130,310',
  },
];

export default function DataConverterModule({ onSendToModule, onSaveMatrix }) {
  const [csvText, setCsvText] = useState(CSV_SAMPLES[0].csv);
  const [hasHeader, setHasHeader] = useState(true);
  const [fileError, setFileError] = useState(null);
  const [showTranspose, setShowTranspose] = useState(false);

  const parsed = useMemo(() => parseCsvToMatrix(csvText, { hasHeader }), [csvText, hasHeader]);

  const displayedMatrix = useMemo(() => {
    if (!parsed.ok) return null;
    if (showTranspose) return transposeMatrix(parsed.matrix).result;
    return parsed.matrix;
  }, [parsed, showTranspose]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setFileError('Please select a valid .csv file.');
      return;
    }
    setFileError(null);
    const reader = new FileReader();
    reader.onload = () => setCsvText(String(reader.result || ''));
    reader.onerror = () => setFileError('Failed to read the CSV file.');
    reader.readAsText(file);
  };

  return (
    <div>
      <div className="compat-banner">
        <div className="chip-row">
          <label className="btn btn-sm btn-primary" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Upload CSV File
            <input type="file" accept=".csv,text/csv" onChange={handleFileUpload} style={{ display: 'none' }} />
          </label>
          <button
            type="button"
            className={`chip${hasHeader ? ' active' : ''}`}
            onClick={() => setHasHeader((h) => !h)}
          >
            First Row is Header: {hasHeader ? 'Yes' : 'No'}
          </button>
        </div>

        <div className="chip-row">
          {CSV_SAMPLES.map((s) => (
            <button key={s.label} type="button" className="chip" onClick={() => setCsvText(s.csv)}>
              <FileSpreadsheet size={13} /> {s.label}
            </button>
          ))}
        </div>
      </div>

      {fileError && (
        <div className="alert alert-error" style={{ marginBottom: 14 }}>
          <AlertCircle size={18} />
          <div>{fileError}</div>
        </div>
      )}

      <div className="module-grid">
        <div className="inputs-stack">
          <div className="panel">
            <div className="panel-header" style={{ marginBottom: 10 }}>
              <div>
                <h3 className="panel-title">CSV Input &amp; Preview</h3>
                <p className="panel-subtitle">
                  Paste CSV rows or upload a file. Non-numeric label columns are skipped automatically.
                </p>
              </div>
            </div>

            <textarea
              aria-label="CSV text input"
              rows={7}
              value={csvText}
              onChange={(e) => setCsvText(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--border-mid)',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.82rem',
                lineHeight: 1.5,
                marginBottom: 12,
              }}
            />

            {parsed.ok && (
              <div style={{ overflowX: 'auto' }}>
                <table
                  style={{
                    width: '100%',
                    borderCollapse: 'collapse',
                    fontSize: '0.78rem',
                    fontFamily: 'var(--font-mono)',
                  }}
                >
                  <thead>
                    <tr>
                      {parsed.headers.map((h, i) => (
                        <th
                          key={i}
                          style={{
                            textAlign: 'left',
                            padding: '6px 8px',
                            borderBottom: '1px solid var(--border-mid)',
                            color: 'var(--cyan-400)',
                          }}
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {parsed.dataRows.slice(0, 6).map((row, ri) => (
                      <tr key={ri}>
                        {parsed.headers.map((_, ci) => (
                          <td
                            key={ci}
                            style={{
                              padding: '5px 8px',
                              borderBottom: '1px solid rgba(139,92,246,0.1)',
                              color: 'var(--text-secondary)',
                            }}
                          >
                            {row[ci] ?? ''}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>

        <div className="results-stack">
          {!parsed.ok ? (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0 }} />
              <div>{parsed.error}</div>
            </div>
          ) : (
            <>
              {parsed.invalidCells.length > 0 ? (
                <div className="alert alert-purple">
                  <AlertCircle size={17} style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    Found {parsed.invalidCells.length} non-numeric/missing numeric cell(s) (defaulted to 0):{' '}
                    {parsed.invalidCells
                      .slice(0, 3)
                      .map((c) => `Row ${c.row} (${c.col}: "${c.raw}")`)
                      .join(', ')}
                    .
                  </div>
                </div>
              ) : (
                <div className="alert alert-success">
                  <CheckCircle2 size={17} style={{ flexShrink: 0 }} />
                  <div>
                    Validated {parsed.matrix.length}×{parsed.matrix[0].length} numerical matrix across columns:{' '}
                    <strong>{parsed.colNames.join(', ')}</strong>.
                  </div>
                </div>
              )}

              <MatrixDisplay
                title={showTranspose ? 'Transposed Data Matrix (Aᵀ)' : 'Converted Numerical Matrix'}
                subtitle="Toggle Heatmap above the grid to visualize high and low values."
                matrix={displayedMatrix}
                onSaveToLibrary={onSaveMatrix ? (g) => onSaveMatrix('CSV Data Matrix', g) : null}
              />

              {/* Column Mean Bar Chart */}
              <div className="panel">
                <div className="panel-header" style={{ marginBottom: 10 }}>
                  <h3 className="panel-title">Column Averages Visualization</h3>
                  <button
                    type="button"
                    className={`chip${showTranspose ? ' active' : ''}`}
                    onClick={() => setShowTranspose((t) => !t)}
                  >
                    {showTranspose ? 'View Original Matrix' : 'Quick Transpose (Aᵀ)'}
                  </button>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                  {(() => {
                    const maxMean = Math.max(1, ...parsed.colStats.map((s) => Math.abs(s.mean)));
                    return parsed.colStats.map((st) => {
                      const pct = Math.min(100, Math.round((Math.abs(st.mean) / maxMean) * 100));
                      return (
                        <div key={st.name}>
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', marginBottom: 3 }}>
                            <strong>{st.name}</strong>
                            <span style={{ fontFamily: 'var(--font-mono)', color: 'var(--cyan-400)' }}>
                              mean: {formatNumber(st.mean, 2)} (min {formatNumber(st.min, 1)}, max {formatNumber(st.max, 1)})
                            </span>
                          </div>
                          <div style={{ height: 8, borderRadius: 99, background: 'rgba(139,92,246,0.14)' }}>
                            <div
                              style={{
                                height: '100%',
                                width: `${pct}%`,
                                borderRadius: 99,
                                background: 'linear-gradient(90deg, var(--purple-500), var(--cyan-400))',
                              }}
                            />
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>

                {onSendToModule && (
                  <div className="chip-row">
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                      Use Matrix In:
                    </span>
                    {['add', 'subtract', 'multiply', 'transpose', 'inverse', 'linear-solver'].map((target) => (
                      <button
                        key={target}
                        type="button"
                        className="btn btn-sm"
                        onClick={() => onSendToModule(matrixToGrid(displayedMatrix), target)}
                      >
                        <Send size={12} /> {target === 'linear-solver' ? 'Solver' : target}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
