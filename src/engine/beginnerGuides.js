import {
  addOrSubtractMatrices,
  multiplyMatrices,
  transposeMatrix,
  calculateInverse,
  formatNumber,
  cleanZero,
} from './matrixMath.js';
import { solveLinearSystem } from './linearSolver.js';

export const BEGINNER_CONTENT = {
  add: {
    title: 'Matrix Addition (A + B)',
    formula: 'C[i, j] = A[i, j] + B[i, j]',
    formulaExplain: {
      english: 'Take the number at row i, column j of A, and add it to the number at the exact same spot in B.',
      hinglish: 'Matrix A ki row i aur column j wale number ko Matrix B ke bilkul same position wale number se add kar do.',
    },
    realLife: {
      english: 'Imagine two shops tracking apples and bananas sold on Monday and Tuesday. To get combined 2-day sales for each fruit on each day, you add matching cells!',
      hinglish: 'Socho do dukaanon ke Monday aur Tuesday ke apples aur bananas ka data table hai. Total sales nikalne ke liye aap same row aur column ke numbers ko jodte ho—yahi Matrix Addition hai!',
    },
    whySteps: {
      english: [
        'Step 1 (Check Size): Both matrices must have the same rows and columns so every number has a partner.',
        'Step 2 (Pair Matching Positions): Match A[1,1] with B[1,1], A[1,2] with B[1,2], and so on.',
        'Step 3 (Add Carefully): Add each pair to form the new matrix C of the exact same size.',
      ],
      hinglish: [
        'Step 1 (Size Check Karo): Dono matrices ke rows aur columns bilkul same hone chahiye taaki har number ko partner mile.',
        'Step 2 (Same Position Match Karo): A[1,1] ko B[1,1] ke saath, A[1,2] ko B[1,2] ke saath pair karo.',
        'Step 3 (Seedha Add Karo): Har pair ko add karke same size ka naya result matrix C bana lo.',
      ],
    },
    hints: {
      english: [
        'Hint 1: First verify both matrices have identical rows × columns.',
        'Hint 2: Do not mix positions—Row 1 Col 2 of A only adds with Row 1 Col 2 of B.',
      ],
      hinglish: [
        'Hint 1: Pehle check karo ki dono matrices ka order (rows × cols) same hai ya nahi.',
        'Hint 2: Position mat badlo—A ka Row 1 Col 2 sirf B ke Row 1 Col 2 se judega.',
      ],
    },
  },
  subtract: {
    title: 'Matrix Subtraction (A − B)',
    formula: 'C[i, j] = A[i, j] − B[i, j]',
    formulaExplain: {
      english: 'Subtract each entry in B from the matching entry in A. Order matters: A − B is not the same as B − A!',
      hinglish: 'A ke har number mein se B ka same position wala number minus karo. Order zaroori hai: A − B aur B − A barabar nahi hote!',
    },
    realLife: {
      english: 'Suppose Matrix A shows warehouse stock in the morning and Matrix B shows items shipped during the day. A − B gives the exact remaining stock!',
      hinglish: 'Maan lo Matrix A mein subah ka stock hai aur Matrix B mein din bhar bikne wale items. A − B karne par aapko har item ka bacha hua stock mil jata hai!',
    },
    whySteps: {
      english: [
        'Step 1 (Check Size): Confirm A and B have identical dimensions.',
        'Step 2 (Watch Negative Signs): Remember that subtracting a negative number means adding (e.g., 5 − (−2) = 5 + 2 = 7).',
        'Step 3 (Subtract Position by Position): Always do First Matrix (A) minus Second Matrix (B).',
      ],
      hinglish: [
        'Step 1 (Size Check Karo): Dono matrices ka size same hona chahiye.',
        'Step 2 (Minus Sign Ka Dhyan Rakho): Agar B mein negative number hai toh minus-minus plus ho jata hai (jaise 5 − (−2) = 7).',
        'Step 3 (A mein se B Ghatao): Hamesha A[i,j] − B[i,j] karo, ulta B − A mat kar dena.',
      ],
    },
    hints: {
      english: [
        'Hint 1: Keep the same matrix dimensions in your answer.',
        'Hint 2: Double-check any negative entry in B: minus a negative turns into plus!',
      ],
      hinglish: [
        'Hint 1: Answer matrix ka size bhi A aur B jaisa hi hoga.',
        'Hint 2: Agar B ka koi number negative hai toh sign flip hokar add ho jayega.',
      ],
    },
  },
  multiply: {
    title: 'Matrix Multiplication (A × B)',
    formula: 'C[i, j] = Rowᵢ(A) · Colⱼ(B) = Σ A[i, k] × B[k, j]',
    formulaExplain: {
      english: 'Slide across Row i of A and down Column j of B, multiply matching pairs, and add those products together.',
      hinglish: 'A ki Row i par left-to-right chalo aur B ke Column j par top-to-bottom chalo, pairs ko multiply karo aur sabko add kar do.',
    },
    realLife: {
      english: 'If Matrix A lists how many hours two teams work per task, and Matrix B lists the hourly pay rates for each task, A × B automatically calculates every team’s total cost!',
      hinglish: 'Agar Matrix A mein products ki quantity hai aur Matrix B mein unke prices hain, toh A × B seedha har order ka total bill nikaal deta hai!',
    },
    whySteps: {
      english: [
        'Step 1 (Inner Dimension Rule): Columns of A MUST equal Rows of B. Output size is (Rows of A) × (Cols of B).',
        'Step 2 (Row × Column Dot Product): Multiply each element of Row i in A with the corresponding element of Col j in B.',
        'Step 3 (Sum the Products): Add all those multiplied terms to get one single cell C[i, j].',
      ],
      hinglish: [
        'Step 1 (Inner Size Rule): A ke columns aur B ki rows barabar honi chahiye. Result ka size (A ki rows) × (B ke cols) hota hai.',
        'Step 2 (Row × Column Multiply): A ki Row i ke numbers ko B ke Col j ke numbers se ek-ek karke multiply karo.',
        'Step 3 (Sabko Jodo): Multiply kiye hue sabhi numbers ko add karke C[i,j] mein likho.',
      ],
    },
    hints: {
      english: [
        'Hint 1: Never multiply cell-by-cell directly! Always use Row of A × Column of B.',
        'Hint 2: Check your answer size first: (rA × cA) · (rB × cB) gives (rA × cB).',
      ],
      hinglish: [
        'Hint 1: Kabhi seedha A[i,j] × B[i,j] mat karo! Hamesha Row(A) · Col(B) dot product lagao.',
        'Hint 2: Pehle answer ka size confirm karo: A ki rows aur B ke columns.',
      ],
    },
  },
  transpose: {
    title: 'Matrix Transpose (Aᵀ)',
    formula: '(Aᵀ)[j, i] = A[i, j]',
    formulaExplain: {
      english: 'Flip the matrix over its main diagonal: Row 1 becomes Column 1, Row 2 becomes Column 2.',
      hinglish: 'Matrix ko diagonal ke across palat do: Row 1 ban jayegi Column 1, aur Row 2 ban jayegi Column 2.',
    },
    realLife: {
      english: 'Suppose a spreadsheet has Students as rows and Subjects as columns, and you want Subjects as rows and Students as columns—transposing flips the table cleanly without losing any data!',
      hinglish: 'Socho ek Excel sheet mein Students rows mein hain aur Subjects columns mein. Agar aapko Subjects ko rows mein laana ho toh bas Transpose kar do!',
    },
    whySteps: {
      english: [
        'Step 1 (Flip Dimensions): An m × n matrix becomes n × m.',
        'Step 2 (Read Each Row, Write as a Column): Take Row 1 of A and write it vertically as Column 1 of Aᵀ.',
        'Step 3 (Diagonal Stays Fixed): Elements on the main diagonal (where row = col) stay in the exact same position.',
      ],
      hinglish: [
        'Step 1 (Size Palto): Agar A ka size m × n hai, toh Aᵀ ka size n × m ho jayega.',
        'Step 2 (Row Ko Column Banao): A ki har horizontal row ko uthakar Aᵀ mein vertical column ki tarah likh do.',
        'Step 3 (Diagonal Same Rahega): Main diagonal wale numbers (1,1), (2,2) apni jagah par hi rehte hain.',
      ],
    },
    hints: {
      english: [
        'Hint 1: If A has 3 rows and 2 columns, Aᵀ must have 2 rows and 3 columns.',
        'Hint 2: Cell at row 1, column 2 in A moves to row 2, column 1 in Aᵀ.',
      ],
      hinglish: [
        'Hint 1: Agar A 3×2 hai toh Aᵀ pakka 2×3 hoga.',
        'Hint 2: A ka (1,2) element Aᵀ mein (2,1) par chala jata hai.',
      ],
    },
  },
  'linear-solver': {
    title: 'Linear Equation Solver (Ax = b)',
    formula: '[ A | b ]  →  [ I | x ]  (via row operations)',
    formulaExplain: {
      english: 'We pack the numbers from the equations into an Augmented Matrix [A | b] and use row operations to isolate each variable one by one.',
      hinglish: 'Equations ke numbers ko ek Augmented Matrix [A | b] mein rakhte hain aur row operations se ek-ek karke x, y, z ki value nikalte hain.',
    },
    realLife: {
      english: 'If 2 coffees + 1 muffin cost $7 and 1 coffee + 1 muffin cost $5, solving this 2×2 linear system tells you the exact price of coffee ($2) and muffin ($3)!',
      hinglish: 'Agar 2 samosa + 1 chai = ₹50 aur 1 samosa + 1 chai = ₹30 hai, toh linear equations solve karke dono ki exact price turant mil jati hai!',
    },
    whySteps: {
      english: [
        'Step 1 (Build [A | b]): Put variable coefficients on the left and right-hand side constants on the right.',
        'Step 2 (Create Zeros Below/Above Pivots): Subtract multiples of pivot rows so each row eliminates one variable.',
        'Step 3 (Read the Outcome): If every variable gets a pivot → 1 unique solution. If a variable has no pivot → infinite solutions. If a row says 0 = non-zero → no solution!',
      ],
      hinglish: [
        'Step 1 ([A | b] Banao): Left mein coefficients aur right mein constants likho.',
        'Step 2 (Zeros Banao): Row operations (R₂ ← R₂ − k·R₁) se ek-ek variable ko eliminate karo.',
        'Step 3 (Result Check Karo): Har variable ka pivot mila toh Unique solution; free variable bacha toh Infinite; agar 0 = non-zero aaya toh No Solution!',
      ],
    },
    hints: {
      english: [
        'Hint 1: Always keep the "=" column (b) updated whenever you modify a row!',
        'Hint 2: Plug your final values back into the first equation to verify LHS = RHS.',
      ],
      hinglish: [
        'Hint 1: Jab bhi kisi row par operation lagao, right side wale constant b ko bhi zaroor update karo!',
        'Hint 2: Final answer ko pehli equation mein rakhkar check karo ki dono side equal aa rahi hain ya nahi.',
      ],
    },
  },
  inverse: {
    title: 'Inverse of a Matrix (A⁻¹)',
    formula: 'A⁻¹ = (1 / det(A)) · adj(A)   |   For 2×2: (1 / (ad − bc)) · [[d, −b], [−c, a]]',
    formulaExplain: {
      english: 'First compute det(A). If det(A) ≠ 0, swap the main diagonal, negate the other two entries (for 2×2), and divide by det(A).',
      hinglish: 'Pehle det(A) nikalo. Agar det(A) ≠ 0 ho, toh 2×2 mein main diagonal swap karo, baaki dono ka sign badlo, aur det(A) se divide kar do.',
    },
    realLife: {
      english: 'If a secret message was scrambled by multiplying with an encoding matrix A, multiplying by A⁻¹ unscrambles it back to the exact original message!',
      hinglish: 'Agar kisi secret message ko matrix A se encode kiya gaya hai, toh A⁻¹ se multiply karke usse bilkul wapas original message mein decode kar sakte hain!',
    },
    whySteps: {
      english: [
        'Step 1 (Check Determinant): Compute det(A). If det(A) = 0, STOP—no inverse exists because you cannot divide by zero.',
        'Step 2 (Find Adjugate / Reduce [A | I]): For 2×2 use [[d, −b], [−c, a]]; for 3×3+ reduce [A | I] to [I | A⁻¹] via Gauss-Jordan.',
        'Step 3 (Verify A · A⁻¹ = I): Multiplying A by A⁻¹ must produce the Identity matrix.',
      ],
      hinglish: [
        'Step 1 (Determinant Check Karo): Pehle det(A) nikalo. Agar det(A) = 0 aaye toh inverse exist nahi karta kyunki 0 se divide nahi kar sakte.',
        'Step 2 (Adjugate ya [A | I] Reduce Karo): 2×2 ke liye [[d, −b], [−c, a]] use karo, ya Gauss-Jordan se [A | I] ko [I | A⁻¹] banao.',
        'Step 3 (Verify Karo): A aur A⁻¹ ko multiply karne par hamesha Identity matrix I aana chahiye.',
      ],
    },
    hints: {
      english: [
        'Hint 1: Calculate det(A) = (a × d) − (b × c) first.',
        'Hint 2: Swap a and d, change signs of b and c, then divide every entry by det(A).',
      ],
      hinglish: [
        'Hint 1: Pehle det(A) = (a × d) − (b × c) nikalo.',
        'Hint 2: a aur d ki jagah badlo, b aur c ka sign ulta karo, phir sabko det(A) se divide karo.',
      ],
    },
  },
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Dynamically generate a real mathematical practice question for Try Yourself mode
 */
export function generatePracticeProblem(operation, level = 'beginner') {
  const range = level === 'beginner' ? [1, 5] : level === 'intermediate' ? [-5, 7] : [-8, 9];
  const makeMat = (r, c) =>
    Array.from({ length: r }, () => Array.from({ length: c }, () => randInt(range[0], range[1])));

  if (operation === 'add' || operation === 'subtract') {
    const rows = level === 'beginner' ? 2 : level === 'intermediate' ? 2 : 3;
    const cols = level === 'beginner' ? 2 : 3;
    const A = makeMat(rows, cols);
    const B = makeMat(rows, cols);
    const res = addOrSubtractMatrices(A, B, operation);
    return {
      operation,
      level,
      A,
      B,
      expectedGrid: res.result.map((r) => r.map((v) => String(cleanZero(v)))),
      prompt:
        operation === 'add'
          ? `Compute A + B (${rows}×${cols})`
          : `Compute A − B (${rows}×${cols})`,
    };
  }

  if (operation === 'multiply') {
    const rA = 2;
    const cA = level === 'beginner' ? 2 : 3;
    const cB = level === 'advanced' ? 3 : 2;
    const A = makeMat(rA, cA);
    const B = makeMat(cA, cB);
    const res = multiplyMatrices(A, B);
    return {
      operation,
      level,
      A,
      B,
      expectedGrid: res.result.map((r) => r.map((v) => String(cleanZero(v)))),
      prompt: `Multiply A (${rA}×${cA}) × B (${cA}×${cB})`,
    };
  }

  if (operation === 'transpose') {
    const rows = level === 'beginner' ? 2 : 3;
    const cols = level === 'beginner' ? 3 : level === 'intermediate' ? 2 : 3;
    const A = makeMat(rows, cols);
    const res = transposeMatrix(A);
    return {
      operation,
      level,
      A,
      B: null,
      expectedGrid: res.result.map((r) => r.map((v) => String(cleanZero(v)))),
      prompt: `Find the transpose Aᵀ of this ${rows}×${cols} matrix`,
    };
  }

  if (operation === 'inverse') {
    const targetDet = level === 'beginner' ? 1 : level === 'intermediate' ? 2 : 4;
    let A = null;
    for (let attempt = 0; attempt < 40; attempt++) {
      const a = randInt(1, 5);
      const b = randInt(-3, 4);
      const c = randInt(-3, 4);
      const d = randInt(1, 5);
      const det = a * d - b * c;
      if (Math.abs(det) === targetDet) {
        A = [[a, b], [c, d]];
        break;
      }
    }
    if (!A) {
      A = level === 'beginner' ? [[2, 1], [1, 1]] : level === 'intermediate' ? [[4, 2], [1, 1]] : [[4, 2], [2, 2]];
    }
    const invRes = calculateInverse(A);
    return {
      operation: 'inverse',
      level,
      A,
      B: null,
      expectedGrid: invRes.result.map((r) => r.map((v) => formatNumber(v, 4))),
      prompt: `Find the inverse A⁻¹ of this 2×2 matrix (det = ${formatNumber(invRes.determinant)})`,
    };
  }

  // linear-solver: construct guaranteed clean integer solution x, then compute b = A * x!
  const n = level === 'advanced' ? 3 : 2;
  let A;
  let detCheck = 0;
  for (let attempt = 0; attempt < 15; attempt++) {
    A = makeMat(n, n);
    if (n === 2) {
      detCheck = A[0][0] * A[1][1] - A[0][1] * A[1][0];
    } else {
      detCheck =
        A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) -
        A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) +
        A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
    }
    if (Math.abs(detCheck) >= 1) break;
  }
  if (Math.abs(detCheck) < 1) {
    A = n === 2 ? [[2, 1], [1, -1]] : [[1, 1, 0], [0, 1, 1], [1, 0, 2]];
  }
  const trueX = Array.from({ length: n }, () => randInt(-3, 4));
  const b = A.map((row) => row.reduce((acc, v, j) => acc + v * trueX[j], 0));
  const solved = solveLinearSystem(A, b, 'gauss-jordan');
  return {
    operation: 'linear-solver',
    level,
    A,
    b,
    varNames: solved.varNames,
    expectedVector: trueX.map((v) => String(v)),
    prompt: `Solve for (${solved.varNames.join(', ')})`,
  };
}

export function formatMatrixMini(M) {
  return M.map((r) => `[ ${r.map((v) => formatNumber(v, 2)).join('  ')} ]`).join('\n');
}
