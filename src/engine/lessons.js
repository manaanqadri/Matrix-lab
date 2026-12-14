export const MATRIX_LESSONS = [
  {
    id: 'intro-matrices',
    number: 1,
    title: 'Introduction to Matrices',
    subtitle: 'What a matrix is and why we organize numbers into grids',
    definition:
      'A matrix is a rectangular grid of numbers, symbols, or expressions arranged in horizontal rows and vertical columns, enclosed in square brackets.',
    formula: 'A = [ aᵢⱼ ]   where i = row number, j = column number',
    example: {
      problem: 'Identify the entry a₂₃ in the matrix A = [[4, -1, 7], [2, 5, 9]].',
      steps: [
        'Row 1 is [4, -1, 7] and Row 2 is [2, 5, 9].',
        'Go to Row 2 (i = 2) and Column 3 (j = 3).',
        'The number at Row 2, Column 3 is 9.',
      ],
      answer: 'a₂₃ = 9',
    },
    explanation:
      'Think of a matrix like a spreadsheet table. Every cell has a two-number address: the row comes first and the column comes second. In engineering, computer graphics, data science, and physics, matrices let us store and transform thousands of numbers in one compact object.',
  },
  {
    id: 'types-of-matrices',
    number: 2,
    title: 'Types of Matrices',
    subtitle: 'Common special matrix shapes and patterns you will meet',
    definition:
      'Matrices are grouped by their dimensions and number patterns—such as Row, Column, Square, Rectangular, Zero (Null), Diagonal, Identity, and Symmetric matrices.',
    formula: 'Identity: I₂ = [[1, 0], [0, 1]]   |   Zero: 0 = [[0, 0], [0, 0]]',
    example: {
      problem: 'Classify M = [[5, 0], [0, 5]] and N = [[1, 0, 0], [0, 1, 0], [0, 0, 1]].',
      steps: [
        'Both M and N have the same number of rows and columns, so both are Square matrices.',
        'In M, every off-diagonal number is 0, making M a Diagonal matrix.',
        'In N, the main diagonal has only 1s and all other entries are 0, so N is the 3×3 Identity matrix (I₃).',
      ],
      answer: 'M is a 2×2 Diagonal Matrix; N is the 3×3 Identity Matrix (I₃).',
    },
    explanation:
      'Recognizing matrix types saves calculation time. For example, multiplying any matrix by the Identity matrix I leaves it unchanged—just like multiplying a regular number by 1! Similarly, adding the Zero matrix leaves a matrix unchanged—just like adding 0.',
  },
  {
    id: 'matrix-order',
    number: 3,
    title: 'Matrix Order (Rows and Columns)',
    subtitle: 'How to read and write matrix dimensions correctly',
    definition:
      'The order (or dimension) of a matrix describes its size as m × n, where m is the number of horizontal rows and n is the number of vertical columns.',
    formula: 'Order = (Number of Rows) × (Number of Columns) = m × n',
    example: {
      problem: 'Find the order and total number of elements of B = [[1, 4, -2], [0, 3, 8]].',
      steps: [
        'Count the horizontal rows: there are 2 rows.',
        'Count the vertical columns: there are 3 columns.',
        'Multiply rows by columns for total elements: 2 × 3 = 6 elements.',
      ],
      answer: 'Order is 2 × 3, containing 6 elements.',
    },
    explanation:
      'Always remember "Rows before Columns" (a helpful memory trick is RC—like Remote Control). A 2 × 3 matrix and a 3 × 2 matrix both hold 6 numbers, but they have completely different shapes and cannot be added together.',
  },
  {
    id: 'matrix-addition',
    number: 4,
    title: 'Matrix Addition',
    subtitle: 'Combining two same-sized matrices entry by entry',
    definition:
      'Matrix addition adds two matrices of the exact same order (m × n) by adding the numbers that sit in matching row and column positions.',
    formula: 'C = A + B   where   C[i, j] = A[i, j] + B[i, j]',
    example: {
      problem: 'Compute A + B for A = [[2, -1], [4, 3]] and B = [[5, 6], [-2, 1]].',
      steps: [
        'Check orders: A is 2×2 and B is 2×2, so addition is valid.',
        'Top row: [2 + 5, -1 + 6] = [7, 5].',
        'Bottom row: [4 + (-2), 3 + 1] = [2, 4].',
      ],
      answer: 'A + B = [[7, 5], [2, 4]]',
    },
    explanation:
      'Matrix addition works just like adding two tables of grades or sales figures: you add top-left to top-left, top-right to top-right, and so on. Because addition of regular numbers is commutative, A + B is always equal to B + A. If the matrices have different sizes, addition is undefined.',
    practiceModule: 'add',
    practiceLabel: 'Try Matrix Addition',
  },
  {
    id: 'matrix-subtraction',
    number: 5,
    title: 'Matrix Subtraction',
    subtitle: 'Finding the element-wise difference between two matrices',
    definition:
      'Matrix subtraction subtracts each entry of Matrix B from the matching entry of Matrix A. Both matrices must have identical dimensions.',
    formula: 'C = A − B   where   C[i, j] = A[i, j] − B[i, j]',
    example: {
      problem: 'Compute A − B for A = [[6, 2], [1, 5]] and B = [[4, -3], [1, 2]].',
      steps: [
        'Check orders: both A and B are 2×2.',
        'Top row: [6 − 4, 2 − (−3)] = [2, 5].',
        'Bottom row: [1 − 1, 5 − 2] = [0, 3].',
      ],
      answer: 'A − B = [[2, 5], [0, 3]]',
    },
    explanation:
      'Watch negative signs carefully when subtracting—subtracting a negative number is the same as adding! Unlike addition, order matters in subtraction: A − B is generally NOT equal to B − A (in fact, B − A = −(A − B)).',
    practiceModule: 'subtract',
    practiceLabel: 'Try Matrix Subtraction',
  },
  {
    id: 'matrix-multiplication',
    number: 6,
    title: 'Matrix Multiplication',
    subtitle: 'Multiplying rows of the first matrix by columns of the second',
    definition:
      'Matrix multiplication produces a new matrix C = A × B when the number of columns in A equals the number of rows in B. Each entry C[i, j] is the dot product of Row i of A and Column j of B.',
    formula: '(m × k) · (k × n) = (m × n)   |   C[i, j] = Σ A[i, p] · B[p, j]',
    example: {
      problem: 'Multiply A = [[1, 2], [3, 4]] by B = [[2, 0], [1, 5]].',
      steps: [
        'Inner dimensions match (2 = 2), so the result will be 2×2.',
        'C[1,1] = (1×2) + (2×1) = 4;   C[1,2] = (1×0) + (2×5) = 10.',
        'C[2,1] = (3×2) + (4×1) = 10;  C[2,2] = (3×0) + (4×5) = 20.',
      ],
      answer: 'A × B = [[4, 10], [10, 20]]',
    },
    explanation:
      'Do NOT multiply matching cells one-by-one! Instead, slide across a row of A while moving down a column of B, multiply pairs, and add them up. Also remember a key rule in linear algebra: A × B is usually NOT equal to B × A.',
    practiceModule: 'multiply',
    practiceLabel: 'Try Matrix Multiplication',
  },
  {
    id: 'matrix-transpose',
    number: 7,
    title: 'Matrix Transpose',
    subtitle: 'Swapping rows and columns across the main diagonal',
    definition:
      'The transpose of a matrix A, written Aᵀ, is formed by turning every row of A into a column (or equivalently, every column into a row).',
    formula: '(Aᵀ)[j, i] = A[i, j]   (an m × n matrix becomes n × m)',
    example: {
      problem: 'Find Aᵀ if A = [[1, 4], [2, 5], [3, 6]] (order 3 × 2).',
      steps: [
        'Column 1 of A is [1, 2, 3], which becomes Row 1 of Aᵀ.',
        'Column 2 of A is [4, 5, 6], which becomes Row 2 of Aᵀ.',
        'The order flips from 3 × 2 to 2 × 3.',
      ],
      answer: 'Aᵀ = [[1, 2, 3], [4, 5, 6]]',
    },
    explanation:
      'Imagine holding the top-left corner and flipping the grid diagonally. Two useful facts: taking the transpose twice brings you right back to the original matrix ((Aᵀ)ᵀ = A), and a square matrix is called Symmetric whenever Aᵀ = A.',
    practiceModule: 'transpose',
    practiceLabel: 'Try Matrix Transpose',
  },
  {
    id: 'determinants',
    number: 8,
    title: 'Determinants',
    subtitle: 'A single number measuring invertibility and area/volume scaling',
    definition:
      'The determinant, written det(A) or |A|, is a unique number computed from a square matrix that tells us whether the matrix is invertible and how much it scales areas or volumes.',
    formula: 'For 2×2 matrix [[a, b], [c, d]]:   det(A) = a·d − b·c',
    example: {
      problem: 'Find the determinant of A = [[4, 2], [1, 3]].',
      steps: [
        'Identify a = 4, b = 2, c = 1, d = 3.',
        'Multiply the main diagonal: a·d = 4 × 3 = 12.',
        'Subtract the other diagonal: b·c = 2 × 1 = 2, so 12 − 2 = 10.',
      ],
      answer: 'det(A) = 10',
    },
    explanation:
      'The most important rule to remember is det(A) = 0 vs. det(A) ≠ 0. If det(A) = 0, the matrix squashes space flat, its rows are redundant, and it has NO inverse. If det(A) ≠ 0, the matrix is invertible and preserves full dimension.',
  },
  {
    id: 'matrix-inverse',
    number: 9,
    title: 'Inverse of a Matrix',
    subtitle: 'Undoing a matrix transformation just like dividing numbers',
    definition:
      'The inverse of a square matrix A, written A⁻¹, is the unique matrix that produces the Identity matrix when multiplied by A. Only square matrices with det(A) ≠ 0 have an inverse.',
    formula: 'A · A⁻¹ = A⁻¹ · A = I   |   For 2×2: A⁻¹ = (1 / (ad − bc)) · [[d, −b], [−c, a]]',
    example: {
      problem: 'Find the inverse of A = [[4, 7], [2, 6]].',
      steps: [
        'Compute det(A) = (4×6) − (7×2) = 24 − 14 = 10 (non-zero, so A⁻¹ exists).',
        'Swap main diagonal (4 and 6) and negate off-diagonals (−7 and −2): [[6, -7], [-2, 4]].',
        'Divide every entry by det(A) = 10.',
      ],
      answer: 'A⁻¹ = [[0.6, -0.7], [-0.2, 0.4]]',
    },
    explanation:
      'We cannot divide matrices directly, so A⁻¹ plays the role of 1/A. For instance, if A·x = b and A is invertible, multiplying both sides on the left by A⁻¹ immediately gives the solution x = A⁻¹·b.',
  },
  {
    id: 'rank-and-trace',
    number: 10,
    title: 'Rank and Trace',
    subtitle: 'Measuring independent rows/columns and the diagonal sum',
    definition:
      'The rank of a matrix is the number of linearly independent rows (or columns)—seen as the number of non-zero rows in row-echelon form. The trace of a square matrix is the sum of its main diagonal entries.',
    formula: 'tr(A) = a₁₁ + a₂₂ + … + aₙₙ   |   0 ≤ rank(A) ≤ min(m, n)',
    example: {
      problem: 'Find the trace and rank of A = [[1, 2], [2, 4]].',
      steps: [
        'Trace: sum the main diagonal entries: 1 + 4 = 5.',
        'Notice Row 2 = 2 × Row 1. Reducing Row 2 via R₂ ← R₂ − 2R₁ gives [[1, 2], [0, 0]].',
        'Only 1 non-zero row remains in row-echelon form, so rank(A) = 1.',
      ],
      answer: 'tr(A) = 5 and rank(A) = 1',
    },
    explanation:
      'Rank tells you how much "non-redundant information" a matrix truly holds. In a system of equations, comparing rank(A) to rank([A | b]) immediately reveals whether there is a unique solution, infinitely many solutions, or no solution.',
  },
  {
    id: 'eigenvalues-eigenvectors',
    number: 11,
    title: 'Eigenvalues and Eigenvectors',
    subtitle: 'Special directions that only stretch or shrink when transformed',
    definition:
      'For a square matrix A, a non-zero vector v is an eigenvector if multiplying it by A only stretches or flips v without rotating it off its line. The stretch factor λ is its eigenvalue.',
    formula: 'A · v = λ · v   and   det(A − λI) = 0',
    example: {
      problem: 'Verify that v = [1, 1]ᵀ is an eigenvector of A = [[2, 1], [1, 2]] and find λ.',
      steps: [
        'Multiply A · v: Row 1 = 2(1) + 1(1) = 3; Row 2 = 1(1) + 2(1) = 3.',
        'Compare A · v = [3, 3]ᵀ with v = [1, 1]ᵀ: [3, 3]ᵀ = 3 · [1, 1]ᵀ.',
        'Since A · v = 3 · v, the vector stayed on the exact same direction!',
      ],
      answer: 'v = [1, 1]ᵀ is an eigenvector with eigenvalue λ = 3.',
    },
    explanation:
      'Most vectors change direction when multiplied by a matrix, but eigenvectors stay aligned along their original axis—only scaled by λ. Eigenvalues are essential in vibration analysis, Google PageRank, quantum mechanics, and Principal Component Analysis (PCA).',
  },
  {
    id: 'linear-equations',
    number: 12,
    title: 'Linear Equations',
    subtitle: 'Solving systems Ax = b with Gaussian and Gauss-Jordan elimination',
    definition:
      'A system of linear equations is a collection of equations involving the same variables. Writing it as an augmented matrix [A | b] lets us solve it systematically using elementary row operations.',
    formula: 'A · x = b   →   [ A | b ]  ~row ops~>  [ I | x ]',
    example: {
      problem: 'Solve the system:  x + y = 5  and  x − y = 1.',
      steps: [
        'Write the augmented matrix: [[1, 1 | 5], [1, -1 | 1]].',
        'Eliminate below pivot 1 using R₂ ← R₂ − R₁: [[1, 1 | 5], [0, -2 | -4]].',
        'Divide R₂ by −2 to get y = 2, then substitute into x + 2 = 5 to get x = 3.',
      ],
      answer: 'Unique solution: x = 3, y = 2',
    },
    explanation:
      'Row operations (swapping rows, multiplying a row by a non-zero number, or adding a multiple of one row to another) never change the solution! Every linear system has exactly one of three outcomes: 1 unique solution (lines/planes cross at a single point), infinitely many solutions (equations overlap), or no solution (parallel/contradicting equations).',
    practiceModule: 'linear-solver',
    practiceLabel: 'Open Linear Equation Solver',
  },
];
