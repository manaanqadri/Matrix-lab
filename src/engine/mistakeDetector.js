import {
  validateMatrixGrid,
  addOrSubtractMatrices,
  multiplyMatrices,
  transposeMatrix,
  calculateInverse,
  formatNumber,
  cleanZero,
} from './matrixMath.js';
import { solveLinearSystem } from './linearSolver.js';

const TOL = 1e-3;

function approx(a, b, tol = TOL) {
  return Math.abs(a - b) <= tol;
}

function gridsMatch(S, T, tol = TOL) {
  if (!S || !T || S.length !== T.length || S[0].length !== T[0].length) return false;
  for (let i = 0; i < S.length; i++) {
    for (let j = 0; j < S[0].length; j++) {
      if (!approx(S[i][j], T[i][j], tol)) return false;
    }
  }
  return true;
}

/**
 * Analyze a student's submitted matrix or vector answer across:
 * add, subtract, multiply, transpose, inverse, linear-solver.
 */
export function analyzeStudentSubmission({
  topic,
  gridA,
  gridB = null,
  vectorB = null,
  studentGrid = null,
  studentVector = null,
}) {
  // 1. Validate Problem Inputs
  const valA = validateMatrixGrid(gridA, 'Matrix A');
  if (!valA.ok) {
    return {
      ok: false,
      errorCategory: 'invalid-input',
      mistakeType: 'Invalid Input Syntax',
      cellErrorsA: valA.cellErrors,
      summaryEnglish: valA.error,
      summaryHinglish: 'Matrix A ke highlighted red cells mein valid numbers ya fractions (jaise -2, 0.5, 1/2) bharo.',
      hints: {
        english: ['Check red cells in Matrix A—make sure no cell is empty or contains letters.'],
        hinglish: ['Matrix A ke red cells check karo—koi bhi cell khaali ya invalid text nahi hona chahiye.'],
      },
      correctSteps: { english: [], hinglish: [] },
    };
  }

  const A = valA.matrix;
  let B = null;

  if (topic === 'add' || topic === 'subtract' || topic === 'multiply') {
    const valB = validateMatrixGrid(gridB, 'Matrix B');
    if (!valB.ok) {
      return {
        ok: false,
        errorCategory: 'invalid-input',
        mistakeType: 'Invalid Input Syntax',
        cellErrorsB: valB.cellErrors,
        summaryEnglish: valB.error,
        summaryHinglish: 'Matrix B ke highlighted red cells mein valid numbers bharo.',
        hints: {
          english: ['Check red cells in Matrix B before submitting.'],
          hinglish: ['Submit karne se pehle Matrix B ke red cells theek karo.'],
        },
        correctSteps: { english: [], hinglish: [] },
      };
    }
    B = valB.matrix;
  }

  let bVec = null;
  if (topic === 'linear-solver') {
    const valVecB = validateMatrixGrid(
      (vectorB || []).map((v) => [v]),
      'Constants Vector b'
    );
    if (!valVecB.ok) {
      return {
        ok: false,
        errorCategory: 'invalid-input',
        mistakeType: 'Invalid Input Syntax',
        summaryEnglish: valVecB.error,
        summaryHinglish: 'Constants Vector b mein har equation ke liye valid number daalo.',
        hints: {
          english: ['Every entry in constants vector b must be a valid number.'],
          hinglish: ['Constants b ke har box mein ek valid number hona chahiye.'],
        },
        correctSteps: { english: [], hinglish: [] },
      };
    }
    bVec = valVecB.matrix.map((r) => r[0]);
  }

  // 2. Compute Mathematical Truth & Check Problem Validity / Dimensions
  if (topic === 'add' || topic === 'subtract') {
    const res = addOrSubtractMatrices(A, B, topic);
    if (!res.ok) {
      return {
        ok: false,
        errorCategory: 'dimension-error',
        mistakeType: 'Dimension Mismatch',
        summaryEnglish: res.error,
        summaryHinglish: `Dimension mismatch! Matrix A (${A.length}×${A[0].length}) aur Matrix B (${B.length}×${B[0].length}) ka size bilkul same hona chahiye.`,
        hints: {
          english: [
            `Addition/Subtraction requires identical dimensions. Resize B to ${A.length}×${A[0].length}.`,
          ],
          hinglish: [
            `Addition/Subtraction ke liye dono ka order same hona chahiye. B ko ${A.length}×${A[0].length} banao.`,
          ],
        },
        correctSteps: { english: [res.error], hinglish: ['Dimension same hone par hi operation possible hai.'] },
      };
    }

    const stepsEn = res.cellSteps.flat().map((s) => `C[${s.row + 1},${s.col + 1}] = ${s.expression}`);
    const stepsHi = res.cellSteps
      .flat()
      .map((s) => `Position (${s.row + 1},${s.col + 1}): ${s.expression}`);

    return evaluateMatrixAnswer({
      topic,
      A,
      B,
      correctResult: res.result,
      studentGrid,
      correctSteps: { english: stepsEn, hinglish: stepsHi },
    });
  }

  if (topic === 'multiply') {
    const res = multiplyMatrices(A, B);
    if (!res.ok) {
      return {
        ok: false,
        errorCategory: 'dimension-error',
        mistakeType: 'Dimension Mismatch',
        summaryEnglish: res.error,
        summaryHinglish: `Multiplication invalid hai: Matrix A ke columns (${A[0].length}) aur Matrix B ki rows (${B.length}) barabar honi chahiye.`,
        hints: {
          english: [
            `Check the inner dimensions: A is ${A.length}×${A[0].length} and B is ${B.length}×${B[0].length}.`,
          ],
          hinglish: [
            `Inner dimensions match karo: A (${A.length}×${A[0].length}) ke columns = B (${B.length}×${B[0].length}) ki rows.`,
          ],
        },
        correctSteps: { english: [res.error], hinglish: ['Inner dimensions match nahi kar rahe.'] },
      };
    }

    const flatDots = res.dotProducts.flat();
    const stepsEn = flatDots.map(
      (d) =>
        `C[${d.row + 1},${d.col + 1}] = Row ${d.row + 1}(A) · Col ${d.col + 1}(B) = ${d.formula} = ${formatNumber(d.value)}`
    );
    const stepsHi = flatDots.map(
      (d) =>
        `C[${d.row + 1},${d.col + 1}]: Row ${d.row + 1}(A) aur Col ${d.col + 1}(B) ka dot product = ${d.formula} = ${formatNumber(d.value)}`
    );

    return evaluateMatrixAnswer({
      topic,
      A,
      B,
      correctResult: res.result,
      studentGrid,
      correctSteps: { english: stepsEn, hinglish: stepsHi },
    });
  }

  if (topic === 'transpose') {
    const res = transposeMatrix(A);
    const stepsEn = [];
    const stepsHi = [];
    for (let i = 0; i < res.result.length; i++) {
      for (let j = 0; j < res.result[0].length; j++) {
        stepsEn.push(`(Aᵀ)[${i + 1},${j + 1}] = A[${j + 1},${i + 1}] = ${formatNumber(res.result[i][j])}`);
        stepsHi.push(`Row ${i + 1}, Col ${j + 1} of Aᵀ aaya A[${j + 1},${i + 1}] = ${formatNumber(res.result[i][j])} se`);
      }
    }

    return evaluateMatrixAnswer({
      topic,
      A,
      B: null,
      correctResult: res.result,
      studentGrid,
      correctSteps: { english: stepsEn, hinglish: stepsHi },
    });
  }

  if (topic === 'inverse') {
    const res = calculateInverse(A);
    if (!res.ok) {
      return {
        ok: false,
        errorCategory: res.singular ? 'calculation-error' : 'dimension-error',
        mistakeType: res.singular ? 'Singular Matrix (det = 0)' : 'Dimension Mismatch',
        summaryEnglish: res.error,
        summaryHinglish: res.explanationHinglish || res.error,
        hints: {
          english: [
            res.singular
              ? 'Compute det(A) first—if it equals 0, no inverse matrix exists.'
              : 'Inverse only exists for square matrices (rows = columns).',
          ],
          hinglish: [
            res.singular
              ? 'Pehle det(A) nikalo—agar 0 aaye toh inverse exist nahi karta.'
              : 'Inverse sirf square matrix (rows = columns) ka hi nikalta hai.',
          ],
        },
        correctSteps: {
          english: [res.explanationEnglish || res.error],
          hinglish: [res.explanationHinglish || res.error],
        },
      };
    }

    const stepsEn =
      res.formulaSteps.length > 0
        ? res.formulaSteps.map((s) => s.english)
        : res.gaussSteps.map((s) => `${s.operation}: ${s.english}`);
    const stepsHi =
      res.formulaSteps.length > 0
        ? res.formulaSteps.map((s) => s.hinglish)
        : res.gaussSteps.map((s) => `${s.operation}: ${s.hinglish}`);

    return evaluateMatrixAnswer({
      topic,
      A,
      B: null,
      detA: res.determinant,
      correctResult: res.result,
      studentGrid,
      correctSteps: { english: stepsEn, hinglish: stepsHi },
    });
  }

  if (topic === 'linear-solver') {
    const res = solveLinearSystem(A, bVec, 'gauss-jordan');
    if (!res.ok) {
      return {
        ok: false,
        errorCategory: 'dimension-error',
        mistakeType: 'Dimension Mismatch',
        summaryEnglish: res.error,
        summaryHinglish: res.error,
        hints: {
          english: ['Make sure Coefficient Matrix A and Constants Vector b have the same number of rows.'],
          hinglish: ['Matrix A ki rows aur constants b ki length barabar honi chahiye.'],
        },
        correctSteps: { english: [], hinglish: [] },
      };
    }

    if (res.status !== 'unique') {
      return {
        ok: false,
        errorCategory: 'dimension-error',
        mistakeType: res.statusLabel,
        summaryEnglish: `This system has ${res.statusLabel}. ${res.explanation}`,
        summaryHinglish: `Is system ka ${res.statusLabel} hai. Unique solution ke liye har variable ka pivot hona zaroori hai.`,
        hints: {
          english: ['Check rank(A) vs rank([A|b])—not every system has a single unique solution.'],
          hinglish: ['rank(A) aur rank([A|b]) compare karo—har system ka unique solution nahi hota.'],
        },
        correctSteps: {
          english: res.steps.map((s) => `${s.operation}: ${s.explanation}`),
          hinglish: res.steps.map((s) => `${s.operation}: ${s.explanation}`),
        },
      };
    }

    const valStud = validateMatrixGrid(
      (studentVector || []).map((v) => [v]),
      'Your Answer'
    );
    if (!valStud.ok) {
      return {
        ok: false,
        errorCategory: 'invalid-input',
        mistakeType: 'Invalid Input Syntax',
        summaryEnglish: valStud.error,
        summaryHinglish: 'Apne har variable answer box mein valid number ya fraction likho.',
        hints: {
          english: ['Enter a valid number for every variable before checking.'],
          hinglish: ['Check karne se pehle har variable ke liye valid number daalo.'],
        },
        correctSteps: { english: [], hinglish: [] },
      };
    }

    const sVec = valStud.matrix.map((r) => r[0]);
    if (sVec.length !== res.solutionVector.length) {
      return {
        ok: false,
        errorCategory: 'dimension-error',
        mistakeType: 'Variable Count Mismatch',
        summaryEnglish: `Expected ${res.solutionVector.length} variable values (${res.varNames.join(', ')}), got ${sVec.length}.`,
        summaryHinglish: `${res.solutionVector.length} variables ke answers chahiye, lekin ${sVec.length} diye gaye hain.`,
        hints: {
          english: ['Match the number of submitted variables to the columns of A.'],
          hinglish: ['Jitne variables hain utne hi answers submit karo.'],
        },
        correctSteps: { english: [], hinglish: [] },
      };
    }

    const varDiffs = res.solutionVector.map((truth, idx) => {
      const yours = sVec[idx];
      const isMatch = approx(yours, truth);
      return {
        name: res.varNames[idx],
        yours,
        truth,
        diff: cleanZero(yours - truth),
        isMatch,
      };
    });

    const wrongVars = varDiffs.filter((v) => !v.isMatch);
    const stepsEn = [
      ...res.steps.map((s) => `${s.operation}: ${s.explanation}`),
      `Final values: ${res.varNames.map((vn, i) => `${vn} = ${formatNumber(res.solutionVector[i], 4)}`).join(', ')}`,
    ];
    const stepsHi = [
      ...res.steps.map((s) => `${s.operation}: row reduction step`),
      `Final answer: ${res.varNames.map((vn, i) => `${vn} = ${formatNumber(res.solutionVector[i], 4)}`).join(', ')}`,
    ];

    if (wrongVars.length === 0) {
      return {
        ok: true,
        isCorrect: true,
        topic,
        varDiffs,
        correctVector: res.solutionVector,
        varNames: res.varNames,
        summaryEnglish: 'All variable values are 100% accurate!',
        summaryHinglish: 'Shabash! Sabhi variables ki values bilkul sahi hain!',
        correctSteps: { english: stepsEn, hinglish: stepsHi },
      };
    }

    let mistakeType = 'Calculation Error';
    let whyEn = `${wrongVars.length} variable(s) did not satisfy all equations.`;
    let whyHi = `${wrongVars.length} variable(s) ki value equations ko satisfy nahi kar rahi.`;

    if (sVec.length === 2 && approx(sVec[0], res.solutionVector[1]) && approx(sVec[1], res.solutionVector[0])) {
      mistakeType = 'Swapped Variables';
      whyEn = 'You swapped the values of x and y! Column 1 represents x and Column 2 represents y.';
      whyHi = 'Aapne x aur y ki values aapas mein swap kar di hain! Column 1 x hota hai aur Column 2 y.';
    } else if (varDiffs.every((v) => approx(v.yours, -v.truth))) {
      mistakeType = 'Sign Flip Error';
      whyEn = 'Every variable has the opposite sign (+ / −). Check the signs when moving terms or updating column b.';
      whyHi = 'Har variable ka sign (+ / −) ulta aa gaya hai. Constants column b ke signs check karo.';
    }

    return {
      ok: true,
      isCorrect: false,
      errorCategory: 'calculation-error',
      mistakeType,
      topic,
      wrongCount: wrongVars.length,
      varDiffs,
      correctVector: res.solutionVector,
      varNames: res.varNames,
      summaryEnglish: whyEn,
      summaryHinglish: whyHi,
      hints: {
        english: [
          `Plug your values into Equation 1 (${A[0].map((c, j) => `${formatNumber(c)}${res.varNames[j]}`).join(' + ')} = ${formatNumber(bVec[0])})—do both sides match?`,
          `Double-check row reduction step ${Math.min(2, res.steps.length)}—make sure you updated column b too.`,
        ],
        hinglish: [
          `Apne answers ko pehli equation mein rakhkar check karo—kya LHS aur RHS barabar aa rahe hain?`,
          `Row operations lagate waqt right-side constant column b ko bhi update karna mat bhoolo.`,
        ],
      },
      correctSteps: { english: stepsEn, hinglish: stepsHi },
    };
  }

  return {
    ok: false,
    errorCategory: 'invalid-input',
    mistakeType: 'Unsupported Topic',
    summaryEnglish: `Unsupported topic "${topic}".`,
    summaryHinglish: `Topic "${topic}" supported nahi hai.`,
    hints: { english: [], hinglish: [] },
    correctSteps: { english: [], hinglish: [] },
  };
}

function evaluateMatrixAnswer({ topic, A, B, detA = null, correctResult, studentGrid, correctSteps }) {
  const valStudent = validateMatrixGrid(studentGrid, 'Your Answer');
  if (!valStudent.ok) {
    return {
      ok: false,
      errorCategory: 'invalid-input',
      mistakeType: 'Invalid Input Syntax',
      cellErrorsStudent: valStudent.cellErrors,
      summaryEnglish: valStudent.error,
      summaryHinglish: 'Apne answer grid ke red cells mein valid numbers bharo (koi cell khaali mat chhodo).',
      hints: {
        english: ['Check the highlighted red cells in Your Answer—enter numbers like -2, 0.5, or 1/3.'],
        hinglish: ['Apne answer ke red cells check karo—valid number ya fraction daalo.'],
      },
      correctResult,
      correctSteps,
    };
  }

  const S = valStudent.matrix;
  const expRows = correctResult.length;
  const expCols = correctResult[0].length;

  if (S.length !== expRows || S[0].length !== expCols) {
    return {
      ok: false,
      errorCategory: 'dimension-error',
      mistakeType: 'Wrong Answer Dimensions',
      summaryEnglish: `Your answer is ${S.length}×${S[0].length}, but the correct answer must be ${expRows}×${expCols}.`,
      summaryHinglish: `Aapka answer ${S.length}×${S[0].length} size ka hai, jabki sahi answer ${expRows}×${expCols} hona chahiye.`,
      hints: {
        english: [
          topic === 'multiply'
            ? `Outer dimensions rule: (${A.length}×${A[0].length}) · (${B.length}×${B[0].length}) produces ${expRows}×${expCols}.`
            : topic === 'transpose'
              ? `Transposing ${A.length}×${A[0].length} flips rows and columns to ${expRows}×${expCols}.`
              : `Result must be ${expRows}×${expCols}.`,
        ],
        hinglish: [
          topic === 'multiply'
            ? `Multiplication ke result ka size A ki rows (${A.length}) × B ke columns (${B[0].length}) hota hai.`
            : topic === 'transpose'
              ? `Transpose karne par ${A.length}×${A[0].length} palat kar ${expRows}×${expCols} ban jata hai.`
              : `Answer ka size ${expRows}×${expCols} hona chahiye.`,
        ],
      },
      correctResult,
      correctSteps,
    };
  }

  const cellDiffs = [];
  let wrongCount = 0;

  for (let i = 0; i < expRows; i++) {
    const rowDiffs = [];
    for (let j = 0; j < expCols; j++) {
      const yours = S[i][j];
      const truth = correctResult[i][j];
      const diff = cleanZero(yours - truth);
      const isMatch = approx(yours, truth);
      if (!isMatch) wrongCount++;

      let reasonEn = 'Exact match!';
      let reasonHi = 'Bilkul sahi!';

      if (!isMatch) {
        if (topic === 'add') {
          reasonEn = `At (${i + 1},${j + 1}), ${formatNumber(A[i][j])} + ${formatNumber(B[i][j])} = ${formatNumber(truth)}, not ${formatNumber(yours)}.`;
          reasonHi = `Position (${i + 1},${j + 1}) par ${formatNumber(A[i][j])} + ${formatNumber(B[i][j])} = ${formatNumber(truth)} hota hai, ${formatNumber(yours)} nahi.`;
        } else if (topic === 'subtract') {
          if (B[i][j] < 0 && approx(yours, A[i][j] + B[i][j])) {
            reasonEn = `Double-negative trap at (${i + 1},${j + 1}): ${formatNumber(A[i][j])} − (${formatNumber(B[i][j])}) means adding +${formatNumber(-B[i][j])}, giving ${formatNumber(truth)}.`;
            reasonHi = `Minus-minus trap (${i + 1},${j + 1}) par: ${formatNumber(A[i][j])} − (${formatNumber(B[i][j])}) ka matlab add karna hai → ${formatNumber(truth)}.`;
          } else {
            reasonEn = `At (${i + 1},${j + 1}), ${formatNumber(A[i][j])} − ${formatNumber(B[i][j])} = ${formatNumber(truth)}, not ${formatNumber(yours)}.`;
            reasonHi = `Position (${i + 1},${j + 1}) par ${formatNumber(A[i][j])} − ${formatNumber(B[i][j])} = ${formatNumber(truth)} aana chahiye.`;
          }
        } else if (topic === 'multiply') {
          const dotExpr = A[i].map((aV, k) => `(${formatNumber(aV)}×${formatNumber(B[k][j])})`).join(' + ');
          reasonEn = `Cell (${i + 1},${j + 1}) is Row ${i + 1}(A) · Col ${j + 1}(B) = ${dotExpr} = ${formatNumber(truth)}.`;
          reasonHi = `Cell (${i + 1},${j + 1}) ke liye Row ${i + 1}(A) · Col ${j + 1}(B) = ${dotExpr} = ${formatNumber(truth)} hota hai.`;
        } else if (topic === 'transpose') {
          reasonEn = `(Aᵀ)[${i + 1},${j + 1}] must come from A[${j + 1},${i + 1}] = ${formatNumber(A[j][i])}.`;
          reasonHi = `(Aᵀ)[${i + 1},${j + 1}] ki value A[${j + 1},${i + 1}] = ${formatNumber(A[j][i])} honi chahiye.`;
        } else if (topic === 'inverse') {
          reasonEn = `Expected A⁻¹[${i + 1},${j + 1}] = ${formatNumber(truth)} (your value ${formatNumber(yours)} differs by ${formatNumber(diff)}).`;
          reasonHi = `A⁻¹[${i + 1},${j + 1}] ki sahi value ${formatNumber(truth)} hai (aapne ${formatNumber(yours)} likha).`;
        }
      }

      rowDiffs.push({ row: i, col: j, yours, truth, diff, isMatch, reasonEn, reasonHi });
    }
    cellDiffs.push(rowDiffs);
  }

  if (wrongCount === 0) {
    return {
      ok: true,
      isCorrect: true,
      topic,
      wrongCount: 0,
      cellDiffs,
      correctResult,
      summaryEnglish: 'Excellent! Every cell matches the mathematically verified answer.',
      summaryHinglish: 'Shabash! Aapka poora matrix answer bilkul sahi hai!',
      correctSteps,
    };
  }

  // Detect specific repeated mistake patterns
  let mistakeType = 'Arithmetic / Calculation Error';
  let summaryEnglish = `Found ${wrongCount} incorrect cell(s) highlighted in red below.`;
  let summaryHinglish = `Neeche ${wrongCount} galat cell(s) red mein highlight kiye gaye hain.`;

  if (topic === 'multiply') {
    if (A.length === B.length && A[0].length === B[0].length && expRows === A.length && expCols === A[0].length) {
      const ew = A.map((r, i) => r.map((v, j) => v * B[i][j]));
      if (gridsMatch(S, ew)) {
        mistakeType = 'Element-wise Multiplication';
        summaryEnglish = 'You multiplied matching cells A[i,j] × B[i,j] instead of taking Row(A) · Column(B) dot products!';
        summaryHinglish = 'Aapne galti se same position wale numbers seedhe multiply kar diye! Matrix multiplication mein Row(A) × Column(B) dot product lagta hai.';
      }
    }
    if (mistakeType === 'Arithmetic / Calculation Error') {
      const rev = multiplyMatrices(B, A);
      if (rev.ok && gridsMatch(S, rev.result)) {
        mistakeType = 'Reversed Multiplication (B × A)';
        summaryEnglish = 'You computed B × A instead of A × B! Matrix multiplication order matters.';
        summaryHinglish = 'Aapne A × B ki jagah B × A nikaal diya! Matrix multiplication mein order zaroori hota hai.';
      }
    }
  } else if (topic === 'subtract') {
    const revSub = addOrSubtractMatrices(B, A, 'subtract');
    if (revSub.ok && gridsMatch(S, revSub.result)) {
      mistakeType = 'Subtraction Order Reversal (B − A)';
      summaryEnglish = 'You calculated B − A instead of A − B. Always subtract the second matrix from the first!';
      summaryHinglish = 'Aapne A − B ki jagah B − A kar diya! Hamesha pehle matrix A mein se B ko ghatao.';
    } else if (
      cellDiffs.flat().some((c) => !c.isMatch && B[c.row][c.col] < 0 && approx(c.yours, A[c.row][c.col] + B[c.row][c.col]))
    ) {
      mistakeType = 'Double-Negative Sign Error';
      summaryEnglish = 'Watch out for subtracting negative numbers: minus a negative turns into plus!';
      summaryHinglish = 'Negative number ghatate waqt sign ki galti hui: minus aur minus milkar plus ho jata hai!';
    }
  } else if (topic === 'transpose') {
    if (gridsMatch(S, A)) {
      mistakeType = 'Matrix Not Transposed';
      summaryEnglish = 'Your answer matches the original matrix A—remember to swap rows and columns!';
      summaryHinglish = 'Aapka answer original matrix A jaisa hi hai—rows aur columns ko swap karna mat bhoolo!';
    }
  } else if (topic === 'inverse' && detA !== null) {
    const unscaled = correctResult.map((r) => r.map((v) => v * detA));
    if (Math.abs(detA - 1) > 1e-3 && gridsMatch(S, unscaled)) {
      mistakeType = 'Forgot to Divide by det(A)';
      summaryEnglish = `You found the adjugate matrix correctly, but forgot to divide every entry by det(A) = ${formatNumber(detA)}!`;
      summaryHinglish = `Aapne adjugate sahi nikala, par har element ko det(A) = ${formatNumber(detA)} se divide karna bhool gaye!`;
    } else if (A.length === 2) {
      const forgotNeg = [
        [A[1][1] / detA, A[0][1] / detA],
        [A[1][0] / detA, A[0][0] / detA],
      ];
      if (gridsMatch(S, forgotNeg)) {
        mistakeType = 'Forgot Adjugate Sign Negation';
        summaryEnglish = 'You swapped the diagonal, but forgot to negate the off-diagonal entries (−b and −c)!';
        summaryHinglish = 'Aapne diagonal toh swap kiya par off-diagonal numbers (−b aur −c) ka sign ulta karna bhool gaye!';
      }
    }
  }

  const firstWrong = cellDiffs.flat().find((c) => !c.isMatch);
  const hints = {
    english: [
      `Focus on position (${firstWrong.row + 1}, ${firstWrong.col + 1})—your answer (${formatNumber(firstWrong.yours)}) needs checking.`,
      topic === 'multiply'
        ? `Multiply Row ${firstWrong.row + 1} of A with Column ${firstWrong.col + 1} of B and add the products.`
        : topic === 'inverse'
          ? `Check det(A) first and verify whether every entry was divided by det(A).`
          : `Re-check the operation rule at row ${firstWrong.row + 1}, column ${firstWrong.col + 1}.`,
    ],
    hinglish: [
      `Position (${firstWrong.row + 1}, ${firstWrong.col + 1}) ko dhyan se check karo—wahan ${formatNumber(firstWrong.yours)} galat hai.`,
      topic === 'multiply'
        ? `A ki Row ${firstWrong.row + 1} aur B ke Column ${firstWrong.col + 1} ka dot product dobara calculate karo.`
        : topic === 'inverse'
          ? `det(A) check karo aur dekho ki har element det(A) se divide hua hai ya nahi.`
          : `Row ${firstWrong.row + 1}, Column ${firstWrong.col + 1} par calculation phir se check karo.`,
    ],
  };

  return {
    ok: true,
    isCorrect: false,
    errorCategory: 'calculation-error',
    mistakeType,
    topic,
    wrongCount,
    totalCells: expRows * expCols,
    cellDiffs,
    correctResult,
    summaryEnglish,
    summaryHinglish,
    hints,
    correctSteps,
  };
}

export const MISTAKE_DETECTOR_SAMPLES = [
  {
    id: 'md-mul',
    label: 'Multiply Mistake',
    topic: 'multiply',
    A: [['1', '2'], ['3', '4']],
    B: [['2', '0'], ['1', '5']],
    studentGrid: [['2', '0'], ['3', '20']],
  },
  {
    id: 'md-sub',
    label: 'Double-Negative Trap',
    topic: 'subtract',
    A: [['6', '2'], ['1', '5']],
    B: [['4', '-3'], ['1', '2']],
    studentGrid: [['2', '-1'], ['0', '3']],
  },
  {
    id: 'md-inv',
    label: 'Inverse Missing det(A)',
    topic: 'inverse',
    A: [['4', '7'], ['2', '6']],
    studentGrid: [['6', '-7'], ['-2', '4']],
  },
  {
    id: 'md-trans',
    label: 'Transpose Forgot Flip',
    topic: 'transpose',
    A: [['1', '4'], ['2', '5']],
    studentGrid: [['1', '4'], ['2', '5']],
  },
  {
    id: 'md-lin',
    label: 'Linear System Swap',
    topic: 'linear-solver',
    A: [['2', '1'], ['1', '-1']],
    b: ['5', '1'],
    studentVector: ['1', '2'],
  },
];
