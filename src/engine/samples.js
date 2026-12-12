export const MODULE_DEFS = [
  {
    id: 'dashboard',
    shortLabel: 'Overview',
    label: 'Dashboard Overview',
    category: 'Workspace',
    badge: 'Home',
    description: 'Command center, saved matrices library, and quick module launch.',
  },
  {
    id: 'creator',
    shortLabel: 'Creator',
    label: 'Matrix Creator',
    category: 'Workspace',
    badge: 'Build',
    description: 'Build custom matrices, apply presets, save to workspace, and send to any solver.',
  },
  {
    id: 'add-sub',
    shortLabel: 'Add / Sub',
    label: 'Addition & Subtraction',
    category: 'Operations',
    badge: 'A ± B',
    description: 'Element-wise matrix addition and subtraction with cell-by-cell breakdown.',
  },
  {
    id: 'multiply',
    shortLabel: 'Multiply',
    label: 'Matrix Multiplication',
    category: 'Operations',
    badge: 'A × B',
    description: 'Interactive dot-product inspection and 2D transformation previews.',
  },
  {
    id: 'scalar',
    shortLabel: 'Scalar',
    label: 'Scalar Multiplication',
    category: 'Operations',
    badge: 'k · A',
    description: 'Scale any matrix by a real constant with determinant and trace scaling laws.',
  },
  {
    id: 'transpose',
    shortLabel: 'Transpose',
    label: 'Matrix Transpose',
    category: 'Transforms',
    badge: 'Aᵀ',
    description: 'Reflect across the main diagonal with symmetry and row-column mapping.',
  },
  {
    id: 'determinant',
    shortLabel: 'Det',
    label: 'Determinant Calculator',
    category: 'Analysis',
    badge: 'det(A)',
    description: 'Step-by-step cofactor expansion, elimination pivots, and area scaling.',
  },
  {
    id: 'inverse',
    shortLabel: 'Inverse',
    label: 'Matrix Inverse',
    category: 'Analysis',
    badge: 'A⁻¹',
    description: 'Gauss-Jordan inversion, singularity checks, and A·A⁻¹ = I verification.',
  },
  {
    id: 'detector',
    shortLabel: 'Detector',
    label: 'Matrix Type Detector',
    category: 'Analysis',
    badge: 'Class',
    description: 'Classify symmetry, orthogonality, definiteness, rank, dominance, and powers.',
  },
  {
    id: 'eigen',
    shortLabel: 'Eigen',
    label: 'Eigenvalues & Eigenvectors',
    category: 'Spectral',
    badge: 'λ, v',
    description: 'Spectral decomposition, complex plane plot, and invariant direction vectors.',
  },
];

export const INITIAL_SAVED_MATRICES = [
  {
    id: 'saved-rot',
    name: 'Shear & Scale 2×2',
    grid: [
      ['2', '1'],
      ['1', '2'],
    ],
  },
  {
    id: 'saved-3x3',
    name: 'Invertible 3×3',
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
    label: 'Symmetric SPD',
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
  {
    id: 'markov',
    label: 'Markov Stochastic',
    build: (r, c) =>
      Array.from({ length: r }, (_, i) => {
        if (c === 1) return ['1'];
        return Array.from({ length: c }, (_, j) =>
          j === i % c ? '0.5' : (0.5 / (c - 1)).toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
        );
      }),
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
      label: '3×3 Inverse Check',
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
  scalar: [
    {
      label: '2×2 Scale',
      scalar: '2.5',
      grid: [
        ['2', '-4'],
        ['6', '1'],
      ],
    },
    {
      label: '3×3 Negate',
      scalar: '-1',
      grid: [
        ['3', '0', '-2'],
        ['1', '5', '4'],
        ['-6', '2', '1'],
      ],
    },
    {
      label: 'Fraction (1/2)',
      scalar: '1/2',
      grid: [
        ['4', '8'],
        ['-2', '6'],
      ],
    },
  ],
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
  determinant: [
    {
      label: '2×2 Invertible',
      grid: [
        ['4', '2'],
        ['1', '3'],
      ],
    },
    {
      label: '3×3 Cofactor',
      grid: [
        ['2', '-1', '3'],
        ['0', '4', '1'],
        ['5', '2', '-2'],
      ],
    },
    {
      label: '3×3 Singular',
      grid: [
        ['1', '2', '3'],
        ['4', '5', '6'],
        ['7', '8', '9'],
      ],
    },
    {
      label: '4×4 Elimination',
      grid: [
        ['2', '1', '0', '1'],
        ['1', '3', '1', '0'],
        ['0', '1', '2', '1'],
        ['1', '0', '1', '3'],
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
      label: '3×3 Tridiagonal',
      grid: [
        ['2', '-1', '0'],
        ['-1', '2', '-1'],
        ['0', '-1', '2'],
      ],
    },
    {
      label: '3×3 Singular (No Inv)',
      grid: [
        ['2', '4', '1'],
        ['1', '2', '0.5'],
        ['3', '1', '2'],
      ],
    },
  ],
  detector: [
    {
      label: 'Orthogonal 2×2',
      grid: [
        ['0.6', '-0.8'],
        ['0.8', '0.6'],
      ],
    },
    {
      label: 'Positive Definite',
      grid: [
        ['4', '1', '0'],
        ['1', '3', '1'],
        ['0', '1', '2'],
      ],
    },
    {
      label: 'Projection (A²=A)',
      grid: [
        ['0.5', '0.5'],
        ['0.5', '0.5'],
      ],
    },
    {
      label: 'Nilpotent',
      grid: [
        ['0', '1', '2'],
        ['0', '0', '3'],
        ['0', '0', '0'],
      ],
    },
    {
      label: 'Markov Transition',
      grid: [
        ['0.7', '0.2', '0.1'],
        ['0.1', '0.6', '0.3'],
        ['0.2', '0.2', '0.6'],
      ],
    },
  ],
  eigen: [
    {
      label: '2×2 Real Distinct',
      grid: [
        ['4', '1'],
        ['2', '3'],
      ],
    },
    {
      label: '2×2 Complex Rotation',
      grid: [
        ['0', '-1'],
        ['1', '0'],
      ],
    },
    {
      label: '2×2 Defective Shear',
      grid: [
        ['2', '1'],
        ['0', '2'],
      ],
    },
    {
      label: '3×3 Symmetric',
      grid: [
        ['3', '1', '0'],
        ['1', '3', '1'],
        ['0', '1', '3'],
      ],
    },
  ],
};
