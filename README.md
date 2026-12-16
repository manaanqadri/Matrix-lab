# MatrixLab – Interactive Matrix Intelligence Lab

A responsive, browser-native mathematics learning and problem-solving platform built with **React**, **Vite**, **Math.js**, and **Tesseract.js**, styled with a dark navy & purple UI (plus Light Mode support).

## Features

- **Core Matrix Operations** (`Addition`, `Subtraction`, `Multiplication`, `Transpose`, `Inverse Matrix Calculator`) + **Matrix Creator** & **Saved Matrices Library**
- **Inverse Matrix Calculator** — Square matrices (1×1 to 8×8), side-by-side original and inverse matrices, determinant check, singular (`det(A) = 0`) detection, step-by-step 2×2 formula & Gauss-Jordan `[A | I] → [I | A⁻¹]` steps, English/Hinglish explanations, Try Yourself practice, and Reset/Clear controls.
- **Beginners Explorer** — Zero-prior-knowledge interactive learning dashboard with English & Hinglish explanations, live row/column/cell playground, progressive hints, MCQ & numerical practice, and unlockable Beginner/Intermediate/Advanced levels.
- **Beginner Mode (Explain Like I'm a Beginner)** — Embedded inside operations with Simple English & Hinglish explanations, WHY behind each step, real-life examples, progressive hints, and Beginner/Intermediate/Advanced *Try Yourself* practice.
- **Linear Equation Solver** — 2-variable, 3-variable, and larger systems using Gaussian Elimination (REF + Back-Substitution) and Gauss-Jordan Elimination (RREF), detecting unique, infinite, and inconsistent systems.
- **Smart Mistake Detector** — Automatic mathematical checking across Addition, Subtraction, Multiplication, Transpose, Inverse, and Linear Solver, highlighting exact cell errors, explaining why in English & Hinglish, revealing hints before answers, and generating **Your Mistake Report**.
- **Learning Mode** — 12 structured undergraduate lessons with definitions, formulas, solved examples, simple explanations, and Previous/Next navigation.
- **Live Matrix Visualizer** — Animated row/column step-by-step playback with Play, Pause, Reset, and speed controls.
- **Data to Matrix Converter** — CSV upload/preview, numeric validation, column statistics, heatmaps, and direct transfer to operations.
- **Calculation Time Machine** — Snapshot history, Undo/Redo, step-by-step replay, and matrix editing.
- **Real-World Matrix Simulator** — Interactive Traffic Network, Social Network ($A^2$), Population Shift (Markov $T^k$), and Resource Cost models.
- **Matrix Mission Mode & Personal Math Intelligence** — Unlockable missions, badges, local browser progress tracking (`localStorage`), accuracy charts, and weak-topic practice recommendations.
- **Handwriting to Matrix (OCR)** — Browser-side `tesseract.js` OCR extraction with editable matrix correction.
- **Matrix AI Tutor** — Offline Rule-Based Tutor Mode (English & Hinglish + inline Math.js calculations) with optional Gemini API key configuration.

## Local Development & Testing

```bash
npm install
npm test
npm run dev
npm run build
```

## Vercel Deployment

Configured with `vercel.json` (`vite` preset, `npm run build`, `dist` output directory, SPA rewrites):

```bash
npx vercel --prod
```
