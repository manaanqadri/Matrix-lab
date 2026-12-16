import { addOrSubtractMatrices, multiplyMatrices, transposeMatrix, formatNumber } from './matrixMath.js';
import { MATRIX_LESSONS } from './lessons.js';
import { generatePracticeProblem } from './beginnerGuides.js';

function tryParseInlineMatrixOp(query) {
  // Match expressions like: transpose [[1,2],[3,4]] or [[1,2],[3,4]] + [[5,6],[7,8]]
  const matMatches = query.match(/\[\s*\[[^\]]+\](?:\s*,\s*\[[^\]]+\])*\s*\]/g);
  if (!matMatches || matMatches.length === 0) return null;

  const parseMat = (str) => {
    try {
      const parsed = JSON.parse(str);
      if (
        Array.isArray(parsed) &&
        parsed.length > 0 &&
        parsed.every((r) => Array.isArray(r) && r.length === parsed[0].length && r.every((n) => typeof n === 'number'))
      ) {
        return parsed;
      }
    } catch {
      return null;
    }
    return null;
  };

  const A = parseMat(matMatches[0]);
  if (!A) return null;

  if (/transpose/i.test(query) || matMatches.length === 1) {
    const t = transposeMatrix(A);
    return {
      title: 'Computed Matrix Transpose (Aᵀ)',
      formula: '(Aᵀ)[j, i] = A[i, j]',
      explanation: `Transposed your ${t.inputDimensions} matrix to ${t.outputDimensions}.`,
      example: t.result.map((r) => `[ ${r.map((v) => formatNumber(v)).join('  ')} ]`).join('\n'),
    };
  }

  const B = parseMat(matMatches[1]);
  if (!B) return null;

  if (/subtract|-|minus/i.test(query)) {
    const res = addOrSubtractMatrices(A, B, 'subtract');
    if (!res.ok) return { title: 'Dimension Error', formula: 'A − B', explanation: res.error, example: '' };
    return {
      title: 'Computed Matrix Subtraction (A − B)',
      formula: 'C[i, j] = A[i, j] − B[i, j]',
      explanation: res.explanation,
      example: res.result.map((r) => `[ ${r.map((v) => formatNumber(v)).join('  ')} ]`).join('\n'),
    };
  }

  if (/multiply|\*|×|product/i.test(query)) {
    const res = multiplyMatrices(A, B);
    if (!res.ok) return { title: 'Dimension Error', formula: 'A × B', explanation: res.error, example: '' };
    return {
      title: 'Computed Matrix Multiplication (A × B)',
      formula: 'C[i, j] = Rowᵢ(A) · Colⱼ(B)',
      explanation: res.explanation,
      example: res.result.map((r) => `[ ${r.map((v) => formatNumber(v)).join('  ')} ]`).join('\n'),
    };
  }

  const res = addOrSubtractMatrices(A, B, 'add');
  if (!res.ok) return { title: 'Dimension Error', formula: 'A + B', explanation: res.error, example: '' };
  return {
    title: 'Computed Matrix Addition (A + B)',
    formula: 'C[i, j] = A[i, j] + B[i, j]',
    explanation: res.explanation,
    example: res.result.map((r) => `[ ${r.map((v) => formatNumber(v)).join('  ')} ]`).join('\n'),
  };
}

const HINGLISH_TOPIC_NOTES = {
  'matrix-addition':
    'Matrix Addition mein dono matrices ka size (rows × cols) bilkul same hona chahiye. Har position [i, j] ke numbers ko seedha add kar dete hain.',
  'matrix-subtraction':
    'Matrix Subtraction mein A ke har number mein se B ka same position wala number minus karte hain. Negative signs ka dhyan rakho: minus-minus plus ho jata hai!',
  'matrix-multiplication':
    'Matrix Multiplication mein A ke columns aur B ki rows equal honi chahiye. A ki Row ko B ke Column se multiply karke add karte hain (dot product).',
  'matrix-transpose':
    'Transpose karne par rows columns ban jati hain aur columns rows ban jate hain. Agar A 2×3 hai toh Aᵀ 3×2 hoga.',
  'linear-equations':
    'Linear equations ko [A | b] augmented matrix mein likhkar Gaussian ya Gauss-Jordan row operations se x, y, z ki values nikaalte hain.',
  determinants:
    'Determinant ek single number hota hai jo square matrix se milta hai. Agar det(A) = 0 ho toh matrix ka inverse nahi nikal sakta.',
  'matrix-inverse':
    'Matrix Inverse A⁻¹ wahi kaam karta hai jo numbers mein 1/A karta hai: A × A⁻¹ = Identity Matrix (I). Yeh sirf tab exist karta hai jab det(A) ≠ 0 ho.',
  'rank-and-trace':
    'Rank matlab kitni independent rows hain, aur Trace matlab main diagonal ke sabhi numbers ka sum!',
  'eigenvalues-eigenvectors':
    'Eigenvector woh special vector hai jo matrix se multiply hone ke baad apni direction nahi badalta—bas eigenvalue λ se stretch ya shrink hota hai.',
};

/**
 * Deterministic Rule-Based Matrix Tutor (No External AI API Required)
 */
export function answerRuleBasedTutor(question, lang = 'english') {
  const q = String(question || '').trim();
  if (!q) {
    return {
      title: 'Ask a Matrix Question',
      explanation:
        lang === 'hinglish'
          ? 'Koi bhi sawal poochho—jaise "matrix multiply kaise karte hain?" ya "transpose kya hota hai?".'
          : 'Ask any question about matrices, formulas, worked examples, or type inline matrices like [[1,2],[3,4]] + [[5,6],[7,8]].',
      formula: 'Try: "How does matrix multiplication work?"',
      example: '',
      practice: null,
      modeLabel: 'Rule-Based Tutor Mode (Local)',
    };
  }

  // 1. Check inline calculation request
  const inline = tryParseInlineMatrixOp(q);
  if (inline) {
    return {
      ...inline,
      practice: generatePracticeProblem('add', 'beginner'),
      modeLabel: 'Rule-Based Tutor + Math.js Engine',
    };
  }

  const lower = q.toLowerCase();
  let matchedLesson = MATRIX_LESSONS[0];
  let practiceOp = 'add';

  if (/subtract|minus|difference|ghata/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'matrix-subtraction');
    practiceOp = 'subtract';
  } else if (/add|sum|plus|jod/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'matrix-addition');
    practiceOp = 'add';
  } else if (/multipl|product|dot/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'matrix-multiplication');
    practiceOp = 'multiply';
  } else if (/transpose|flip|symmetr/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'matrix-transpose');
    practiceOp = 'transpose';
  } else if (/linear|equation|gauss|rref|system|solve/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'linear-equations');
    practiceOp = 'linear-solver';
  } else if (/det/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'determinants');
    practiceOp = 'multiply';
  } else if (/inverse|invert/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'matrix-inverse');
    practiceOp = 'linear-solver';
  } else if (/rank|trace/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'rank-and-trace');
    practiceOp = 'transpose';
  } else if (/eigen/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'eigenvalues-eigenvectors');
    practiceOp = 'multiply';
  } else if (/order|dimension|size|row|col/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'matrix-order');
    practiceOp = 'transpose';
  } else if (/type|identity|diagonal|zero/i.test(lower)) {
    matchedLesson = MATRIX_LESSONS.find((l) => l.id === 'types-of-matrices');
    practiceOp = 'add';
  }

  const hinglishExtra = HINGLISH_TOPIC_NOTES[matchedLesson.id];
  const explanation =
    lang === 'hinglish' && hinglishExtra
      ? `${hinglishExtra}\n\n(${matchedLesson.explanation})`
      : `${matchedLesson.definition}\n\n${matchedLesson.explanation}`;

  const exampleText = `${matchedLesson.example.problem}\n${matchedLesson.example.steps
    .map((s, i) => `${i + 1}. ${s}`)
    .join('\n')}\nAnswer: ${matchedLesson.example.answer}`;

  return {
    title: matchedLesson.title,
    formula: matchedLesson.formula,
    explanation,
    example: exampleText,
    practice: generatePracticeProblem(practiceOp, 'beginner'),
    modeLabel: 'Rule-Based Tutor Mode (Local)',
  };
}
