import * as math from 'mathjs';

const EPS = 1e-9;
const DISPLAY_EPS = 1e-11;

export function cleanZero(n, tol = DISPLAY_EPS) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0;
  return Math.abs(n) < tol ? 0 : n;
}

export function formatNumber(val, decimals = 4) {
  const n = cleanZero(Number(val));
  if (!Number.isFinite(n)) return 'NaN';
  if (Number.isInteger(n)) return String(n);
  const fixed = Number(n.toFixed(decimals));
  return String(fixed === 0 ? 0 : fixed);
}

/**
 * Safely parse a cell value string into a finite real number.
 * Supports integers, decimals, scientific notation, fractions (e.g. 1/2), sqrt(2), pi, etc.
 */
export function parseNumericInput(raw) {
  if (typeof raw === 'number') {
    if (!Number.isFinite(raw)) return { ok: false, error: 'Value must be finite.' };
    return { ok: true, value: raw };
  }
  const str = String(raw ?? '').trim();
  if (!str) {
    return { ok: false, error: 'Cell cannot be empty.' };
  }
  if (/[;=\[\]{}]/.test(str)) {
    return { ok: false, error: `Unsupported syntax "${str}".` };
  }
  try {
    const evaluated = math.evaluate(str);
    if (typeof evaluated === 'number' && Number.isFinite(evaluated)) {
      return { ok: true, value: evaluated };
    }
    if (math.isBigNumber && math.isBigNumber(evaluated)) {
      const num = Number(evaluated);
      if (Number.isFinite(num)) return { ok: true, value: num };
    }
    return { ok: false, error: `"${str}" did not evaluate to a real finite number.` };
  } catch {
    return { ok: false, error: `Invalid numeric expression "${str}".` };
  }
}

/**
 * Validate a 2D array of raw string/number inputs and return numeric matrix + cell errors.
 */
export function validateMatrixGrid(grid, label = 'Matrix') {
  if (!Array.isArray(grid) || grid.length === 0 || !Array.isArray(grid[0]) || grid[0].length === 0) {
    return {
      ok: false,
      error: `${label} must have at least 1 row and 1 column.`,
      cellErrors: {},
      matrix: null,
    };
  }
  const rows = grid.length;
  const cols = grid[0].length;
  const cellErrors = {};
  const matrix = [];
  const invalidCells = [];

  for (let i = 0; i < rows; i++) {
    const rowArr = [];
    for (let j = 0; j < cols; j++) {
      const res = parseNumericInput(grid[i][j]);
      if (!res.ok) {
        const key = `${i}-${j}`;
        cellErrors[key] = res.error;
        invalidCells.push(`(${i + 1}, ${j + 1})`);
      } else {
        rowArr.push(res.value);
      }
    }
    matrix.push(rowArr);
  }

  if (invalidCells.length > 0) {
    const preview = invalidCells.slice(0, 3).join(', ');
    const more = invalidCells.length > 3 ? ` and ${invalidCells.length - 3} more` : '';
    return {
      ok: false,
      error: `${label} has invalid or empty entries at ${preview}${more}. Enter valid numbers or expressions (e.g. -2, 0.5, 1/3).`,
      cellErrors,
      matrix: null,
    };
  }

  return { ok: true, error: null, cellErrors: {}, matrix };
}

export function createGrid(rows, cols, fill = '0') {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => String(fill)));
}

export function resizeGrid(grid, newRows, newCols, fill = '0') {
  return Array.from({ length: newRows }, (_, i) =>
    Array.from({ length: newCols }, (_, j) =>
      grid[i] && grid[i][j] !== undefined ? String(grid[i][j]) : String(fill)
    )
  );
}

export function matrixToGrid(matrix, decimals = 4) {
  return matrix.map((row) => row.map((v) => formatNumber(v, decimals)));
}

function normalizeMathResult(res) {
  const arr = math.isMatrix(res) ? res.toArray() : res;
  if (!Array.isArray(arr)) return [[Number(arr)]];
  if (!Array.isArray(arr[0])) return [arr.map(Number)];
  return arr.map((r) => r.map((v) => cleanZero(Number(v))));
}

function approxEqual(a, b, tol = EPS) {
  return Math.abs(a - b) <= tol;
}

function matricesApproxEqual(A, B, tol = EPS) {
  if (A.length !== B.length || A[0].length !== B[0].length) return false;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < A[0].length; j++) {
      if (!approxEqual(A[i][j], B[i][j], tol)) return false;
    }
  }
  return true;
}

/**
 * 1 & 2. Matrix Addition and Matrix Subtraction
 */
export function addOrSubtractMatrices(A, B, mode = 'add') {
  const rowsA = A.length;
  const colsA = A[0].length;
  const rowsB = B.length;
  const colsB = B[0].length;

  if (rowsA !== rowsB || colsA !== colsB) {
    return {
      ok: false,
      error: `Dimension mismatch: Matrix A is ${rowsA}×${colsA}, while Matrix B is ${rowsB}×${colsB}. Both matrices must have the exact same dimensions.`,
    };
  }

  const rawResult = mode === 'subtract' ? math.subtract(A, B) : math.add(A, B);
  const result = normalizeMathResult(rawResult);
  const op = mode === 'subtract' ? '−' : '+';

  const cellSteps = [];
  for (let i = 0; i < rowsA; i++) {
    const rowSteps = [];
    for (let j = 0; j < colsA; j++) {
      const a = A[i][j];
      const b = B[i][j];
      const bFormatted = b < 0 ? `(${formatNumber(b)})` : formatNumber(b);
      rowSteps.push({
        row: i,
        col: j,
        expression: `${formatNumber(a)} ${op} ${bFormatted} = ${formatNumber(result[i][j])}`,
      });
    }
    cellSteps.push(rowSteps);
  }

  return {
    ok: true,
    result,
    dimensions: `${rowsA} × ${colsA}`,
    cellSteps,
    explanation: `Each entry C[i,j] is computed element-by-element as A[i,j] ${op} B[i,j] across all ${rowsA * colsA} positions.`,
  };
}

/**
 * 3. Matrix Multiplication
 */
export function multiplyMatrices(A, B) {
  const rowsA = A.length;
  const colsA = A[0].length;
  const rowsB = B.length;
  const colsB = B[0].length;

  if (colsA !== rowsB) {
    return {
      ok: false,
      error: `Incompatible dimensions: A is ${rowsA}×${colsA} and B is ${rowsB}×${colsB}. Columns of A (${colsA}) must equal rows of B (${rowsB}).`,
    };
  }

  const result = normalizeMathResult(math.multiply(A, B));
  const dotProducts = [];

  for (let i = 0; i < rowsA; i++) {
    const rowDots = [];
    for (let j = 0; j < colsB; j++) {
      const terms = [];
      for (let k = 0; k < colsA; k++) {
        terms.push({
          k,
          a: A[i][k],
          b: B[k][j],
          product: cleanZero(A[i][k] * B[k][j]),
        });
      }
      rowDots.push({
        row: i,
        col: j,
        terms,
        formula: terms
          .map((t) => `(${formatNumber(t.a)} × ${formatNumber(t.b)})`)
          .join(' + '),
        value: result[i][j],
      });
    }
    dotProducts.push(rowDots);
  }

  return {
    ok: true,
    result,
    dimensions: `${rowsA} × ${colsB}`,
    innerDim: colsA,
    dotProducts,
    explanation: `Multiplying a ${rowsA}×${colsA} matrix by a ${rowsB}×${colsB} matrix yields a ${rowsA}×${colsB} matrix where C[i,j] is the dot product of Row i of A and Column j of B.`,
  };
}

/**
 * 4. Matrix Transpose
 */
export function transposeMatrix(A) {
  const rows = A.length;
  const cols = A[0].length;
  const result = normalizeMathResult(math.transpose(A));
  const isSquare = rows === cols;
  const isSymmetric = isSquare && matricesApproxEqual(A, result);
  const negA = A.map((r) => r.map((v) => -v));
  const isSkewSymmetric = isSquare && matricesApproxEqual(result, negA);

  return {
    ok: true,
    result,
    inputDimensions: `${rows} × ${cols}`,
    outputDimensions: `${cols} × ${rows}`,
    isSquare,
    isSymmetric,
    isSkewSymmetric,
    explanation: `Flipping entries over the main diagonal maps each element A[i,j] to (Aᵀ)[j,i], changing dimensions from ${rows}×${cols} to ${cols}×${rows}.`,
  };
}
