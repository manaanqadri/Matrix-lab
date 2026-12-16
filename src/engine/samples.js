export const MODULE_DEFS = [
  {
    id: 'dashboard',
    shortLabel: 'Home',
    label: 'Dashboard Overview',
    category: 'Workspace',
    badge: 'Home',
    description: 'Simple starting guide, matrix operations, inverse calculator, solver, and learning tools.',
  },
  {
    id: 'creator',
    shortLabel: 'Creator',
    label: 'Matrix Creator',
    category: 'Workspace',
    badge: 'Build',
    description: 'Create custom matrices up to 8×8, apply presets, save them, and send them to any operation.',
  },
  {
    id: 'add',
    shortLabel: 'Addition',
    label: 'Matrix Addition',
    category: 'Operations',
    badge: 'A + B',
    description: 'Add two matrices of the exact same size by adding matching numbers in each position.',
    instructions: [
      'Make sure Matrix A and Matrix B have the same rows and columns.',
      'Type numbers into both grids (or pick a sample matrix).',
      'Click any result cell to see how A[i,j] + B[i,j] was calculated.',
    ],
  },
  {
    id: 'subtract',
    shortLabel: 'Subtraction',
    label: 'Matrix Subtraction',
    category: 'Operations',
    badge: 'A − B',
    description: 'Subtract Matrix B from Matrix A entry by entry when both matrices share the same size.',
    instructions: [
      'Set Matrix A and Matrix B to identical dimensions (e.g. 2×2 or 3×3).',
      'Enter values in both matrices or use "Match B" to sync sizes.',
      'Click any result cell to inspect A[i,j] − B[i,j] step by step.',
    ],
  },
  {
    id: 'multiply',
    shortLabel: 'Multiply',
    label: 'Matrix Multiplication',
    category: 'Operations',
    badge: 'A × B',
    description: 'Multiply Matrix A by Matrix B using row-by-column dot products.',
    instructions: [
      'Ensure columns of Matrix A equal rows of Matrix B.',
      'Fill in both matrices or load a preset example.',
      'Click any cell in A × B to highlight the matching row of A and column of B.',
    ],
  },
  {
    id: 'transpose',
    shortLabel: 'Transpose',
    label: 'Matrix Transpose',
    category: 'Operations',
    badge: 'Aᵀ',
    description: 'Flip a matrix across its diagonal so every row becomes a column and vice versa.',
    instructions: [
      'Choose any dimensions (square or rectangular) for Matrix A.',
      'Enter your numbers—the transposed matrix Aᵀ updates instantly.',
      'Click any cell in Aᵀ to highlight its original spot in Matrix A.',
    ],
  },
  {
    id: 'inverse',
    shortLabel: 'Inverse',
    label: 'Inverse Matrix Calculator',
    category: 'Operations',
    badge: 'A⁻¹',
    description: 'Compute A⁻¹, check det(A) for invertibility, view original vs. inverse side by side, and inspect step-by-step calculations.',
    instructions: [
      'Select any square matrix size (1×1 up to 8×8) and enter values.',
      'Check det(A): if det(A) = 0, the inverse does not exist.',
      'Explore English/Hinglish steps and practice in Try Yourself mode.',
    ],
  },
  {
    id: 'linear-solver',
    shortLabel: 'Solver',
    label: 'Linear Equation Solver',
    category: 'Solvers & Labs',
    badge: 'Ax = b',
    description: 'Solve 2-variable, 3-variable, and larger linear systems step by step using Gaussian and Gauss-Jordan elimination.',
    instructions: [
      'Choose system size (2, 3, 4+ variables) or type equations directly.',
      'Pick Gauss-Jordan (RREF) or Gaussian (REF) elimination.',
      'Click Calculate to view augmented matrices, row steps, and solution type.',
    ],
  },
  {
    id: 'mistake-detector',
    shortLabel: 'Mistakes',
    label: 'Smart Mistake Detector',
    category: 'Solvers & Labs',
    badge: 'Check',
    description: 'Check submitted answers across all 6 topics, pinpoint mistakes in English & Hinglish, get hints, and view Your Mistake Report.',
  },
  {
    id: 'live-visualizer',
    shortLabel: 'Visualizer',
    label: 'Live Matrix Visualizer',
    category: 'Solvers & Labs',
    badge: 'Animate',
    description: 'Watch rows and columns animate step by step with Play, Pause, and speed controls.',
  },
  {
    id: 'time-machine',
    shortLabel: 'History',
    label: 'Calculation Time Machine',
    category: 'Solvers & Labs',
    badge: 'Replay',
    description: 'Undo, redo, replay step-by-step calculations, and edit previous matrix snapshots.',
  },
  {
    id: 'data-converter',
    shortLabel: 'CSV Data',
    label: 'Data to Matrix Converter',
    category: 'Solvers & Labs',
    badge: 'CSV',
    description: 'Upload CSV datasets, validate numeric columns, view heatmaps, and send to matrix operations.',
  },
  {
    id: 'simulator',
    shortLabel: 'Simulator',
    label: 'Real-World Simulator',
    category: 'Solvers & Labs',
    badge: 'Models',
    description: 'Simulate traffic networks, social graphs, population Markov shifts, and resource costs.',
  },
  {
    id: 'ocr-matrix',
    shortLabel: 'OCR',
    label: 'Handwriting to Matrix',
    category: 'Solvers & Labs',
    badge: 'Tesseract',
    description: 'Upload a matrix photo, extract numbers with Tesseract.js OCR, edit mistakes, and solve.',
  },
  {
    id: 'beginners-explorer',
    shortLabel: 'Explorer',
    label: 'Beginners Explorer',
    category: 'Learn & Intelligence',
    badge: 'Start Zero',
    description: 'Zero-prior-knowledge interactive journey with live matrix diagrams, hints, practice quizzes, and unlockable levels.',
  },
  {
    id: 'learning',
    shortLabel: 'Learn',
    label: 'Learning Mode',
    category: 'Learn & Intelligence',
    badge: '12 Lessons',
    description: 'Beginner-friendly lessons covering matrix basics, operations, determinants, inverses, eigenvalues, and linear systems.',
    instructions: [
      'Start at Lesson 1 or pick any of the 12 topics from the curriculum list.',
      'Read the definition, formula, solved example, and simple explanation.',
      'Use Previous Lesson and Next Lesson to study at your own pace.',
    ],
  },
  {
    id: 'mission-mode',
    shortLabel: 'Missions',
    label: 'Matrix Mission Mode',
    category: 'Learn & Intelligence',
    badge: 'Quests',
    description: 'Unlockable beginner-to-advanced real-world missions with hints, rewards, and XP.',
  },
  {
    id: 'math-intelligence',
    shortLabel: 'Progress',
    label: 'Personal Math Intelligence',
    category: 'Learn & Intelligence',
    badge: 'Analytics',
    description: 'Track completed exercises, topic accuracy charts, weak topics, and recommendations.',
  },
  {
    id: 'ai-tutor',
    shortLabel: 'AI Tutor',
    label: 'Matrix AI Tutor',
    category: 'Learn & Intelligence',
    badge: 'Tutor',
    description: 'Interactive English & Hinglish tutoring with Rule-Based Mode and optional external API.',
  },
];

export const INITIAL_SAVED_MATRICES = [
  {
    id: 'saved-rot',
    name: 'Symmetric 2×2',
    grid: [
      ['2', '1'],
      ['1', '2'],
    ],
  },
  {
    id: 'saved-3x3',
    name: 'Grid 3×3',
    grid: [
      ['2', '-1', '0'],
      ['-1', '2', '-1'],
      ['0', '-1', '2'],
    ],
  },
  {
    id: 'saved-rot90',
    name: '90° Rotation',
    grid: [
      ['0', '-1'],
      ['1', '0'],
    ],
  },
];

export const CREATOR_PRESETS = [
  {
    id: 'identity',
    label: 'Identity (I)',
    build: (r, c) =>
      Array.from({ length: r }, (_, i) => Array.from({ length: c }, (_, j) => (i === j ? '1' : '0'))),
  },
  {
    id: 'zero',
    label: 'Zero Matrix',
    build: (r, c) => Array.from({ length: r }, () => Array.from({ length: c }, () => '0')),
  },
  {
    id: 'symmetric',
    label: 'Symmetric Grid',
    build: (r, c) => {
      const n = Math.min(r, c);
      return Array.from({ length: r }, (_, i) =>
        Array.from({ length: c }, (_, j) => {
          if (i === j) return String(n + 1);
          if (Math.abs(i - j) === 1) return '-1';
          return '0';
        })
      );
    },
  },
  {
    id: 'upper',
    label: 'Upper Triangular',
    build: (r, c) =>
      Array.from({ length: r }, (_, i) =>
        Array.from({ length: c }, (_, j) => (j >= i ? String(((i + j) % 4) + 1) : '0'))
      ),
  },
  {
    id: 'random',
    label: 'Random Integers',
    build: (r, c) =>
      Array.from({ length: r }, () =>
        Array.from({ length: c }, () => String(Math.floor(Math.random() * 13) - 6))
      ),
  },
];

export const BINARY_SAMPLES = {
  addSub: [
    {
      label: '2×2 Classic',
      A: [
        ['4', '-2'],
        ['1', '7'],
      ],
      B: [
        ['2', '5'],
        ['-3', '1'],
      ],
    },
    {
      label: '3×3 Symmetric',
      A: [
        ['3', '1', '-2'],
        ['1', '4', '0'],
        ['-2', '0', '5'],
      ],
      B: [
        ['1', '-1', '2'],
        ['-1', '2', '3'],
        ['2', '3', '-1'],
      ],
    },
    {
      label: '2×3 Rectangular',
      A: [
        ['5', '0', '-3'],
        ['2', '8', '1'],
      ],
      B: [
        ['-1', '4', '3'],
        ['6', '-2', '9'],
      ],
    },
  ],
  multiply: [
    {
      label: '2×3 · 3×2',
      A: [
        ['1', '2', '-1'],
        ['3', '0', '4'],
      ],
      B: [
        ['2', '1'],
        ['-1', '3'],
        ['4', '0'],
      ],
    },
    {
      label: '2×2 Rotation × Shear',
      A: [
        ['0', '-1'],
        ['1', '0'],
      ],
      B: [
        ['1', '1.5'],
        ['0', '1'],
      ],
    },
    {
      label: '3×3 Identity Check',
      A: [
        ['1', '2', '3'],
        ['0', '1', '4'],
        ['5', '6', '0'],
      ],
      B: [
        ['-24', '18', '5'],
        ['20', '-15', '-4'],
        ['-5', '4', '1'],
      ],
    },
  ],
};

export const SINGLE_MATRIX_SAMPLES = {
  transpose: [
    {
      label: '3×2 Rectangular',
      grid: [
        ['1', '4'],
        ['2', '5'],
        ['3', '6'],
      ],
    },
    {
      label: '3×3 Symmetric',
      grid: [
        ['2', '3', '-1'],
        ['3', '5', '4'],
        ['-1', '4', '7'],
      ],
    },
    {
      label: '3×3 Skew-Symmetric',
      grid: [
        ['0', '2', '-3'],
        ['-2', '0', '5'],
        ['3', '-5', '0'],
      ],
    },
  ],
  inverse: [
    {
      label: '2×2 Clean Inverse',
      grid: [
        ['4', '7'],
        ['2', '6'],
      ],
    },
    {
      label: '3×3 Invertible',
      grid: [
        ['2', '-1', '0'],
        ['-1', '2', '-1'],
        ['0', '-1', '2'],
      ],
    },
    {
      label: '3×3 Singular (No Inv)',
      grid: [
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
      ],
    },
  ],
};

export const LINEAR_SOLVER_SAMPLES = [
  {
    label: '2×2 Unique',
    A: [
      ['2', '1'],
      ['1', '-1'],
    ],
    b: ['5', '1'],
  },
  {
    label: '3×3 Unique',
    A: [
      ['2', '1', '-1'],
      ['-3', '-1', '2'],
      ['-2', '1', '2'],
    ],
    b: ['8', '-11', '-3'],
  },
  {
    label: '3×3 Infinite',
    A: [
      ['1', '2', '-1'],
      ['2', '4', '-2'],
      ['1', '1', '0'],
    ],
    b: ['3', '6', '2'],
  },
  {
    label: '3×3 No Solution',
    A: [
      ['1', '1', '1'],
      ['2', '2', '2'],
      ['1', '-1', '2'],
    ],
    b: ['4', '10', '3'],
  },
  {
    label: '4×4 System',
    A: [
      ['2', '1', '-1', '1'],
      ['1', '3', '2', '-1'],
      ['0', '1', '3', '2'],
      ['1', '-1', '1', '4'],
    ],
    b: ['5', '7', '9', '8'],
  },
];
