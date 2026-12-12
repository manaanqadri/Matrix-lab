import assert from 'node:assert/strict';
import {
  parseNumericInput,
  validateMatrixGrid,
  addOrSubtractMatrices,
  multiplyMatrices,
  scalarMultiplyMatrix,
  transposeMatrix,
  calculateDeterminant,
  calculateInverse,
  detectMatrixTypes,
  calculateEigen,
} from '../src/engine/matrixMath.js';

function approx(a, b, tol = 1e-6) {
  assert.ok(Math.abs(a - b) <= tol, `Expected ${a} ≈ ${b}`);
}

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

// 2. Addition & Subtraction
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

// 3. Matrix Multiplication
{
  const A = [[1, 2, -1], [3, 0, 4]];
  const B = [[2, 1], [-1, 3], [4, 0]];
  const prod = multiplyMatrices(A, B);
  assert.equal(prod.ok, true);
  assert.deepEqual(prod.result, [[-4, 7], [22, 3]]);

  const bad = multiplyMatrices([[1, 2]], [[1, 2]]);
  assert.equal(bad.ok, false);
}

// 4. Scalar Multiplication
{
  const res = scalarMultiplyMatrix(2, [[1, -2], [3, 4]]);
  assert.equal(res.ok, true);
  assert.deepEqual(res.result, [[2, -4], [6, 8]]);
  approx(res.detBefore, 10);
  approx(res.detAfter, 40);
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

// 6. Determinant
{
  const d2 = calculateDeterminant([[4, 2], [1, 3]]);
  assert.equal(d2.ok, true);
  approx(d2.determinant, 10);

  const d3 = calculateDeterminant([[2, -1, 3], [0, 4, 1], [5, 2, -2]]);
  assert.equal(d3.ok, true);
  approx(d3.determinant, -85);

  const d4 = calculateDeterminant([
    [2, 1, 0, 1],
    [1, 3, 1, 0],
    [0, 1, 2, 1],
    [1, 0, 1, 3],
  ]);
  assert.equal(d4.ok, true);
  approx(d4.determinant, 12);

  const nonSq = calculateDeterminant([[1, 2, 3]]);
  assert.equal(nonSq.ok, false);
}

// 7. Inverse
{
  const inv = calculateInverse([[4, 7], [2, 6]]);
  assert.equal(inv.ok, true);
  approx(inv.result[0][0], 0.6);
  approx(inv.result[0][1], -0.7);
  approx(inv.result[1][0], -0.2);
  approx(inv.result[1][1], 0.4);
  assert.ok(inv.maxResidual < 1e-10);

  const sing = calculateInverse([[1, 2], [2, 4]]);
  assert.equal(sing.ok, false);
  assert.equal(sing.singular, true);
}

// 8. Matrix Type Detector
{
  const ortho = detectMatrixTypes([[0.6, -0.8], [0.8, 0.6]]);
  assert.ok(ortho.detected.some((d) => d.name === 'Orthogonal Matrix'));

  const spd = detectMatrixTypes([[4, 1, 0], [1, 3, 1], [0, 1, 2]]);
  assert.ok(spd.detected.some((d) => d.name === 'Positive Definite'));

  const nilp = detectMatrixTypes([[0, 1, 2], [0, 0, 3], [0, 0, 0]]);
  assert.ok(nilp.detected.some((d) => d.name === 'Nilpotent Matrix'));

  const markov = detectMatrixTypes([[0.7, 0.3], [0.2, 0.8]]);
  assert.ok(markov.detected.some((d) => d.name === 'Row-Stochastic (Markov)'));
}

// 9. Eigenvalues & Eigenvectors
{
  // Real distinct 2x2: [[4, 1], [2, 3]] -> lambda = 5, 2
  const eReal = calculateEigen([[4, 1], [2, 3]]);
  assert.equal(eReal.ok, true);
  approx(eReal.pairs[0].value.re, 5);
  approx(eReal.pairs[1].value.re, 2);
  assert.ok(eReal.pairs[0].residual < 1e-8);
  assert.ok(eReal.pairs[1].residual < 1e-8);

  // Complex rotation 2x2: [[0, -1], [1, 0]] -> lambda = ±i
  const eComplex = calculateEigen([[0, -1], [1, 0]]);
  assert.equal(eComplex.ok, true);
  assert.equal(eComplex.hasComplex, true);
  approx(eComplex.pairs[0].value.re, 0);
  approx(Math.abs(eComplex.pairs[0].value.im), 1);
  assert.ok(eComplex.pairs[0].residual < 1e-8);

  // Defective Jordan block 2x2: [[2, 1], [0, 2]] -> repeated lambda = 2
  const eDef = calculateEigen([[2, 1], [0, 2]]);
  assert.equal(eDef.ok, true);
  assert.equal(eDef.defective, true);
  approx(eDef.pairs[0].value.re, 2);
  assert.ok(eDef.pairs[0].residual < 1e-8);

  // Symmetric 3x3
  const eSym3 = calculateEigen([[2, -1, 0], [-1, 2, -1], [0, -1, 2]]);
  assert.equal(eSym3.ok, true);
  assert.equal(eSym3.pairs.length, 3);
  eSym3.pairs.forEach((p) => assert.ok(p.residual < 1e-8));

  // 3x3 mixed real + complex conjugate eigenvalues
  const eMixed3 = calculateEigen([[0, -1, 0], [1, 0, 0], [0, 0, 3]]);
  assert.equal(eMixed3.ok, true);
  assert.equal(eMixed3.pairs.length, 3);
  assert.equal(eMixed3.hasComplex, true);
  approx(eMixed3.pairs[0].value.re, 3);
  eMixed3.pairs.forEach((p) => {
    if (p.vector) assert.ok(p.residual < 1e-8);
  });

  // 3x3 defective Jordan block
  const eJordan3 = calculateEigen([[2, 1, 0], [0, 2, 1], [0, 0, 2]]);
  assert.equal(eJordan3.ok, true);
  assert.equal(eJordan3.pairs.length, 3);
  approx(eJordan3.pairs[0].value.re, 2);

  // Non-square error checks
  assert.equal(calculateInverse([[1, 2, 3], [4, 5, 6]]).ok, false);
  assert.equal(calculateEigen([[1, 2, 3], [4, 5, 6]]).ok, false);

  // Zero matrix detection
  const zDet = detectMatrixTypes([[0, 0], [0, 0]]);
  assert.ok(zDet.detected.some((d) => d.name === 'Zero (Null) Matrix'));
  assert.ok(zDet.detected.some((d) => d.name === 'Singular (Non-Invertible)'));
}

console.log('All MatrixLab engine tests passed!');
