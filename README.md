# MatrixLab – Interactive Matrix Operations

A responsive, browser-native linear algebra web application built with **React**, **JavaScript**, **CSS**, and **Math.js**, styled with a dark navy and purple dashboard UI for Windows laptops, Android phones, and iPhones.

## Features

1. **Matrix Creator** — Build 1×1 to 8×8 matrices, apply structured presets, save to your local Workspace Library, and send directly to any solver.
2. **Matrix Addition & Subtraction** — Element-wise $A \pm B$ with dimension matching, swap, and interactive cell-by-cell arithmetic explanations.
3. **Matrix Multiplication** — Dimension compatibility validator, interactive dot-product breakdown (highlighting Row $i$ of $A$ and Col $j$ of $B$), and 2D transformation preview.
4. **Scalar Multiplication** — Scale matrices by integers, decimals, fractions, or expressions (`1/2`, `sqrt(2)`) with determinant & trace scaling laws.
5. **Matrix Transpose** — Transpose any $m \times n$ matrix with coordinate correspondence and symmetry / skew-symmetry detection.
6. **Determinant Calculator** — Computes $\det(A)$ with step-by-step $2\times2$ cross-product, $3\times3$ cofactor expansion, or $n\times n$ Gaussian elimination pivots + 2D parallelogram area visual.
7. **Matrix Inverse Calculator** — Computes $A^{-1}$ with singularity detection, Gauss-Jordan elimination steps, and $A \cdot A^{-1} = I$ residual verification.
8. **Matrix Type Detector** — Classifies shape, identity, scalar, diagonal, triangular, symmetric, skew-symmetric, orthogonal, idempotent, involutory, nilpotent, diagonal dominance, stochasticity, and symmetric definiteness.
9. **Eigenvalues & Eigenvectors** — Computes real and complex eigenpairs $A\mathbf{v} = \lambda\mathbf{v}$, handles defective Jordan blocks, verifies residuals $\|A\mathbf{v}-\lambda\mathbf{v}\|$, and renders an Argand complex spectrum plot + 2D invariant eigenvector lines.

## Local Development & Testing

```bash
npm install
npm test
npm run dev
npm run build
```

## Vercel Deployment

The project includes `vercel.json` configured for Vite (`dist` output directory and SPA rewrites):

```bash
npx vercel --prod
```

Or connect the repository directly in the Vercel dashboard (Framework Preset: **Vite**, Build Command: `npm run build`, Output Directory: `dist`).
