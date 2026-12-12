import * as math from 'mathjs';

const EPS = 1e-9;
const DISPLAY_EPS = 1e-11;

export function cleanZero(n, tol = DISPLAY_EPS) {
  if (typeof n !== 'number' || !Number.isFinite(n)) return 0;
  return Math.abs(n) < tol ? 0 : n;
}

export function formatNumber(val, decimals = 4) {
  if (val && typeof val === 'object' && 're' in val && 'im' in val) {
    return formatComplex(val, decimals);
  }
  const n = cleanZero(Number(val));
  if (!Number.isFinite(n)) return 'NaN';
  if (Number.isInteger(n)) return String(n);
  const fixed = Number(n.toFixed(decimals));
  return String(fixed === 0 ? 0 : fixed);
}

export function formatComplex(c, decimals = 4) {
  const re = cleanZero(c.re ?? 0);
  const im = cleanZero(c.im ?? 0);
  if (Math.abs(im) < DISPLAY_EPS) return formatNumber(re, decimals);
  if (Math.abs(re) < DISPLAY_EPS) {
    if (Math.abs(im - 1) < DISPLAY_EPS) return 'i';
    if (Math.abs(im + 1) < DISPLAY_EPS) return '-i';
    return `${formatNumber(im, decimals)}i`;
  }
  const sign = im >= 0 ? ' + ' : ' - ';
  const absIm = Math.abs(im);
  const imPart = Math.abs(absIm - 1) < DISPLAY_EPS ? 'i' : `${formatNumber(absIm, decimals)}i`;
  return `${formatNumber(re, decimals)}${sign}${imPart}`;
}

export function toComplexObj(val) {
  if (typeof val === 'number') {
    return { re: cleanZero(val), im: 0 };
  }
  if (val && typeof val === 'object' && 're' in val && 'im' in val) {
    return { re: cleanZero(val.re), im: cleanZero(val.im) };
  }
  return { re: 0, im: 0 };
}

/**
 * Safely parse a cell value or scalar string into a finite real number.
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
  // Reject obvious invalid constructs or multi-statement expressions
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

function makeIdentity(n) {
  return Array.from({ length: n }, (_, i) =>
    Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
  );
}

function makeZero(rows, cols) {
  return Array.from({ length: rows }, () => Array.from({ length: cols }, () => 0));
}

function cloneMatrix(A) {
  return A.map((row) => [...row]);
}

function computeRREF(matrix, tol = 1e-10) {
  const m = matrix.length;
  const n = matrix[0].length;
  const M = cloneMatrix(matrix);
  let lead = 0;
  let rank = 0;

  for (let r = 0; r < m; r++) {
    if (lead >= n) break;
    let i = r;
    while (Math.abs(M[i][lead]) <= tol) {
      i++;
      if (i === m) {
        i = r;
        lead++;
        if (lead === n) {
          return { rref: M, rank };
        }
      }
    }
    if (i !== r) {
      [M[i], M[r]] = [M[r], M[i]];
    }
    const lv = M[r][lead];
    for (let j = 0; j < n; j++) {
      M[r][j] /= lv;
    }
    for (let i2 = 0; i2 < m; i2++) {
      if (i2 !== r) {
        const factor = M[i2][lead];
        if (Math.abs(factor) > tol) {
          for (let j = 0; j < n; j++) {
            M[i2][j] -= factor * M[r][j];
          }
        }
      }
    }
    rank++;
    lead++;
  }
  return { rref: M, rank };
}

/**
 * 2. Matrix Addition and Subtraction
 */
export function addOrSubtractMatrices(A, B, mode = 'add') {
  const rowsA = A.length;
  const colsA = A[0].length;
  const rowsB = B.length;
  const colsB = B[0].length;

  if (rowsA !== rowsB || colsA !== colsB) {
    return {
      ok: false,
      error: `Dimension mismatch: Matrix A is ${rowsA}×${colsA}, while Matrix B is ${rowsB}×${colsB}. Addition and subtraction require identical dimensions.`,
    };
  }

  const rawResult = mode === 'subtract' ? math.subtract(A, B) : math.add(A, B);
  const result = normalizeMathResult(rawResult);
  const op = mode === 'subtract' ? '-' : '+';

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
    explanation: `Each entry C[i,j] is computed element-wise as A[i,j] ${op} B[i,j] across all ${rowsA * colsA} positions.`,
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
    explanation: `Multiplying a ${rowsA}×${colsA} matrix by a ${rowsB}×${colsB} matrix yields a ${rowsA}×${colsB} matrix where C[i,j] is the dot product of Row ${'i'} of A and Column ${'j'} of B.`,
  };
}

/**
 * 4. Scalar Multiplication
 */
export function scalarMultiplyMatrix(scalar, A) {
  const result = normalizeMathResult(math.multiply(scalar, A));
  const rows = A.length;
  const cols = A[0].length;
  const isSquare = rows === cols;

  let detBefore = null;
  let detAfter = null;
  if (isSquare) {
    detBefore = cleanZero(math.det(A));
    detAfter = cleanZero(math.det(result));
  }

  return {
    ok: true,
    scalar,
    result,
    dimensions: `${rows} × ${cols}`,
    isSquare,
    detBefore,
    detAfter,
    traceBefore: isSquare ? cleanZero(math.trace(A)) : null,
    traceAfter: isSquare ? cleanZero(math.trace(result)) : null,
    explanation: `Every entry of the ${rows}×${cols} matrix A is multiplied by k = ${formatNumber(scalar)}.${
      isSquare
        ? ` Because A is ${rows}×${rows}, det(kA) = k^${rows} · det(A) = (${formatNumber(scalar)})^${rows} · ${formatNumber(detBefore)} = ${formatNumber(detAfter)}.`
        : ''
    }`,
  };
}

/**
 * 5. Matrix Transpose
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
    explanation: `Reflecting entries across the main diagonal maps each element A[i,j] to (Aᵀ)[j,i], transforming dimensions from ${rows}×${cols} to ${cols}×${rows}.`,
  };
}

/**
 * 6. Determinant Calculator (via Math.js + step-by-step derivation)
 */
export function calculateDeterminant(A) {
  const rows = A.length;
  const cols = A[0].length;
  if (rows !== cols) {
    return {
      ok: false,
      error: `Determinants are only defined for square matrices. Your matrix is ${rows}×${cols}.`,
    };
  }

  const n = rows;
  const determinant = cleanZero(math.det(A));
  const trace = cleanZero(math.trace(A));
  const steps = [];
  let method = '';

  if (n === 1) {
    method = '1×1 Direct Identity';
    steps.push(`det([${formatNumber(A[0][0])}]) = ${formatNumber(determinant)}`);
  } else if (n === 2) {
    method = '2×2 Cross-Product Formula (ad − bc)';
    const [a, b] = A[0];
    const [c, d] = A[1];
    const ad = cleanZero(a * d);
    const bc = cleanZero(b * c);
    steps.push(`Formula: det(A) = a·d − b·c`);
    steps.push(
      `Substitute: (${formatNumber(a)})(${formatNumber(d)}) − (${formatNumber(b)})(${formatNumber(c)})`
    );
    steps.push(`Evaluate: ${formatNumber(ad)} − ${formatNumber(bc)} = ${formatNumber(determinant)}`);
  } else if (n === 3) {
    method = 'Cofactor Expansion Along Row 1';
    const terms = [];
    for (let j = 0; j < 3; j++) {
      const sign = j % 2 === 0 ? 1 : -1;
      const minor = [];
      for (let r = 1; r < 3; r++) {
        const mRow = [];
        for (let c = 0; c < 3; c++) {
          if (c !== j) mRow.push(A[r][c]);
        }
        minor.push(mRow);
      }
      const minorDet = cleanZero(math.det(minor));
      const contrib = cleanZero(sign * A[0][j] * minorDet);
      terms.push({
        col: j,
        signChar: sign > 0 ? '+' : '−',
        entry: A[0][j],
        minor,
        minorDet,
        contrib,
      });
      steps.push(
        `Cofactor C₁,${j + 1}: ${sign > 0 ? '+' : '−'}(${formatNumber(A[0][j])}) × det([[${formatNumber(
          minor[0][0]
        )}, ${formatNumber(minor[0][1])}], [${formatNumber(minor[1][0])}, ${formatNumber(
          minor[1][1]
        )}]]) = ${sign > 0 ? '+' : '−'}(${formatNumber(A[0][j])}) × (${formatNumber(
          minorDet
        )}) = ${formatNumber(contrib)}`
      );
    }
    steps.push(
      `Sum cofactors: ${terms.map((t) => formatNumber(t.contrib)).join(' + ')} = ${formatNumber(determinant)}`
    );
  } else {
    method = 'Gaussian Elimination to Upper-Triangular Form';
    const U = cloneMatrix(A);
    let swaps = 0;
    for (let k = 0; k < n; k++) {
      let pivotRow = k;
      let maxVal = Math.abs(U[k][k]);
      for (let i = k + 1; i < n; i++) {
        if (Math.abs(U[i][k]) > maxVal) {
          maxVal = Math.abs(U[i][k]);
          pivotRow = i;
        }
      }
      if (maxVal < 1e-12) {
        steps.push(`Column ${k + 1} has no non-zero pivot → matrix is singular, det(A) = 0.`);
        break;
      }
      if (pivotRow !== k) {
        [U[k], U[pivotRow]] = [U[pivotRow], U[k]];
        swaps++;
        steps.push(`Swap R${k + 1} ↔ R${pivotRow + 1} (sign factor becomes ${swaps % 2 === 0 ? '+1' : '−1'})`);
      }
      for (let i = k + 1; i < n; i++) {
        const factor = U[i][k] / U[k][k];
        if (Math.abs(factor) > 1e-12) {
          for (let j = k; j < n; j++) {
            U[i][j] -= factor * U[k][j];
          }
          steps.push(`R${i + 1} ← R${i + 1} − (${formatNumber(factor)})·R${k + 1}`);
        }
      }
    }
    const diagTerms = Array.from({ length: n }, (_, i) => formatNumber(U[i][i]));
    steps.push(
      `Product of upper-triangular pivots: (${swaps % 2 === 0 ? '+1' : '−1'}) × (${diagTerms.join(
        ' × '
      )}) = ${formatNumber(determinant)}`
    );
  }

  const isSingular = Math.abs(determinant) < EPS;
  const geometricMeaning = isSingular
    ? 'det(A) = 0 means the linear transformation collapses space into a lower dimension (columns are linearly dependent) and A is not invertible.'
    : determinant > 0
      ? `|det(A)| = ${formatNumber(Math.abs(determinant))} is the ${n}D volume scaling factor, and the positive sign preserves orientation.`
      : `|det(A)| = ${formatNumber(Math.abs(determinant))} is the ${n}D volume scaling factor, and the negative sign reverses orientation (reflection).`;

  return {
    ok: true,
    n,
    determinant,
    trace,
    isSingular,
    method,
    steps,
    geometricMeaning,
  };
}

/**
 * 7. Matrix Inverse Calculator (via Math.js + Gauss-Jordan trace)
 */
export function calculateInverse(A) {
  const rows = A.length;
  const cols = A[0].length;
  if (rows !== cols) {
    return {
      ok: false,
      error: `Only square matrices can have an inverse. Your matrix is ${rows}×${cols}.`,
    };
  }

  const n = rows;
  const det = cleanZero(math.det(A));
  const froNorm = math.norm(A, 'fro');
  const singularThreshold = Math.max(1e-12, 1e-10 * Math.pow(Math.max(1, froNorm), n));

  if (Math.abs(det) <= singularThreshold) {
    const { rank } = computeRREF(A);
    return {
      ok: false,
      singular: true,
      determinant: det,
      rank,
      error: `Matrix is singular (det(A) = ${formatNumber(det)}, rank = ${rank}/${n}) and has no inverse.`,
      explanation: `A square ${n}×${n} matrix is invertible if and only if det(A) ≠ 0 (full rank ${n}). Because det(A) ≈ 0, the rows/columns are linearly dependent and cannot be uniquely inverted.`,
    };
  }

  let inverse;
  try {
    inverse = normalizeMathResult(math.inv(A));
  } catch (err) {
    return {
      ok: false,
      singular: true,
      determinant: det,
      error: `Matrix cannot be inverted numerically: ${err.message}`,
    };
  }

  // Verify A * A^-1 ≈ I
  const productCheck = normalizeMathResult(math.multiply(A, inverse));
  const identity = makeIdentity(n);
  let maxResidual = 0;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      maxResidual = Math.max(maxResidual, Math.abs(productCheck[i][j] - identity[i][j]));
    }
  }

  // Build Gauss-Jordan elimination steps on [A | I]
  const aug = A.map((row, i) => [...row, ...identity[i]]);
  const steps = [];
  for (let col = 0; col < n; col++) {
    let pivotRow = col;
    for (let r = col + 1; r < n; r++) {
      if (Math.abs(aug[r][col]) > Math.abs(aug[pivotRow][col])) {
        pivotRow = r;
      }
    }
    if (pivotRow !== col) {
      [aug[col], aug[pivotRow]] = [aug[pivotRow], aug[col]];
      steps.push(`Swap R${col + 1} ↔ R${pivotRow + 1} for numerical pivot stability.`);
    }
    const pivot = aug[col][col];
    if (Math.abs(pivot - 1) > 1e-10) {
      for (let j = 0; j < 2 * n; j++) {
        aug[col][j] /= pivot;
      }
      steps.push(`Scale R${col + 1} ← R${col + 1} / (${formatNumber(pivot)}) so pivot = 1.`);
    }
    for (let r = 0; r < n; r++) {
      if (r !== col) {
        const factor = aug[r][col];
        if (Math.abs(factor) > 1e-10) {
          for (let j = 0; j < 2 * n; j++) {
            aug[r][j] -= factor * aug[col][j];
          }
          steps.push(`Eliminate: R${r + 1} ← R${r + 1} − (${formatNumber(factor)})·R${col + 1}`);
        }
      }
    }
  }

  const adjugateNote =
    n === 2
      ? `For 2×2 matrices: A⁻¹ = (1 / det(A)) · [[d, −b], [−c, a]] with det(A) = ${formatNumber(det)}.`
      : `Reduced [A | I_${n}] to [I_${n} | A⁻¹] via Gauss-Jordan elimination.`;

  return {
    ok: true,
    n,
    result: inverse,
    determinant: det,
    productCheck,
    maxResidual,
    steps: steps.slice(0, 14),
    totalSteps: steps.length,
    explanation: `${adjugateNote} Verification max |A·A⁻¹ − I| = ${maxResidual.toExponential(2)}.`,
  };
}

/**
 * 8. Matrix Type Detector
 */
export function detectMatrixTypes(A) {
  const rows = A.length;
  const cols = A[0].length;
  const isSquare = rows === cols;
  const n = rows;

  const { rank } = computeRREF(A);
  const froNorm = cleanZero(Number(math.norm(A, 'fro')));
  const zeroMat = makeZero(rows, cols);
  const isZero = matricesApproxEqual(A, zeroMat);

  const detected = [];

  // Shape classifications
  if (isSquare) {
    detected.push({
      name: 'Square Matrix',
      category: 'Shape',
      badge: `${n} × ${n}`,
      tone: 'purple',
      description: `Has equal numbers of rows and columns (${n} rows, ${n} columns).`,
    });
  } else {
    detected.push({
      name: 'Rectangular Matrix',
      category: 'Shape',
      badge: `${rows} × ${cols}`,
      tone: 'blue',
      description: `Dimensions ${rows}×${cols} are unequal (${rows > cols ? 'tall' : 'wide'} matrix).`,
    });
  }

  if (rows === 1 && cols === 1) {
    detected.push({
      name: 'Singleton (1×1)',
      category: 'Shape',
      badge: '1×1',
      tone: 'cyan',
      description: 'Single-element matrix behaving equivalently to a scalar.',
    });
  } else if (rows === 1) {
    detected.push({
      name: 'Row Vector',
      category: 'Shape',
      badge: `1 × ${cols}`,
      tone: 'cyan',
      description: `Single-row matrix representing a ${cols}-dimensional row vector.`,
    });
  } else if (cols === 1) {
    detected.push({
      name: 'Column Vector',
      category: 'Shape',
      badge: `${rows} × 1`,
      tone: 'cyan',
      description: `Single-column matrix representing a ${rows}-dimensional column vector.`,
    });
  }

  if (isZero) {
    detected.push({
      name: 'Zero (Null) Matrix',
      category: 'Structure',
      badge: '0',
      tone: 'amber',
      description: 'All entries equal 0. Acts as the additive identity for matrices.',
    });
  }

  let determinant = null;
  let trace = null;
  let definiteness = null;

  if (isSquare) {
    determinant = cleanZero(math.det(A));
    trace = cleanZero(math.trace(A));

    const identity = makeIdentity(n);
    const isIdentity = matricesApproxEqual(A, identity);
    if (isIdentity) {
      detected.push({
        name: 'Identity Matrix',
        category: 'Special',
        badge: `I_${n}`,
        tone: 'emerald',
        description: 'Diagonal entries are 1 and all off-diagonal entries are 0 (A·X = X).',
      });
    }

    // Diagonal / Scalar / Triangular checks
    let isDiagonal = true;
    let isUpper = true;
    let isLower = true;
    const diagVal = A[0][0];
    let isScalar = true;

    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        if (i !== j && !approxEqual(A[i][j], 0)) {
          isDiagonal = false;
          isScalar = false;
        }
        if (i > j && !approxEqual(A[i][j], 0)) {
          isUpper = false;
        }
        if (i < j && !approxEqual(A[i][j], 0)) {
          isLower = false;
        }
        if (i === j && !approxEqual(A[i][j], diagVal)) {
          isScalar = false;
        }
      }
    }

    if (isScalar && !isIdentity && !isZero) {
      detected.push({
        name: 'Scalar Matrix',
        category: 'Structure',
        badge: `${formatNumber(diagVal)}·I`,
        tone: 'purple',
        description: `All diagonal entries equal ${formatNumber(diagVal)} and off-diagonal entries are 0.`,
      });
    } else if (isDiagonal && !isIdentity && !isZero) {
      detected.push({
        name: 'Diagonal Matrix',
        category: 'Structure',
        badge: 'Diag',
        tone: 'purple',
        description: 'All entries outside the main diagonal are zero.',
      });
    }

    if (isUpper && !isDiagonal) {
      detected.push({
        name: 'Upper Triangular',
        category: 'Structure',
        badge: 'U',
        tone: 'cyan',
        description: 'All entries strictly below the main diagonal are zero.',
      });
    }
    if (isLower && !isDiagonal) {
      detected.push({
        name: 'Lower Triangular',
        category: 'Structure',
        badge: 'L',
        tone: 'cyan',
        description: 'All entries strictly above the main diagonal are zero.',
      });
    }

    // Transpose / Symmetry
    const AT = normalizeMathResult(math.transpose(A));
    const isSymmetric = matricesApproxEqual(A, AT);
    const negA = A.map((r) => r.map((v) => -v));
    const isSkewSymmetric = matricesApproxEqual(AT, negA);

    if (isSymmetric) {
      detected.push({
        name: 'Symmetric Matrix',
        category: 'Symmetry',
        badge: 'A = Aᵀ',
        tone: 'emerald',
        description: 'Equals its own transpose (A[i,j] = A[j,i]). Guaranteed real eigenvalues.',
      });
    }
    if (isSkewSymmetric && !isZero) {
      detected.push({
        name: 'Skew-Symmetric',
        category: 'Symmetry',
        badge: 'Aᵀ = −A',
        tone: 'amber',
        description: 'Transpose equals its negation; diagonal entries are 0.',
      });
    }

    // Orthogonal check: A^T * A = I
    const ATA = normalizeMathResult(math.multiply(AT, A));
    if (matricesApproxEqual(ATA, identity, 1e-7)) {
      detected.push({
        name: 'Orthogonal Matrix',
        category: 'Transform',
        badge: 'AᵀA = I',
        tone: 'emerald',
        description: 'Columns and rows are orthonormal unit vectors (A⁻¹ = Aᵀ); preserves lengths & angles.',
      });
    }

    // Singularity
    if (Math.abs(determinant) < EPS) {
      detected.push({
        name: 'Singular (Non-Invertible)',
        category: 'Invertibility',
        badge: 'det = 0',
        tone: 'rose',
        description: `Determinant is 0 (rank ${rank} < ${n}); no matrix inverse exists.`,
      });
    } else {
      detected.push({
        name: 'Non-Singular (Invertible)',
        category: 'Invertibility',
        badge: 'det ≠ 0',
        tone: 'emerald',
        description: `Full rank (${rank}/${n}) with non-zero determinant (${formatNumber(determinant)}); A⁻¹ exists.`,
      });
    }

    // Algebraic powers: Idempotent, Involutory, Nilpotent
    const A2 = normalizeMathResult(math.multiply(A, A));
    if (matricesApproxEqual(A2, A, 1e-7) && !isZero && !isIdentity) {
      detected.push({
        name: 'Idempotent (Projection)',
        category: 'Algebraic',
        badge: 'A² = A',
        tone: 'purple',
        description: 'Squaring the matrix leaves it unchanged (characteristic of projection matrices).',
      });
    }
    if (matricesApproxEqual(A2, identity, 1e-7) && !isIdentity) {
      detected.push({
        name: 'Involutory Matrix',
        category: 'Algebraic',
        badge: 'A² = I',
        tone: 'cyan',
        description: 'Matrix is its own inverse (A⁻¹ = A), such as reflections and permutations.',
      });
    }

    if (!isZero) {
      let Ak = cloneMatrix(A);
      let nilpotentIndex = null;
      for (let p = 2; p <= n; p++) {
        Ak = normalizeMathResult(math.multiply(Ak, A));
        if (matricesApproxEqual(Ak, zeroMat, 1e-7)) {
          nilpotentIndex = p;
          break;
        }
      }
      if (nilpotentIndex !== null) {
        detected.push({
          name: 'Nilpotent Matrix',
          category: 'Algebraic',
          badge: `A^${nilpotentIndex} = 0`,
          tone: 'amber',
          description: `Raising A to power ${nilpotentIndex} yields the zero matrix; all eigenvalues are 0.`,
        });
      }
    }

    // Diagonal dominance
    let strictlyDom = true;
    let weaklyDom = true;
    for (let i = 0; i < n; i++) {
      const diag = Math.abs(A[i][i]);
      let offSum = 0;
      for (let j = 0; j < n; j++) {
        if (i !== j) offSum += Math.abs(A[i][j]);
      }
      if (diag <= offSum + 1e-10) strictlyDom = false;
      if (diag < offSum - 1e-10) weaklyDom = false;
    }
    if (strictlyDom) {
      detected.push({
        name: 'Strictly Diagonally Dominant',
        category: 'Numerical',
        badge: '|aᵢᵢ| > Σ|aᵢⱼ|',
        tone: 'emerald',
        description: 'Every diagonal entry strictly exceeds the sum of off-diagonal magnitudes in its row.',
      });
    } else if (weaklyDom && !isZero) {
      detected.push({
        name: 'Weakly Diagonally Dominant',
        category: 'Numerical',
        badge: '|aᵢᵢ| ≥ Σ|aᵢⱼ|',
        tone: 'blue',
        description: 'Every diagonal magnitude is at least the sum of off-diagonal magnitudes in its row.',
      });
    }

    // Stochastic check
    const allNonNeg = A.every((row) => row.every((v) => v >= -EPS));
    if (allNonNeg) {
      const rowSumsOne = A.every((row) => approxEqual(row.reduce((s, v) => s + v, 0), 1, 1e-6));
      const colSumsOne = Array.from({ length: n }, (_, j) =>
        A.reduce((s, row) => s + row[j], 0)
      ).every((s) => approxEqual(s, 1, 1e-6));
      if (rowSumsOne && colSumsOne) {
        detected.push({
          name: 'Doubly Stochastic',
          category: 'Probability',
          badge: 'Σrow=Σcol=1',
          tone: 'emerald',
          description: 'Non-negative entries with every row and every column summing to 1.',
        });
      } else if (rowSumsOne) {
        detected.push({
          name: 'Row-Stochastic (Markov)',
          category: 'Probability',
          badge: 'Σrow = 1',
          tone: 'cyan',
          description: 'Non-negative entries where every row sums to 1 (transition matrix).',
        });
      }
    }

    // Definiteness (only for symmetric matrices)
    if (isSymmetric) {
      const eigen = calculateEigen(A);
      if (eigen.ok) {
        const reals = eigen.pairs.map((p) => p.value.re);
        if (reals.every((v) => v > EPS)) definiteness = 'Positive Definite';
        else if (reals.every((v) => v >= -EPS)) definiteness = 'Positive Semidefinite';
        else if (reals.every((v) => v < -EPS)) definiteness = 'Negative Definite';
        else if (reals.every((v) => v <= EPS)) definiteness = 'Negative Semidefinite';
        else definiteness = 'Indefinite';

        detected.push({
          name: definiteness,
          category: 'Definiteness',
          badge: definiteness === 'Positive Definite' ? 'xᵀAx > 0' : 'Eigen Sign',
          tone: definiteness.includes('Positive') ? 'emerald' : definiteness.includes('Negative') ? 'amber' : 'purple',
          description: `Classified via real eigenvalues of symmetric A: [${reals
            .map((v) => formatNumber(v, 3))
            .join(', ')}].`,
        });
      }
    }
  }

  return {
    ok: true,
    rows,
    cols,
    isSquare,
    rank,
    determinant,
    trace,
    froNorm,
    definiteness,
    detected,
  };
}

/**
 * Helper: multiply square matrix A (real) by complex vector v = [{re, im}, ...]
 */
function multiplyMatrixComplexVec(A, v) {
  const n = A.length;
  return Array.from({ length: n }, (_, i) => {
    let re = 0;
    let im = 0;
    for (let j = 0; j < n; j++) {
      re += A[i][j] * v[j].re;
      im += A[i][j] * v[j].im;
    }
    return { re: cleanZero(re), im: cleanZero(im) };
  });
}

function complexScaleVec(lambda, v) {
  return v.map((c) => ({
    re: cleanZero(lambda.re * c.re - lambda.im * c.im),
    im: cleanZero(lambda.re * c.im + lambda.im * c.re),
  }));
}

function residualNorm(Av, lv) {
  let sq = 0;
  for (let i = 0; i < Av.length; i++) {
    const dre = Av[i].re - lv[i].re;
    const dim = Av[i].im - lv[i].im;
    sq += dre * dre + dim * dim;
  }
  return Math.sqrt(sq);
}

function normalizeComplexVec(vec) {
  let normSq = 0;
  for (const c of vec) {
    normSq += c.re * c.re + c.im * c.im;
  }
  const norm = Math.sqrt(normSq);
  if (norm < 1e-12) return vec;
  return vec.map((c) => ({
    re: cleanZero(c.re / norm),
    im: cleanZero(c.im / norm),
  }));
}

/**
 * Fallback exact solver for 2×2 matrices (handles defective Jordan blocks & complex roots cleanly)
 */
function solve2x2Eigen(A) {
  const [[a, b], [c, d]] = A;
  const trace = a + d;
  const det = a * d - b * c;
  const disc = trace * trace - 4 * det;

  let lambdas;
  if (disc >= -1e-12) {
    const sq = Math.sqrt(Math.max(0, disc));
    lambdas = [
      { re: cleanZero((trace + sq) / 2), im: 0 },
      { re: cleanZero((trace - sq) / 2), im: 0 },
    ];
  } else {
    const sq = Math.sqrt(-disc);
    lambdas = [
      { re: cleanZero(trace / 2), im: cleanZero(sq / 2) },
      { re: cleanZero(trace / 2), im: cleanZero(-sq / 2) },
    ];
  }

  const findVec2 = (lam) => {
    // Solve (A - lam I)v = 0 => [[a - lam, b], [c, d - lam]]
    const m00 = { re: a - lam.re, im: -lam.im };
    const m01 = { re: b, im: 0 };
    const m10 = { re: c, im: 0 };
    const m11 = { re: d - lam.re, im: -lam.im };

    const mag = (z) => Math.hypot(z.re, z.im);
    // Row 1 candidate: [-m01, m00]
    const r0Norm = Math.hypot(mag(m00), mag(m01));
    const r1Norm = Math.hypot(mag(m10), mag(m11));

    if (r0Norm < 1e-10 && r1Norm < 1e-10) {
      return null; // Scalar matrix: full 2D eigenspace
    }
    const raw =
      r0Norm >= r1Norm
        ? [{ re: -m01.re, im: -m01.im }, m00]
        : [m11, { re: -m10.re, im: -m10.im }];
    return normalizeComplexVec(raw);
  };

  const repeated = Math.hypot(lambdas[0].re - lambdas[1].re, lambdas[0].im - lambdas[1].im) < 1e-8;
  const v0 = findVec2(lambdas[0]);
  if (repeated && v0 === null) {
    // Scalar matrix: two independent basis eigenvectors
    return {
      pairs: [
        { value: lambdas[0], vector: [{ re: 1, im: 0 }, { re: 0, im: 0 }] },
        { value: lambdas[1], vector: [{ re: 0, im: 0 }, { re: 1, im: 0 }] },
      ],
      defective: false,
    };
  }
  if (repeated) {
    // Defective 2x2 (algebraic multiplicity 2, geometric multiplicity 1)
    return {
      pairs: [
        { value: lambdas[0], vector: v0 },
        { value: lambdas[1], vector: null, note: 'Repeated eigenvalue (defective Jordan block: 1 independent eigenvector)' },
      ],
      defective: true,
    };
  }
  return {
    pairs: [
      { value: lambdas[0], vector: findVec2(lambdas[0]) },
      { value: lambdas[1], vector: findVec2(lambdas[1]) },
    ],
    defective: false,
  };
}

/**
 * 9. Eigenvalues and Eigenvectors (via Math.js + 2×2 / defective safety)
 */
export function calculateEigen(A) {
  const rows = A.length;
  const cols = A[0].length;
  if (rows !== cols) {
    return {
      ok: false,
      error: `Eigenvalues and eigenvectors are only defined for square matrices. Your matrix is ${rows}×${cols}.`,
    };
  }

  const n = rows;
  const trace = cleanZero(math.trace(A));
  const determinant = cleanZero(math.det(A));
  let pairs = [];
  let defective = false;
  let solverNote = 'Computed with Math.js QR / Schur eigensolver.';

  if (n === 1) {
    pairs = [
      {
        value: { re: cleanZero(A[0][0]), im: 0 },
        vector: [{ re: 1, im: 0 }],
      },
    ];
    solverNote = '1×1 matrix has trivial eigenvalue λ₁ = a₁₁ and eigenvector [1].';
  } else {
    try {
      const eigResult = math.eigs(A);
      const rawPairs = eigResult.eigenvectors || [];

      if (rawPairs.length === n) {
        pairs = rawPairs.map((entry) => {
          const rawVec = math.isMatrix(entry.vector) ? entry.vector.toArray() : entry.vector;
          const flatVec = Array.isArray(rawVec[0]) ? rawVec.map((r) => r[0]) : rawVec;
          return {
            value: toComplexObj(entry.value),
            vector: normalizeComplexVec(flatVec.map(toComplexObj)),
          };
        });
      } else if (n === 2) {
        const fb = solve2x2Eigen(A);
        pairs = fb.pairs;
        defective = fb.defective;
        solverNote = defective
          ? 'Matrix is defective (repeated eigenvalue with only 1 linearly independent eigenvector).'
          : 'Solved via exact 2×2 characteristic quadratic formula.';
      } else {
        const vals = math.isMatrix(eigResult.values) ? eigResult.values.toArray() : eigResult.values;
        pairs = vals.map((v, idx) => {
          const matched = rawPairs[idx];
          let vector = null;
          if (matched && matched.vector) {
            const rawVec = math.isMatrix(matched.vector) ? matched.vector.toArray() : matched.vector;
            const flatVec = Array.isArray(rawVec[0]) ? rawVec.map((r) => r[0]) : rawVec;
            vector = normalizeComplexVec(flatVec.map(toComplexObj));
          } else {
            defective = true;
          }
          return { value: toComplexObj(v), vector };
        });
      }
    } catch {
      if (n === 2) {
        const fb = solve2x2Eigen(A);
        pairs = fb.pairs;
        defective = fb.defective;
        solverNote = defective
          ? 'Defective 2×2 Jordan-type matrix detected: exact algebraic eigenvalue computed; only 1 independent eigenvector exists.'
          : 'Solved via exact 2×2 characteristic polynomial.';
      } else {
        // Fallback: request eigenvalues without eigenvectors if math.eigs failed only on eigenvectors
        try {
          const valOnly = math.eigs(A, { eigenvectors: false });
          const vals = math.isMatrix(valOnly.values) ? valOnly.values.toArray() : valOnly.values;
          defective = true;
          pairs = vals.map((v) => ({
            value: toComplexObj(v),
            vector: null,
            note: 'Defective or numerically ill-conditioned eigenspace.',
          }));
          solverNote = 'Matrix appears defective (fewer than n linearly independent eigenvectors). Eigenvalues computed via Math.js.';
        } catch (innerErr) {
          return {
            ok: false,
            error: `Could not compute eigendecomposition: ${innerErr.message}`,
          };
        }
      }
    }
  }

  // Sort eigenvalues by real part desc, then imaginary part desc
  pairs.sort((a, b) => {
    if (Math.abs(b.value.re - a.value.re) > 1e-8) return b.value.re - a.value.re;
    return b.value.im - a.value.im;
  });

  // Compute verification residuals ||A v - lambda v||
  const enrichedPairs = pairs.map((p, idx) => {
    let residual = null;
    if (p.vector) {
      const Av = multiplyMatrixComplexVec(A, p.vector);
      const lv = complexScaleVec(p.value, p.vector);
      residual = residualNorm(Av, lv);
    }
    const magnitude = Math.hypot(p.value.re, p.value.im);
    const isReal = Math.abs(p.value.im) < 1e-8;
    return {
      index: idx + 1,
      value: p.value,
      vector: p.vector,
      note: p.note || null,
      residual,
      magnitude,
      isReal,
    };
  });

  const spectralRadius = Math.max(...enrichedPairs.map((p) => p.magnitude));
  const hasComplex = enrichedPairs.some((p) => !p.isReal);
  const sumEigenvalues = enrichedPairs.reduce((acc, p) => acc + p.value.re, 0);

  let charPoly = null;
  if (n === 2) {
    const tr = formatNumber(trace);
    const dt = formatNumber(determinant);
    const signTr = trace >= 0 ? `− ${tr}λ` : `+ ${formatNumber(-trace)}λ`;
    const signDt = determinant >= 0 ? `+ ${dt}` : `− ${formatNumber(-determinant)}`;
    charPoly = `λ² ${signTr} ${signDt} = 0  (Δ = ${formatNumber(trace * trace - 4 * determinant)})`;
  }

  return {
    ok: true,
    n,
    trace,
    determinant,
    sumEigenvalues: cleanZero(sumEigenvalues),
    spectralRadius: cleanZero(spectralRadius),
    hasComplex,
    defective,
    charPoly,
    solverNote,
    pairs: enrichedPairs,
  };
}
