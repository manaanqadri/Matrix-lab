import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(__dirname, '..');

const server = await createServer({
  root: projectRoot,
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'silent',
});

try {
  const { default: App } = await server.ssrLoadModule('/src/App.jsx');
  const appHtml = renderToStaticMarkup(React.createElement(App));
  assert.ok(appHtml.includes('MatrixLab'), 'App renders MatrixLab brand');
  assert.ok(appHtml.includes('Dashboard Overview'), 'App renders Dashboard Overview');
  assert.ok(appHtml.includes('Matrix Addition'), 'Dashboard renders Matrix Addition');
  assert.ok(appHtml.includes('Matrix Subtraction'), 'Dashboard renders Matrix Subtraction');
  assert.ok(appHtml.includes('Matrix Multiplication'), 'Dashboard renders Matrix Multiplication');
  assert.ok(appHtml.includes('Matrix Transpose'), 'Dashboard renders Matrix Transpose');
  assert.ok(appHtml.includes('Linear Equation Solver'), 'Dashboard renders Linear Equation Solver');
  assert.ok(appHtml.includes('Learning Mode'), 'Dashboard renders Learning Mode');
  assert.ok(!/scalar/i.test(appHtml), 'App must not contain Scalar Multiplication anywhere');

  const { MODULE_DEFS, SINGLE_MATRIX_SAMPLES, BINARY_SAMPLES, LINEAR_SOLVER_SAMPLES } =
    await server.ssrLoadModule('/src/engine/samples.js');
  const opModules = MODULE_DEFS.filter((m) => m.category === 'Operations');
  assert.deepEqual(
    opModules.map((m) => m.id),
    ['add', 'subtract', 'multiply', 'transpose'],
    'Only the 4 core operations exist under Operations'
  );

  const moduleChecks = [
    [
      '/src/modules/MatrixCreatorModule.jsx',
      {
        grid: [['2', '1'], ['1', '3']],
        onChangeGrid: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
        onSendToModule: () => {},
      },
      'Matrix Creator',
    ],
    [
      '/src/modules/AdditionModule.jsx',
      {
        gridA: BINARY_SAMPLES.addSub[0].A,
        onChangeA: () => {},
        gridB: BINARY_SAMPLES.addSub[0].B,
        onChangeB: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Sum Matrix',
    ],
    [
      '/src/modules/SubtractionModule.jsx',
      {
        gridA: BINARY_SAMPLES.addSub[0].A,
        onChangeA: () => {},
        gridB: BINARY_SAMPLES.addSub[0].B,
        onChangeB: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Difference Matrix',
    ],
    [
      '/src/modules/MultiplyModule.jsx',
      {
        gridA: BINARY_SAMPLES.multiply[0].A,
        onChangeA: () => {},
        gridB: BINARY_SAMPLES.multiply[0].B,
        onChangeB: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Product Matrix',
    ],
    [
      '/src/modules/TransposeModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.transpose[0].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Transposed Matrix',
    ],
    [
      '/src/modules/LinearSolverModule.jsx',
      {
        gridA: LINEAR_SOLVER_SAMPLES[1].A,
        onChangeA: () => {},
        vectorB: LINEAR_SOLVER_SAMPLES[1].b,
        onChangeB: () => {},
        savedMatrices: [],
      },
      'Unique Solution',
    ],
    [
      '/src/modules/LearningModule.jsx',
      {
        onSelectModule: () => {},
      },
      'Introduction to Matrices',
    ],
  ];

  for (const [modPath, props, expectedText] of moduleChecks) {
    const { default: Comp } = await server.ssrLoadModule(modPath);
    const html = renderToStaticMarkup(React.createElement(Comp, props));
    assert.ok(html.includes(expectedText), `${path.basename(modPath)} missing "${expectedText}"`);
    assert.ok(!/scalar/i.test(html), `${path.basename(modPath)} must not reference scalar`);
  }

  // Linear Solver detailed UI element checks
  const { default: SolverMod } = await server.ssrLoadModule('/src/modules/LinearSolverModule.jsx');
  const solverHtml = renderToStaticMarkup(
    React.createElement(SolverMod, {
      gridA: LINEAR_SOLVER_SAMPLES[1].A,
      onChangeA: () => {},
      vectorB: LINEAR_SOLVER_SAMPLES[1].b,
      onChangeB: () => {},
      savedMatrices: [],
    })
  );
  assert.ok(solverHtml.includes('Coefficient Matrix (A)'), 'Solver renders Coefficient Matrix');
  assert.ok(solverHtml.includes('Augmented Matrix [A | b]'), 'Solver renders Augmented Matrix');
  assert.ok(solverHtml.includes('Step-by-Step Row Operations'), 'Solver renders Step-by-Step Row Operations');
  assert.ok(solverHtml.includes('Calculate') && solverHtml.includes('Clear') && solverHtml.includes('Reset'), 'Solver renders Calculate, Clear, Reset buttons');

  // Learning Mode detailed UI element checks
  const { default: LearnMod } = await server.ssrLoadModule('/src/modules/LearningModule.jsx');
  const learnHtml = renderToStaticMarkup(React.createElement(LearnMod, { onSelectModule: () => {} }));
  assert.ok(learnHtml.includes('Definition'), 'Learning Mode renders Definition');
  assert.ok(learnHtml.includes('Formula'), 'Learning Mode renders Formula');
  assert.ok(learnHtml.includes('Solved Example'), 'Learning Mode renders Solved Example');
  assert.ok(learnHtml.includes('Simple Explanation'), 'Learning Mode renders Simple Explanation');
  assert.ok(learnHtml.includes('Previous Lesson') && learnHtml.includes('Next Lesson'), 'Learning Mode renders Previous/Next navigation');

  // Invalid input validation render check
  const { default: AddMod } = await server.ssrLoadModule('/src/modules/AdditionModule.jsx');
  const errHtml = renderToStaticMarkup(
    React.createElement(AddMod, {
      gridA: [['1', 'bad'], ['3', '4']],
      onChangeA: () => {},
      gridB: [['1', '2'], ['3', '4']],
      onChangeB: () => {},
      savedMatrices: [],
      onSaveMatrix: () => {},
    })
  );
  assert.ok(errHtml.includes('invalid or empty entries'), 'Invalid input renders error alert');

  console.log('All 8 UI views + solver + learning + validation SSR smoke checks passed!');
} finally {
  await server.close();
}
