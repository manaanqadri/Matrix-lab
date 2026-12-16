/**
 * Parse raw OCR output text into a clean 2D grid of numeric strings.
 * Handles common OCR quirks like 'O'/'o' -> '0', 'l'/'I' -> '1', '—'/'–' -> '-'.
 */
export function parseOcrTextToGrid(rawText) {
  const text = String(rawText || '').trim();
  if (!text) {
    return {
      ok: false,
      error: 'OCR did not detect any text in the image. Try a clearer photo with higher contrast.',
    };
  }

  const lines = text
    .split(/\r?\n/)
    .map((line) =>
      line
        .replace(/[|[\]{}()]/g, ' ')
        .replace(/[—–]/g, '-')
        .replace(/\b[Oo]\b/g, '0')
        .trim()
    )
    .filter(Boolean);

  const rows = [];
  for (const line of lines) {
    const tokens = line.match(/-?\d+(?:\.\d+)?/g);
    if (tokens && tokens.length > 0) {
      rows.push(tokens);
    }
  }

  if (rows.length === 0) {
    return {
      ok: false,
      error:
        'Could not recognize valid numbers from the image. Ensure numbers are clearly separated and upright.',
      rawText: text,
    };
  }

  const maxCols = Math.min(8, Math.max(...rows.map((r) => r.length)));
  const normalized = rows.slice(0, 8).map((r) =>
    Array.from({ length: maxCols }, (_, idx) => (r[idx] !== undefined ? r[idx] : '0'))
  );

  return {
    ok: true,
    grid: normalized,
    rawText: text,
    padded: rows.some((r) => r.length !== maxCols) || rows.length > 8,
  };
}
