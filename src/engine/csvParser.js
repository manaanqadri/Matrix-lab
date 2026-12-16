import { cleanZero } from './matrixMath.js';

function splitCsvLine(line) {
  const cells = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      cells.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  cells.push(current.trim());
  return cells;
}

/**
 * Parse CSV text into preview table + validated numeric matrix (up to maxRows × maxCols).
 */
export function parseCsvToMatrix(csvText, { hasHeader = true, maxRows = 8, maxCols = 8 } = {}) {
  const lines = String(csvText || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, error: 'CSV input is empty. Upload a .csv file or paste comma-separated data.' };
  }

  const rawTable = lines.map(splitCsvLine);
  const headers = hasHeader ? rawTable[0] : rawTable[0].map((_, idx) => `Col ${idx + 1}`);
  const dataRows = hasHeader ? rawTable.slice(1) : rawTable;

  if (dataRows.length === 0) {
    return { ok: false, error: 'CSV has a header row but no numerical data rows below it.' };
  }

  const colCount = headers.length;
  // Determine which columns are numeric across data rows
  const numericColIndices = [];
  for (let c = 0; c < colCount; c++) {
    let validCount = 0;
    for (let r = 0; r < dataRows.length; r++) {
      const raw = dataRows[r][c];
      if (raw !== undefined && raw !== '' && Number.isFinite(Number(raw))) {
        validCount++;
      }
    }
    if (validCount > 0) {
      numericColIndices.push(c);
    }
  }

  if (numericColIndices.length === 0) {
    return {
      ok: false,
      error: 'No numeric columns detected in this CSV. Make sure at least one column contains numbers.',
      rawTable,
      headers,
    };
  }

  const invalidCells = [];
  const slicedRows = dataRows.slice(0, maxRows);
  const slicedCols = numericColIndices.slice(0, maxCols);
  const matrix = [];

  for (let r = 0; r < slicedRows.length; r++) {
    const rowArr = [];
    for (let ci = 0; ci < slicedCols.length; ci++) {
      const colIdx = slicedCols[ci];
      const raw = slicedRows[r][colIdx];
      const num = Number(raw);
      if (raw === undefined || raw === '' || !Number.isFinite(num)) {
        invalidCells.push({
          row: r + 1,
          col: headers[colIdx] || `Col ${colIdx + 1}`,
          raw: raw ?? '(missing)',
        });
        rowArr.push(0);
      } else {
        rowArr.push(cleanZero(num));
      }
    }
    matrix.push(rowArr);
  }

  const colNames = slicedCols.map((c) => headers[c] || `Col ${c + 1}`);
  const colStats = colNames.map((name, ci) => {
    const vals = matrix.map((r) => r[ci]);
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const mean = vals.reduce((s, v) => s + v, 0) / vals.length;
    return { name, min, max, mean: cleanZero(mean) };
  });

  return {
    ok: true,
    rawTable,
    headers,
    dataRows,
    colNames,
    matrix,
    invalidCells,
    truncated: dataRows.length > maxRows || numericColIndices.length > maxCols,
    colStats,
  };
}
