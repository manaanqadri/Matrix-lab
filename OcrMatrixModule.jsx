import React, { useRef, useState } from 'react';
import { ScanText, Upload, Play, AlertCircle, CheckCircle2, Send, Info } from 'lucide-react';
import MatrixEditor from '../components/MatrixEditor';
import { parseOcrTextToGrid } from '../engine/ocrParser';

export default function OcrMatrixModule({ onSendToModule, onSaveMatrix }) {
  const canvasRef = useRef(null);
  const [imageUrl, setImageUrl] = useState(null);
  const [status, setStatus] = useState('idle'); // 'idle' | 'running' | 'done' | 'error'
  const [progressPct, setProgressPct] = useState(0);
  const [errorMsg, setErrorMsg] = useState(null);
  const [rawOcrText, setRawOcrText] = useState('');
  const [recognizedGrid, setRecognizedGrid] = useState([
    ['2', '5', '1'],
    ['4', '-3', '8'],
  ]);
  const [hasResult, setHasResult] = useState(false);

  const preprocessToDataUrl = (imgElement) => {
    const canvas = canvasRef.current || document.createElement('canvas');
    const scale = imgElement.width < 320 ? 2 : 1;
    canvas.width = imgElement.width * scale;
    canvas.height = imgElement.height * scale;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(imgElement, 0, 0, canvas.width, canvas.height);

    // Grayscale & high-contrast thresholding for cleaner digit OCR
    const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const d = imgData.data;
    for (let i = 0; i < d.length; i += 4) {
      const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
      const v = lum < 145 ? 0 : 255;
      d[i] = v;
      d[i + 1] = v;
      d[i + 2] = v;
    }
    ctx.putImageData(imgData, 0, 0);
    return canvas.toDataURL('image/png');
  };

  const runOcrOnImageUrl = async (srcUrl) => {
    setStatus('running');
    setProgressPct(5);
    setErrorMsg(null);
    try {
      const img = new window.Image();
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('Could not load the image for OCR processing.'));
        img.src = srcUrl;
      });

      const preppedUrl = preprocessToDataUrl(img);
      const Tesseract = await import('tesseract.js');
      const result = await Tesseract.recognize(preppedUrl, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text' && typeof m.progress === 'number') {
            setProgressPct(Math.max(10, Math.round(m.progress * 100)));
          }
        },
      });

      const text = result?.data?.text || '';
      setRawOcrText(text);
      const parsed = parseOcrTextToGrid(text);
      if (!parsed.ok) {
        setStatus('error');
        setErrorMsg(parsed.error);
        return;
      }

      setRecognizedGrid(parsed.grid);
      setHasResult(true);
      setStatus('done');
      setProgressPct(100);
    } catch (err) {
      setStatus('error');
      setErrorMsg(
        `OCR recognition failed: ${err?.message || 'Unable to run Tesseract.js worker.'} Make sure you have network access on first run so Tesseract.js can load English language data, or enter/edit the matrix manually below.`
      );
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setStatus('error');
      setErrorMsg('Please upload a valid image file (PNG, JPG, WebP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const url = String(reader.result);
      setImageUrl(url);
      setStatus('idle');
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleGenerateSamplePhoto = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 420;
    canvas.height = 220;
    const ctx = canvas.getContext('2d');
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    ctx.strokeStyle = '#1e293b';
    ctx.lineWidth = 4;
    // Draw matrix brackets
    ctx.beginPath();
    ctx.moveTo(60, 35);
    ctx.lineTo(42, 35);
    ctx.lineTo(42, 185);
    ctx.lineTo(60, 185);
    ctx.moveTo(360, 35);
    ctx.lineTo(378, 35);
    ctx.lineTo(378, 185);
    ctx.lineTo(360, 185);
    ctx.stroke();

    ctx.fillStyle = '#0f172a';
    ctx.font = 'bold 38px monospace';
    ctx.fillText('2   5   1', 90, 92);
    ctx.fillText('4  -3   8', 90, 155);

    const url = canvas.toDataURL('image/png');
    setImageUrl(url);
    setStatus('idle');
    setErrorMsg(null);
  };

  return (
    <div>
      <div className="compat-banner">
        <div className="chip-row">
          <label className="btn btn-sm btn-primary" style={{ cursor: 'pointer' }}>
            <Upload size={14} /> Upload Matrix Image
            <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: 'none' }} />
          </label>
          <button type="button" className="btn btn-sm" onClick={handleGenerateSamplePhoto}>
            <ScanText size={14} /> Load Sample Matrix Photo
          </button>
          <button
            type="button"
            className="btn btn-sm btn-cyan"
            disabled={!imageUrl || status === 'running'}
            onClick={() => imageUrl && runOcrOnImageUrl(imageUrl)}
          >
            <Play size={14} /> {status === 'running' ? `Running OCR (${progressPct}%)...` : 'Run OCR'}
          </button>
        </div>

        <span className="tone-badge tone-purple">Engine: Tesseract.js (Browser WASM)</span>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 16 }}>
        <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
        <div>
          Upload a clear photo of a handwritten or printed matrix and click <strong>Run OCR</strong>.
          After extraction, verify and fix any misread digits in the editable matrix before solving.
          (First OCR run requires internet access to fetch Tesseract English traineddata.)
        </div>
      </div>

      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div className="module-grid">
        <div className="inputs-stack">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Uploaded Image Preview
            </h3>
            {!imageUrl ? (
              <div className="alert alert-purple">
                <div>
                  No image uploaded yet. Click <strong>Upload Matrix Image</strong> or{' '}
                  <strong>Load Sample Matrix Photo</strong> above.
                </div>
              </div>
            ) : (
              <img
                src={imageUrl}
                alt="Uploaded matrix for OCR"
                style={{
                  width: '100%',
                  borderRadius: 12,
                  border: '1px solid var(--border-mid)',
                  background: '#ffffff',
                }}
              />
            )}

            {rawOcrText && (
              <div style={{ marginTop: 12 }}>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                  Raw OCR Detected Text:
                </div>
                <pre
                  style={{
                    margin: 0,
                    padding: 10,
                    borderRadius: 10,
                    background: 'rgba(5,8,20,0.75)',
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.8rem',
                    overflowX: 'auto',
                  }}
                >
                  {rawOcrText}
                </pre>
              </div>
            )}
          </div>
        </div>

        <div className="results-stack">
          {status === 'error' && errorMsg && (
            <div className="alert alert-error">
              <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>{errorMsg}</div>
            </div>
          )}

          {status === 'done' && hasResult && (
            <div className="alert alert-success">
              <CheckCircle2 size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                OCR completed! Review the recognized matrix below and edit any cell if needed before
                sending it to a solver.
              </div>
            </div>
          )}

          <MatrixEditor
            title="Editable Recognized Matrix"
            subtitle="Correct any OCR mistakes directly in the cells below."
            grid={recognizedGrid}
            onChange={setRecognizedGrid}
          />

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Solve With This Matrix
            </h3>
            <div className="chip-row">
              {onSaveMatrix && (
                <button
                  type="button"
                  className="btn btn-sm btn-primary"
                  onClick={() => onSaveMatrix('OCR Matrix', recognizedGrid)}
                >
                  Save to Library
                </button>
              )}
              {onSendToModule &&
                ['add', 'subtract', 'multiply', 'transpose', 'inverse', 'linear-solver'].map((target) => (
                  <button
                    key={target}
                    type="button"
                    className="btn btn-sm"
                    onClick={() => onSendToModule(recognizedGrid, target)}
                  >
                    <Send size={12} /> {target === 'linear-solver' ? 'Linear Solver' : target}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
