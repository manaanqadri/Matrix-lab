import { cleanZero, formatNumber, parseNumericInput } from './matrixMath.js';

const ZERO_TOL = 1e-9;

function cloneMatrix(M) {
  return M.map((row) => row.map((v) => cleanZero(v)));
}

export function getVariableNames(n) {
  if (n === 2) return ['x', 'y'];
  if (n === 3) return ['x', 'y', 'z'];
  return Array.from({ length: n }, (_, i) => `x${i + 1}`);
}

/**
 * Format a single variable expression like "3 − 2t₁ + t₂"
 */
function formatParametricExpression(constant, freeTerms, paramNames) {
  const parts = [];
  const c = cleanZero(constant);

  if (Math.abs(c) > ZERO_TOL) {
    parts.push(formatNumber(c));
  }

  freeTerms.forEach((coeff, idx) => {
    const val = cleanZero(coeff);
    if (Math.abs(val) <= ZERO_TOL) return;
    const param = paramNames[idx];
    const absVal = Math.abs(val);
    const coeffStr = Math.abs(absVal - 1) <= ZERO_TOL ? '' : `${formatNumber(absVal)}`;

    if (parts.length === 0) {
      parts.push(val < 0 ? `−${coeffStr}${param}` : `${coeffStr}${param}`);
    } else {
      parts.push(val < 0 ? `− ${coeffStr}${param}` : `+ ${coeffStr}${param}`);
    }
  });

  if (parts.length === 0) return '0';
  return parts.join(' ');
}

/**
 * Format a single linear equation row: a₁x + a₂y + ... = b
 */
export function formatEquationRow(coeffs, rhs, varNames) {
  const terms = [];
  coeffs.forEach((val, idx) => {
    const c = cleanZero(val);
    if (Math.abs(c) <= ZERO_TOL) return;
    const vName = varNames[idx] || `x${idx + 1}`;
    const absC = Math.abs(c);
    const magStr = Math.abs(absC - 1) <= ZERO_TOL ? '' : formatNumber(absC);

    if (terms.length === 0) {
      terms.push(c < 0 ? `−${magStr}${vName}` : `${magStr}${vName}`);
    } else {
      terms.push(c < 0 ? `− ${magStr}${vName}` : `+ ${magStr}${vName}`);
    }
  });

  const lhs = terms.length > 0 ? terms.join(' ') : '0';
  return `${lhs} = ${formatNumber(cleanZero(rhs))}`;
}

/**
 * Internal helper to reduce [A | b] to RREF cleanly without step logging (used for parametric form)
 */
function computeRrefSilent(A, b) {
  const m = A.length;
  const n = A[0].length;
  const aug = A.map((row, i) => [...row, b[i]]);
  const pivotCols = [];
  let pivotRow = 0;

  for (let col = 0; col < n && pivotRow < m; col++) {
    let bestRow = pivotRow;
    let maxVal = Math.abs(aug[pivotRow][col]);
    for (let r = pivotRow + 1; r < m; r++) {
      if (Math.abs(aug[r][col]) > maxVal) {
        maxVal = Math.abs(aug[r][col]);
        bestRow = r;
      }
    }
    if (maxVal <= ZERO_TOL) continue;

    if (bestRow !== pivotRow) {
      [aug[pivotRow], aug[bestRow]] = [aug[bestRow], aug[pivotRow]];
    }

    const pv = aug[pivotRow][col];
    for (let j = col; j <= n; j++) {
      aug[pivotRow][j] = cleanZero(aug[pivotRow][j] / pv);
    }

    for (let r = 0; r < m; r++) {
      if (r !== pivotRow) {
        const factor = aug[r][col];
        if (Math.abs(factor) > ZERO_TOL) {
          for (let j = col; j <= n; j++) {
            aug[r][j] = cleanZero(aug[r][j] - factor * aug[pivotRow][j]);
          }
        }
      }
    }

    pivotCols.push(col);
    pivotRow++;
  }

  return { rref: aug, pivotCols };
}

/**
 * Solve a linear system Ax = b using Gaussian Elimination (REF) or Gauss-Jordan Elimination (RREF).
 * @param {number[][]} A - m × n coefficient matrix
 * @param {number[]} b - length-m constants vector
 * @param {'gauss-jordan'|'gaussian'} method
 */
export function solveLinearSystem(A, b, method = 'gauss-jordan') {
  if (!Array.isArray(A) || A.length === 0 || !Array.isArray(A[0]) || A[0].length === 0) {
    return { ok: false, error: 'Coefficient matrix A cannot be empty.' };
  }
  const m = A.length;
  const n = A[0].length;
  if (!Array.isArray(b) || b.length !== m) {
    return {
      ok: false,
      error: `Constants vector b must have ${m} entries to match the ${m} equations.`,
    };
  }

  const coeffMatrix = cloneMatrix(A);
  const initialAug = A.map((row, i) => [...row.map((v) => cleanZero(v)), cleanZero(b[i])]);
  const aug = cloneMatrix(initialAug);
  const steps = [];
  const pivotCols = [];
  const pivotRowIndices = [];
  let pivotRow = 0;

  for (let col = 0; col < n && pivotRow < m; col++) {
    let bestRow = pivotRow;
    let maxVal = Math.abs(aug[pivotRow][col]);
    for (let r = pivotRow + 1; r < m; r++) {
      if (Math.abs(aug[r][col]) > maxVal) {
        maxVal = Math.abs(aug[r][col]);
        bestRow = r;
      }
    }

    if (maxVal <= ZERO_TOL) {
      continue;
    }

    if (bestRow !== pivotRow) {
      [aug[pivotRow], aug[bestRow]] = [aug[bestRow], aug[pivotRow]];
      steps.push({
        step: steps.length + 1,
        type: 'swap',
        operation: `R${pivotRow + 1} ↔ R${bestRow + 1}`,
        explanation: `Swap Row ${pivotRow + 1} and Row ${bestRow + 1} so we have a strong non-zero pivot (${formatNumber(
          aug[pivotRow][col]
        )}) in Column ${col + 1}.`,
        matrix: cloneMatrix(aug),
      });
    }

    const pv = aug[pivotRow][col];

    if (method === 'gauss-jordan') {
      if (Math.abs(pv - 1) > ZERO_TOL) {
        for (let j = col; j <= n; j++) {
          aug[pivotRow][j] = cleanZero(aug[pivotRow][j] / pv);
        }
        steps.push({
          step: steps.length + 1,
          type: 'scale',
          operation: `R${pivotRow + 1} ← R${pivotRow + 1} ÷ (${formatNumber(pv)})`,
          explanation: `Divide Row ${pivotRow + 1} by ${formatNumber(pv)} to make the leading pivot equal to 1.`,
          matrix: cloneMatrix(aug),
        });
      }

      for (let r = 0; r < m; r++) {
        if (r === pivotRow) continue;
        const factor = aug[r][col];
        if (Math.abs(factor) > ZERO_TOL) {
          for (let j = col; j <= n; j++) {
            aug[r][j] = cleanZero(aug[r][j] - factor * aug[pivotRow][j]);
          }
          steps.push({
            step: steps.length + 1,
            type: 'eliminate',
            operation: `R${r + 1} ← R${r + 1} − (${formatNumber(factor)})·R${pivotRow + 1}`,
            explanation: `Eliminate entry (${r + 1}, ${col + 1}) to 0 using the pivot in Row ${pivotRow + 1}.`,
            matrix: cloneMatrix(aug),
          });
        }
      }
    } else {
      // Gaussian Elimination (Row Echelon Form)
      for (let r = pivotRow + 1; r < m; r++) {
        const factor = aug[r][col] / pv;
        if (Math.abs(factor) > ZERO_TOL) {
          for (let j = col; j <= n; j++) {
            aug[r][j] = cleanZero(aug[r][j] - factor * aug[pivotRow][j]);
          }
          steps.push({
            step: steps.length + 1,
            type: 'eliminate',
            operation: `R${r + 1} ← R${r + 1} − (${formatNumber(factor)})·R${pivotRow + 1}`,
            explanation: `Use pivot ${formatNumber(pv)} in Row ${pivotRow + 1} to clear entry (${r + 1}, ${
              col + 1
            }) below the diagonal.`,
            matrix: cloneMatrix(aug),
          });
        }
      }
    }

    pivotCols.push(col);
    pivotRowIndices.push(pivotRow);
    pivotRow++;
  }

  const rankA = pivotCols.length;
  const varNames = getVariableNames(n);

  // Check for inconsistency: row of zeros in A with non-zero constant in b
  let contradictionRow = null;
  let contradictionValue = null;
  for (let r = 0; r < m; r++) {
    const allZeroLeft = aug[r].slice(0, n).every((v) => Math.abs(v) <= ZERO_TOL);
    if (allZeroLeft && Math.abs(aug[r][n]) > 1e-7) {
      contradictionRow = r + 1;
      contradictionValue = cleanZero(aug[r][n]);
      break;
    }
  }

  if (contradictionRow !== null) {
    return {
      ok: true,
      method,
      status: 'inconsistent',
      statusLabel: 'No Solution (Inconsistent System)',
      m,
      n,
      rankA,
      rankAug: rankA + 1,
      varNames,
      coeffMatrix,
      initialAugmented: initialAug,
      finalAugmented: cloneMatrix(aug),
      steps,
      backSubSteps: [],
      contradictionRow,
      contradictionValue,
      explanation: `After row reduction, Row ${contradictionRow} simplifies to 0 = ${formatNumber(
        contradictionValue
      )}, which is impossible. Because rank(A) = ${rankA} is less than rank([A | b]) = ${
        rankA + 1
      }, the equations contradict each other and have no solution.`,
    };
  }

  // Consistent system
  if (rankA === n) {
    // Unique solution
    const solutionVector = Array(n).fill(0);
    const backSubSteps = [];

    if (method === 'gauss-jordan') {
      for (let i = 0; i < pivotCols.length; i++) {
        const col = pivotCols[i];
        const r = pivotRowIndices[i];
        solutionVector[col] = cleanZero(aug[r][n]);
      }
    } else {
      for (let i = pivotCols.length - 1; i >= 0; i--) {
        const col = pivotCols[i];
        const r = pivotRowIndices[i];
        const pivotVal = aug[r][col];
        let rhs = aug[r][n];
        const subtractedTerms = [];
        for (let j = col + 1; j < n; j++) {
          if (Math.abs(aug[r][j]) > ZERO_TOL) {
            rhs -= aug[r][j] * solutionVector[j];
            subtractedTerms.push(`(${formatNumber(aug[r][j])})(${formatNumber(solutionVector[j])})`);
          }
        }
        const val = cleanZero(rhs / pivotVal);
        solutionVector[col] = val;
        const termText =
          subtractedTerms.length > 0
            ? `[ ${formatNumber(aug[r][n])} − (${subtractedTerms.join(' + ')}) ] ÷ ${formatNumber(pivotVal)}`
            : `${formatNumber(aug[r][n])} ÷ ${formatNumber(pivotVal)}`;
        backSubSteps.push(`${varNames[col]} = ${termText} = ${formatNumber(val)}`);
      }
    }

    // Residual verification max |Ax - b|
    let maxResidual = 0;
    for (let i = 0; i < m; i++) {
      let lhs = 0;
      for (let j = 0; j < n; j++) {
        lhs += A[i][j] * solutionVector[j];
      }
      maxResidual = Math.max(maxResidual, Math.abs(lhs - b[i]));
    }

    return {
      ok: true,
      method,
      status: 'unique',
      statusLabel: 'Unique Solution',
      m,
      n,
      rankA,
      rankAug: rankA,
      varNames,
      coeffMatrix,
      initialAugmented: initialAug,
      finalAugmented: cloneMatrix(aug),
      steps,
      backSubSteps,
      solutionVector,
      maxResidual,
      explanation: `Every variable has its own pivot column (rank(A) = rank([A | b]) = ${n}), so all ${n} equations give one exact point where every equation is satisfied simultaneously.`,
    };
  }

  // Infinitely many solutions (rankA < n)
  const { rref, pivotCols: rrefPivots } = computeRrefSilent(A, b);
  const pivotSet = new Set(rrefPivots);
  const freeCols = [];
  for (let c = 0; c < n; c++) {
    if (!pivotSet.has(c)) freeCols.push(c);
  }

  const paramNames =
    freeCols.length === 1
      ? ['t']
      : freeCols.map((_, idx) => `t${idx + 1}`);

  const parametricVariables = [];
  const particularSolution = Array(n).fill(0);

  for (let c = 0; c < n; c++) {
    if (!pivotSet.has(c)) {
      const fIdx = freeCols.indexOf(c);
      parametricVariables.push({
        name: varNames[c],
        isFree: true,
        paramName: paramNames[fIdx],
        expression: `${paramNames[fIdx]} (free parameter)`,
      });
    } else {
      const rIdx = rrefPivots.indexOf(c);
      const constant = cleanZero(rref[rIdx][n]);
      particularSolution[c] = constant;
      const freeTerms = freeCols.map((fc) => cleanZero(-rref[rIdx][fc]));
      parametricVariables.push({
        name: varNames[c],
        isFree: false,
        expression: formatParametricExpression(constant, freeTerms, paramNames),
      });
    }
  }

  return {
    ok: true,
    method,
    status: 'infinite',
    statusLabel: 'Infinitely Many Solutions',
    m,
    n,
    rankA,
    rankAug: rankA,
    varNames,
    freeCount: freeCols.length,
    paramNames,
    parametricVariables,
    particularSolution,
    coeffMatrix,
    initialAugmented: initialAug,
    finalAugmented: cloneMatrix(aug),
    steps,
    backSubSteps: [],
    explanation: `The system is consistent (rank(A) = rank([A | b]) = ${rankA}), but there are ${freeCols.length} free variable${
      freeCols.length > 1 ? 's' : ''
    } because ${rankA} < ${n} unknowns. Choosing any real value for ${paramNames.join(
      ', '
    )} produces a valid solution.`,
  };
}

/**
 * Parse a text block of linear equations (one equation per line) into A, b, and variable names.
 * Supports e.g.:
 *   2x + y - z = 8
 *   -3x - y + 2z = -11
 *   x1 + 1/2 x2 = 4
 */
export function parseLinearEquations(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (lines.length === 0) {
    return { ok: false, error: 'Please enter at least one linear equation (for example: 2x + y = 5).' };
  }
  if (lines.length > 8) {
    return { ok: false, error: 'Please enter at most 8 equations.' };
  }

  const parsedRows = [];
  const varSet = new Set();

  for (let lineIdx = 0; lineIdx < lines.length; lineIdx++) {
    const line = lines[lineIdx];
    const eqParts = line.split('=');
    if (eqParts.length !== 2 || !eqParts[0].trim() || !eqParts[1].trim()) {
      return {
        ok: false,
        error: `Equation ${lineIdx + 1} ("${line}") must contain one "=" sign with expressions on both sides.`,
      };
    }

    const rowVars = {};
    let constantRHS = 0;

    const parseSide = (expr, sideSign) => {
      // Remove spaces and optional explicit multiplication like 2*x
      const cleaned = expr.replace(/\s+/g, '').replace(/(\d)\*([a-zA-Z])/g, '$1$2');
      if (!cleaned) return { ok: false, error: `Missing expression in equation ${lineIdx + 1}.` };

      // Match signed terms like +2.5x1, -1/2y, x, -z, +8
      const tokenRegex = /[+-]?(?:(?:\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)|(?=[a-zA-Z]))(?:[a-zA-Z][a-zA-Z0-9_]*)?/g;
      const matches = cleaned.match(tokenRegex);
      if (!matches || matches.join('') !== cleaned) {
        return {
          ok: false,
          error: `Could not parse equation ${lineIdx + 1} ("${line}"). Use terms like 2x + 3y = 7 or x1 - 2x2 = 4.`,
        };
      }

      for (const tok of matches) {
        const m = tok.match(/^([+-]?)(\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?)?([a-zA-Z][a-zA-Z0-9_]*)?$/);
        if (!m || (!m[2] && !m[3])) {
          return { ok: false, error: `Invalid term "${tok}" in equation ${lineIdx + 1}.` };
        }
        const sign = m[1] === '-' ? -1 : 1;
        const numStr = m[2];
        const varName = m[3];

        let numVal = 1;
        if (numStr) {
          const evalRes = parseNumericInput(numStr);
          if (!evalRes.ok) {
            return { ok: false, error: `Invalid number "${numStr}" in equation ${lineIdx + 1}.` };
          }
          numVal = evalRes.value;
        }

        const signedVal = sign * numVal;
        if (varName) {
          varSet.add(varName);
          rowVars[varName] = (rowVars[varName] || 0) + sideSign * signedVal;
        } else {
          // Move constants to RHS: LHS constant subtracts from RHS, RHS constant adds to RHS
          constantRHS += -sideSign * signedVal;
        }
      }
      return { ok: true };
    };

    const lhsRes = parseSide(eqParts[0], 1);
    if (!lhsRes.ok) return lhsRes;
    const rhsRes = parseSide(eqParts[1], -1);
    if (!rhsRes.ok) return rhsRes;

    parsedRows.push({ rowVars, rhs: cleanZero(constantRHS) });
  }

  if (varSet.size === 0) {
    return { ok: false, error: 'No variables found. Include variables such as x, y, z or x1, x2.' };
  }
  if (varSet.size > 8) {
    return { ok: false, error: 'MatrixLab supports up to 8 variables at a time.' };
  }

  // Sort variable names naturally: x, y, z, w or x1, x2, ... or alphabetical
  const preferredOrder = ['x', 'y', 'z', 'w'];
  const varNames = Array.from(varSet).sort((a, b) => {
    const ia = preferredOrder.indexOf(a);
    const ib = preferredOrder.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;

    const ma = a.match(/^([a-zA-Z]+)(\d+)$/);
    const mb = b.match(/^([a-zA-Z]+)(\d+)$/);
    if (ma && mb && ma[1] === mb[1]) {
      return Number(ma[2]) - Number(mb[2]);
    }
    return a.localeCompare(b);
  });

  const gridA = parsedRows.map((row) =>
    varNames.map((v) => formatNumber(cleanZero(row.rowVars[v] || 0), 6))
  );
  const gridB = parsedRows.map((row) => formatNumber(cleanZero(row.rhs), 6));

  return {
    ok: true,
    gridA,
    gridB,
    varNames,
  };
}
