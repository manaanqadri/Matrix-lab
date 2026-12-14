# MatrixLab – Interactive Matrix Operations, Linear Solver & Learning Mode

A responsive, beginner-friendly linear algebra web application built with **React**, **JavaScript**, **CSS**, and **Math.js**, styled with a dark navy and purple dashboard UI.

## Features

- **Matrix Creator** — Build 1×1 to 8×8 matrices, apply quick presets, save to your local Saved Matrices library, and send directly to any operation or solver.
- **1. Matrix Addition** — Element-wise $A + B$ with dimension matching, swap, and interactive cell-by-cell arithmetic explanations.
- **2. Matrix Subtraction** — Element-wise $A - B$ with dimension matching, swap, and interactive cell-by-cell arithmetic explanations.
- **3. Matrix Multiplication** — Dimension compatibility validator, interactive dot-product breakdown (highlighting Row $i$ of $A$ and Col $j$ of $B$), and 2D transformation preview.
- **4. Matrix Transpose** — Transpose any $m \times n$ matrix with coordinate correspondence and symmetry / skew-symmetry insights.
- **5. Linear Equation Solver** — Solve 2-variable, 3-variable, and larger linear systems $Ax = b$ via Gaussian Elimination (REF + back-substitution) or Gauss-Jordan Elimination (RREF), showing coefficient & augmented matrices, every row operation step by step, and detection of unique, infinitely many, and inconsistent systems.
- **6. Learning Mode** — 12 beginner-friendly lessons (Introduction to Matrices, Types of Matrices, Matrix Order, Addition, Subtraction, Multiplication, Transpose, Determinants, Inverse, Rank & Trace, Eigenvalues & Eigenvectors, Linear Equations) with definitions, formulas, solved examples, simple explanations, and Previous/Next navigation.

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
