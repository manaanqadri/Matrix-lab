import assert from 'node:assert/strict';
import {
  parseNumericInput,
  validateMatrixGrid,
  addOrSubtractMatrices,
  multiplyMatrices,
  transposeMatrix,
} from '../src/engine/matrixMath.js';
import * as matrixMath from '../src/engine/matrixMath.js';
import { solveLinearSystem, parseLinearEquations } from '../src/engine/linearSolver.js';
import { MATRIX_LESSONS } from '../src/engine/lessons.js';

function approx(a, b, tol = 1e-6) {
  assert.ok(Math.abs(a - b) <= tol, `Expected ${a} ≈ ${b}`);
}

// Ensure removed operations are not exported
assert.equal(matrixMath.scalarMultiplyMatrix, undefined);
assert.equal(matrixMath.calculateDeterminant, undefined);
assert.equal(matrixMath.calculateInverse, undefined);
assert.equal(matrixMath.detectMatrixTypes, undefined);
assert.equal(matrixMath.calculateEigen, undefined);

// 1. Input parsing & validation
{
  assert.equal(parseNumericInput('1/2').value, 0.5);
  approx(parseNumericInput('sqrt(4)').value, 2);
  assert.equal(parseNumericInput('').ok, false);
  assert.equal(parseNumericInput('abc').ok, false);

  const invalid = validateMatrixGrid([['1', 'bad'], ['3', '4']], 'Test');
  assert.equal(invalid.ok, false);
  assert.ok(invalid.cellErrors['0-1']);

  const valid = validateMatrixGrid([['1', '1/2'], ['-3', '4']]);
  assert.equal(valid.ok, true);
  assert.deepEqual(valid.matrix, [[1, 0.5], [-3, 4]]);
}

// 2 & 3. Addition & Subtraction
{
  const A = [[1, 2], [3, 4]];
  const B = [[5, -1], [0, 2]];
  const sum = addOrSubtractMatrices(A, B, 'add');
  assert.equal(sum.ok, true);
  assert.deepEqual(sum.result, [[6, 1], [3, 6]]);

  const diff = addOrSubtractMatrices(A, B, 'subtract');
  assert.equal(diff.ok, true);
  assert.deepEqual(diff.result, [[-4, 3], [3, 2]]);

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

  const sym = transposeMatrix([[2, 3], [3, 5]]);
  assert.equal(sym.isSymmetric, true);

  const skew = transposeMatrix([[0, 2], [-2, 0]]);
  assert.equal(skew.isSkewSymmetric, true);
}

// 6. Linear Equation Solver (Gaussian & Gauss-Jordan)
{
  // 2x2 unique with row swap needed
  const swapGj = solveLinearSystem([[0, 1], [1, 1]], [2, 3], 'gauss-jordan');
  assert.equal(swapGj.ok, true);
  assert.equal(swapGj.status, 'unique');
  approx(swapGj.solutionVector[0], 1);
  approx(swapGj.solutionVector[1], 2);

  // 3x3 unique (both methods)
  const A3 = [[2, 1, -1], [-3, -1, 2], [-2, 1, 2]];
  const b3 = [8, -11, -3];
  for (const method of ['gauss-jordan', 'gaussian']) {
    const res = solveLinearSystem(A3, b3, method);
    assert.equal(res.ok, true);
    assert.equal(res.status, 'unique');
    approx(res.solutionVector[0], 2);
    approx(res.solutionVector[1], 3);
    approx(res.solutionVector[2], -1);
    assert.ok(res.maxResidual < 1e-9);
    assert.ok(res.steps.length > 0);
    if (method === 'gaussian') {
      assert.equal(res.backSubSteps.length, 3);
    }
  }

  // 4x4 unique
  const A4 = [[2, 1, -1, 1], [1, 3, 2, -1], [0, 1, 3, 2], [1, -1, 1, 4]];
  const b4 = [5, 7, 9, 8];
  const res4 = solveLinearSystem(A4, b4, 'gauss-jordan');
  assert.equal(res4.ok, true);
  assert.equal(res4.status, 'unique');
  approx(res4.solutionVector[0], 1);
  approx(res4.solutionVector[1], 2);
  approx(res4.solutionVector[2], 1);
  approx(res4.solutionVector[3], 2);

  // Infinitely many solutions
  const AInf = [[1, 2, -1], [2, 4, -2], [1, 1, 0]];
  const bInf = [3, 6, 2];
  const resInf = solveLinearSystem(AInf, bInf, 'gaussian');
  assert.equal(resInf.ok, true);
  assert.equal(resInf.status, 'infinite');
  assert.equal(resInf.freeCount, 1);
  assert.equal(resInf.parametricVariables.length, 3);

  // Inconsistent system (no solution)
  const AInc = [[1, 1, 1], [2, 2, 2], [1, -1, 2]];
  const bInc = [4, 10, 3];
  const resInc = solveLinearSystem(AInc, bInc, 'gauss-jordan');
  assert.equal(resInc.ok, true);
  assert.equal(resInc.status, 'inconsistent');
  assert.ok(resInc.rankA < resInc.rankAug);

  // Equation text parser
  const parsed = parseLinearEquations('2x + y - z = 8\n-3x - y + 2z = -11\n-2x + y + 2z = -3');
  assert.equal(parsed.ok, true);
  assert.deepEqual(parsed.varNames, ['x', 'y', 'z']);
  assert.deepEqual(parsed.gridB, ['8', '-11', '-3']);

  const badEq = parseLinearEquations('2x + y');
  assert.equal(badEq.ok, false);
}

// 7. Learning Mode curriculum validation
{
  assert.equal(MATRIX_LESSONS.length, 12);
  const expectedTitles = [
    'Introduction to Matrices',
    'Types of Matrices',
    'Matrix Order (Rows and Columns)',
    'Matrix Addition',
    'Matrix Subtraction',
    'Matrix Multiplication',
    'Matrix Transpose',
    'Determinants',
    'Inverse of a Matrix',
    'Rank and Trace',
    'Eigenvalues and Eigenvectors',
    'Linear Equations',
  ];
  assert.deepEqual(
    MATRIX_LESSONS.map((l) => l.title),
    expectedTitles
  );
  for (const lesson of MATRIX_LESSONS) {
    assert.ok(lesson.definition.length > 10);
    assert.ok(lesson.formula.length > 3);
    assert.ok(lesson.example.steps.length >= 2);
    assert.ok(lesson.example.answer.length > 2);
    assert.ok(lesson.explanation.length > 20);
    assert.ok(!/scalar/i.test(JSON.stringify(lesson)), `Lesson "${lesson.title}" must not reference scalar`);
  }
}

console.log('All MatrixLab engine, linear solver, and learning curriculum tests passed!');
