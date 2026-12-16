import assert from 'node:assert/strict';
import {
  parseNumericInput,
  validateMatrixGrid,
  addOrSubtractMatrices,
  multiplyMatrices,
  transposeMatrix,
  calculateInverse,
} from '../src/engine/matrixMath.js';
import * as matrixMath from '../src/engine/matrixMath.js';
import { solveLinearSystem, parseLinearEquations } from '../src/engine/linearSolver.js';
import { MATRIX_LESSONS } from '../src/engine/lessons.js';
import { parseCsvToMatrix } from '../src/engine/csvParser.js';
import { parseOcrTextToGrid } from '../src/engine/ocrParser.js';
import { answerRuleBasedTutor } from '../src/engine/tutorEngine.js';
import { generatePracticeProblem } from '../src/engine/beginnerGuides.js';
import {
  createInitialProgress,
  applyExerciseAttempt,
  applyDetectorCheck,
  analyzeMistakeReport,
  applyMissionComplete,
  analyzePerformance,
} from '../src/engine/progressStore.js';
import { analyzeStudentSubmission } from '../src/engine/mistakeDetector.js';
import {
  createInitialHistoryState,
  pushHistoryEntry,
  undoHistory,
  redoHistory,
} from '../src/engine/historyStore.js';
import { EXPLORER_LESSONS } from '../src/engine/beginnersExplorerData.js';
import {
  createInitialExplorerState,
  isExplorerLessonUnlocked,
  recordExplorerAnswer,
} from '../src/engine/beginnersExplorerStore.js';

function approx(a, b, tol = 1e-6) {
  assert.ok(Math.abs(a - b) <= tol, `Expected ${a} ≈ ${b}`);
}

// Ensure Scalar Multiplication remains removed
assert.equal(matrixMath.scalarMultiplyMatrix, undefined);

// 1. Input parsing & validation (zero, negative, decimal, fractions)
{
  assert.equal(parseNumericInput('0').value, 0);
  assert.equal(parseNumericInput('-3.5').value, -3.5);
  assert.equal(parseNumericInput('1/2').value, 0.5);
  approx(parseNumericInput('sqrt(4)').value, 2);
  assert.equal(parseNumericInput('').ok, false);
  assert.equal(parseNumericInput('abc').ok, false);

  const invalid = validateMatrixGrid([['1', 'bad'], ['3', '4']], 'Test');
  assert.equal(invalid.ok, false);
  assert.ok(invalid.cellErrors['0-1']);

  const valid = validateMatrixGrid([['0', '-1.5'], ['1/2', '4']]);
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.matrix, [[0, -1.5], [0.5, 4]]);
}

// 2 & 3. Addition & Subtraction (including negatives & decimals)
{
  const A = [[1.5, -2], [0, 4]];
  const B = [[5, -1.5], [0, -2]];
  const sum = addOrSubtractMatrices(A, B, 'add');
  assert.equal(sum.ok, true);
  assert.deepEqual(sum.result, [[6.5, -3.5], [0, 2]]);

  const diff = addOrSubtractMatrices(A, B, 'subtract');
  assert.equal(diff.ok, true);
  assert.deepEqual(diff.result, [[-3.5, -0.5], [0, 6]]);

  const mismatch = addOrSubtractMatrices(A, [[1, 2, 3]], 'add');
  assert.equal(mismatch.ok, false);
}

// 4. Matrix Multiplication
{
  const A = [[1, 2, -1], [3, 0, 4]];
  const B = [[2, 1], [-1, 3], [4, 0]];
  const prod = multiplyMatrices(A, B);
  assert.equal(prod.ok, true);
  assert.deepEqual(prod.result, [[-4, 7], [22, 3]]);

  const bad = multiplyMatrices([[1, 2]], [[1, 2]]);
  assert.equal(bad.ok, false);
}

// 5. Transpose
{
  const t = transposeMatrix([[1, 4], [2, 5], [3, 6]]);
  assert.equal(t.ok, true);
  assert.deepEqual(t.result, [[1, 2, 3], [4, 5, 6]]);
}

// 6. Inverse Matrix Calculator
{
  const inv2 = calculateInverse([[4, 7], [2, 6]]);
  assert.equal(inv2.ok, true);
  approx(inv2.determinant, 10);
  approx(inv2.result[0][0], 0.6);
  approx(inv2.result[0][1], -0.7);
  approx(inv2.result[1][0], -0.2);
  approx(inv2.result[1][1], 0.4);
  assert.ok(inv2.maxResidual < 1e-10);
  assert.equal(inv2.formulaSteps.length, 3);
  assert.ok(inv2.gaussSteps.length > 0);

  const inv3 = calculateInverse([[2, -1, 0], [-1, 2, -1], [0, -1, 2]]);
  assert.equal(inv3.ok, true);
  approx(inv3.determinant, 4);
  assert.ok(inv3.maxResidual < 1e-10);

  const sing = calculateInverse([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
  assert.equal(sing.ok, false);
  assert.equal(sing.singular, true);
  approx(sing.determinant, 0);
  assert.ok(sing.error.includes('does not exist'));
  assert.ok(sing.explanationEnglish.length > 10);
  assert.ok(sing.explanationHinglish.length > 10);

  const nonSq = calculateInverse([[1, 2, 3]]);
  assert.equal(nonSq.ok, false);
}

// 7. Linear Equation Solver
{
  const A3 = [[2, 1, -1], [-3, -1, 2], [-2, 1, 2]];
  const b3 = [8, -11, -3];
  for (const method of ['gauss-jordan', 'gaussian']) {
    const res = solveLinearSystem(A3, b3, method);
    assert.equal(res.ok, true);
    assert.equal(res.status, 'unique');
    approx(res.solutionVector[0], 2);
    approx(res.solutionVector[1], 3);
    approx(res.solutionVector[2], -1);
  }

  const resInf = solveLinearSystem([[1, 2, -1], [2, 4, -2], [1, 1, 0]], [3, 6, 2], 'gaussian');
  assert.equal(resInf.status, 'infinite');

  const resInc = solveLinearSystem([[1, 1, 1], [2, 2, 2], [1, -1, 2]], [4, 10, 3], 'gauss-jordan');
  assert.equal(resInc.status, 'inconsistent');

  const parsed = parseLinearEquations('2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3');
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.varNames, ['x', 'y', 'z']);
}

// 8. CSV Data Converter
{
  const csvRes = parseCsvToMatrix('Name,Math,Sci\nA,90,85\nB,70,80', { hasHeader: true });
  assert.equal(csvRes.ok, true);
  assert.deepEqual(csvRes.colNames, ['Math', 'Sci']);
  assert.deepEqual(csvRes.matrix, [[90, 85], [70, 80]]);

  const badCsv = parseCsvToMatrix('Name,City\nA,Delhi', { hasHeader: true });
  assert.equal(badCsv.ok, false);
}

// 9. OCR Text Parser
{
  const ocrOk = parseOcrTextToGrid('2 5 1\n4 -3 8');
  assert.equal(ocrOk.ok, true);
  assert.deepEqual(ocrOk.grid, [['2', '5', '1'], ['4', '-3', '8']]);

  const ocrEmpty = parseOcrTextToGrid('hello world');
  assert.equal(ocrEmpty.ok, false);
}

// 10. Rule-Based AI Tutor & Beginner Practice Generator
{
  const tut = answerRuleBasedTutor('How does matrix multiplication work?', 'hinglish');
  assert.equal(tut.title, 'Matrix Multiplication');
  assert.ok(tut.explanation.length > 20);

  const inlineTut = answerRuleBasedTutor('[[1, 2], [3, 4]] + [[5, 6], [7, 8]]', 'english');
  assert.ok(inlineTut.example.includes('6'));

  for (const op of ['add', 'subtract', 'multiply', 'transpose', 'inverse', 'linear-solver']) {
    for (const lvl of ['beginner', 'intermediate', 'advanced']) {
      const p = generatePracticeProblem(op, lvl);
      assert.ok(p.A.length > 0);
    }
  }
}

// 11. Progress Store & History Time Machine
{
  let prog = createInitialProgress();
  prog = applyExerciseAttempt(prog, { topic: 'add', correct: true, points: 20 });
  prog = applyExerciseAttempt(prog, { topic: 'inverse', correct: false, points: 20 });
  prog = applyMissionComplete(prog, 'm1-cafe', 50);
  const anal = analyzePerformance(prog);
  assert.equal(prog.totalCompleted, 2);
  assert.equal(anal.overallAccuracy, 50);
  assert.ok(anal.weakTopics.some((t) => t.id === 'inverse'));

  let hist = createInitialHistoryState();
  hist = pushHistoryEntry(hist, { title: 'Step 1', operation: 'add', gridA: [['1']], resultGrid: [['2']] });
  hist = pushHistoryEntry(hist, { title: 'Step 2', operation: 'inverse', gridA: [['2']], resultGrid: [['0.5']] });
  assert.equal(hist.cursor, 0);
  hist = undoHistory(hist);
  assert.equal(hist.cursor, 1);
  hist = redoHistory(hist);
  assert.equal(hist.cursor, 0);
}

// 12. Learning Mode & Beginners Explorer Curricula
{
  assert.equal(MATRIX_LESSONS.length, 12);
  for (const lesson of MATRIX_LESSONS) {
    assert.ok(!/scalar/i.test(JSON.stringify(lesson)));
  }

  assert.equal(EXPLORER_LESSONS.length, 6);
  let exp = createInitialExplorerState();
  assert.equal(isExplorerLessonUnlocked(EXPLORER_LESSONS, 0, exp.completedLessonIds), true);
  assert.equal(isExplorerLessonUnlocked(EXPLORER_LESSONS, 1, exp.completedLessonIds), false);

  const l1 = EXPLORER_LESSONS[0];
  exp = recordExplorerAnswer(exp, EXPLORER_LESSONS, l1.id, l1.practiceQuestions[0].id, l1.practiceQuestions[0].correctAnswer, true);
  exp = recordExplorerAnswer(exp, EXPLORER_LESSONS, l1.id, l1.practiceQuestions[1].id, l1.practiceQuestions[1].correctAnswer, true);
  assert.equal(isExplorerLessonUnlocked(EXPLORER_LESSONS, 1, exp.completedLessonIds), true);
}

// 13. Smart Mistake Detector across ALL 6 supported operations (correct & incorrect + error categories)
{
  // Addition: correct vs arithmetic error
  const addOk = analyzeStudentSubmission({
    topic: 'add',
    gridA: [['1', '2'], ['3', '4']],
    gridB: [['5', '-1'], ['0', '2']],
    studentGrid: [['6', '1'], ['3', '6']],
  });
  assert.equal(addOk.ok, true);
  assert.equal(addOk.isCorrect, true);

  const addWrong = analyzeStudentSubmission({
    topic: 'add',
    gridA: [['1', '2'], ['3', '4']],
    gridB: [['5', '-1'], ['0', '2']],
    studentGrid: [['6', '3'], ['3', '6']],
  });
  assert.equal(addWrong.isCorrect, false);
  assert.equal(addWrong.errorCategory, 'calculation-error');
  assert.equal(addWrong.wrongCount, 1);
  assert.ok(addWrong.hints.english.length > 0 && addWrong.hints.hinglish.length > 0);

  // Subtraction: correct vs double-negative trap
  const subOk = analyzeStudentSubmission({
    topic: 'subtract',
    gridA: [['6', '2'], ['1', '5']],
    gridB: [['4', '-3'], ['1', '2']],
    studentGrid: [['2', '5'], ['0', '3']],
  });
  assert.equal(subOk.isCorrect, true);

  const subTrap = analyzeStudentSubmission({
    topic: 'subtract',
    gridA: [['6', '2'], ['1', '5']],
    gridB: [['4', '-3'], ['1', '2']],
    studentGrid: [['2', '-1'], ['0', '3']],
  });
  assert.equal(subTrap.isCorrect, false);
  assert.equal(subTrap.mistakeType, 'Double-Negative Sign Error');

  // Multiplication: correct vs element-wise mistake
  const mulOk = analyzeStudentSubmission({
    topic: 'multiply',
    gridA: [['1', '2'], ['3', '4']],
    gridB: [['2', '0'], ['1', '5']],
    studentGrid: [['4', '10'], ['10', '20']],
  });
  assert.equal(mulOk.isCorrect, true);

  const mulEw = analyzeStudentSubmission({
    topic: 'multiply',
    gridA: [['1', '2'], ['3', '4']],
    gridB: [['2', '0'], ['1', '5']],
    studentGrid: [['2', '0'], ['3', '20']],
  });
  assert.equal(mulEw.isCorrect, false);
  assert.equal(mulEw.mistakeType, 'Element-wise Multiplication');

  // Transpose: correct vs forgot transpose
  const trOk = analyzeStudentSubmission({
    topic: 'transpose',
    gridA: [['1', '4'], ['2', '5']],
    studentGrid: [['1', '2'], ['4', '5']],
  });
  assert.equal(trOk.isCorrect, true);

  const trWrong = analyzeStudentSubmission({
    topic: 'transpose',
    gridA: [['1', '4'], ['2', '5']],
    studentGrid: [['1', '4'], ['2', '5']],
  });
  assert.equal(trWrong.isCorrect, false);
  assert.equal(trWrong.mistakeType, 'Matrix Not Transposed');

  // Inverse: correct (decimal tolerance), forgot divide by det(A), and singular
  const invOk = analyzeStudentSubmission({
    topic: 'inverse',
    gridA: [['4', '7'], ['2', '6']],
    studentGrid: [['0.6', '-0.7'], ['-0.2', '0.4']],
  });
  assert.equal(invOk.isCorrect, true);

  const invNoDet = analyzeStudentSubmission({
    topic: 'inverse',
    gridA: [['4', '7'], ['2', '6']],
    studentGrid: [['6', '-7'], ['-2', '4']],
  });
  assert.equal(invNoDet.isCorrect, false);
  assert.equal(invNoDet.mistakeType, 'Forgot to Divide by det(A)');

  const invSing = analyzeStudentSubmission({
    topic: 'inverse',
    gridA: [['1', '2'], ['2', '4']],
    studentGrid: [['0', '0'], ['0', '0']],
  });
  assert.equal(invSing.ok, false);
  assert.equal(invSing.mistakeType, 'Singular Matrix (det = 0)');

  // Linear Solver: correct vs swapped variables
  const linOk = analyzeStudentSubmission({
    topic: 'linear-solver',
    gridA: [['2', '1'], ['1', '-1']],
    vectorB: ['5', '1'],
    studentVector: ['2', '1'],
  });
  assert.equal(linOk.isCorrect, true);

  const linSwap = analyzeStudentSubmission({
    topic: 'linear-solver',
    gridA: [['2', '1'], ['1', '-1']],
    vectorB: ['5', '1'],
    studentVector: ['1', '2'],
  });
  assert.equal(linSwap.isCorrect, false);
  assert.equal(linSwap.mistakeType, 'Swapped Variables');

  // Dimension error & Invalid input error categories
  const dimErr = analyzeStudentSubmission({
    topic: 'add',
    gridA: [['1', '2', '3']],
    gridB: [['1', '2']],
    studentGrid: [['2', '4']],
  });
  assert.equal(dimErr.errorCategory, 'dimension-error');

  const invInput = analyzeStudentSubmission({
    topic: 'add',
    gridA: [['1', 'abc']],
    gridB: [['1', '2']],
    studentGrid: [['2', '3']],
  });
  assert.equal(invInput.errorCategory, 'invalid-input');

  // Mistake Report & Improvement Over Time
  let pRep = createInitialProgress();
  pRep = applyDetectorCheck(pRep, {
    topic: 'multiply',
    isCorrect: false,
    errorCategory: 'calculation-error',
    mistakeType: 'Element-wise Multiplication',
    summary: 'Multiplied cell-by-cell.',
  });
  pRep = applyDetectorCheck(pRep, {
    topic: 'multiply',
    isCorrect: false,
    errorCategory: 'calculation-error',
    mistakeType: 'Element-wise Multiplication',
    summary: 'Multiplied cell-by-cell.',
  });
  pRep = applyDetectorCheck(pRep, { topic: 'multiply', isCorrect: true });
  pRep = applyDetectorCheck(pRep, { topic: 'add', isCorrect: true });

  const rep = analyzeMistakeReport(pRep);
  assert.equal(rep.totalMistakes, 2);
  assert.equal(rep.mostCommonMistake.type, 'Element-wise Multiplication');
  assert.equal(rep.mostCommonMistake.count, 2);
  assert.equal(rep.improvementOverTime.hasTrend, true);
  assert.equal(rep.improvementOverTime.delta, 100); // 0% -> 100%!
}

console.log('All MatrixLab engine, inverse, solver, mistake detector, CSV, OCR, tutor, progress, history & explorer tests passed!');
