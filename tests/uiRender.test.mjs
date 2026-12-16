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
  assert.ok(appHtml.includes('Matrix Addition'), 'Dashboard renders Matrix Addition');
  assert.ok(appHtml.includes('Matrix Subtraction'), 'Dashboard renders Matrix Subtraction');
  assert.ok(appHtml.includes('Matrix Multiplication'), 'Dashboard renders Matrix Multiplication');
  assert.ok(appHtml.includes('Matrix Transpose'), 'Dashboard renders Matrix Transpose');
  assert.ok(appHtml.includes('Inverse Matrix Calculator'), 'Dashboard renders Inverse Matrix Calculator');
  assert.ok(appHtml.includes('Linear Equation Solver'), 'Dashboard renders Linear Equation Solver');
  assert.ok(appHtml.includes('Smart Mistake Detector'), 'Dashboard renders Smart Mistake Detector');
  assert.ok(appHtml.includes('Beginners Explorer'), 'Dashboard renders Beginners Explorer');
  assert.ok(appHtml.includes('Learning Mode'), 'Dashboard renders Learning Mode');
  assert.ok(appHtml.includes('Live Matrix Visualizer'), 'Dashboard renders Live Matrix Visualizer');
  assert.ok(appHtml.includes('Data to Matrix Converter'), 'Dashboard renders Data to Matrix Converter');
  assert.ok(appHtml.includes('Matrix Mission Mode'), 'Dashboard renders Matrix Mission Mode');
  assert.ok(appHtml.includes('Personal Math Intelligence'), 'Dashboard renders Personal Math Intelligence');
  assert.ok(appHtml.includes('Matrix AI Tutor'), 'Dashboard renders Matrix AI Tutor');

  // Assert removed features & scalar are completely absent
  assert.ok(!/scalar/i.test(appHtml), 'App must not contain Scalar Multiplication');
  assert.ok(
    !/Teacher Command Center|Image Matrix Lab|3D Matrix Universe|Matrix Battle Arena|Matrix Doctor/i.test(appHtml),
    'App must not contain any of the 5 removed features'
  );

  const { SINGLE_MATRIX_SAMPLES, BINARY_SAMPLES, LINEAR_SOLVER_SAMPLES } =
    await server.ssrLoadModule('/src/engine/samples.js');
  const { createInitialProgress } = await server.ssrLoadModule('/src/engine/progressStore.js');
  const { createInitialHistoryState } = await server.ssrLoadModule('/src/engine/historyStore.js');
  const { EXPLORER_LESSONS } = await server.ssrLoadModule('/src/engine/beginnersExplorerData.js');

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
      'Beginner Mode',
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
      '/src/modules/InverseMatrixModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.inverse[0].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Inverse Matrix (A⁻¹)',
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
    ['/src/modules/LearningModule.jsx', { onSelectModule: () => {} }, 'Introduction to Matrices'],
    ['/src/modules/SmartMistakeDetectorModule.jsx', { savedMatrices: [], progress: createInitialProgress() }, 'Your Mistake Report'],
    ['/src/modules/BeginnersExplorerModule.jsx', {}, 'Beginners Explorer'],
    ['/src/components/ExplorerPlayground.jsx', { config: EXPLORER_LESSONS[0].playgroundConfig, lang: 'english' }, 'Interactive Matrix Playground'],
    ['/src/components/ExplorerPracticeZone.jsx', { lesson: EXPLORER_LESSONS[0], lang: 'english', answeredQuestions: {}, onSubmitAnswer: () => {} }, 'Practice Zone'],
    ['/src/modules/LiveVisualizerModule.jsx', { savedMatrices: [] }, 'Live Animated Step'],
    ['/src/modules/DataConverterModule.jsx', {}, 'Converted Numerical Matrix'],
    ['/src/modules/TimeMachineModule.jsx', { historyState: createInitialHistoryState() }, 'Calculation Time Machine'],
    ['/src/modules/RealWorldSimulatorModule.jsx', {}, '4-Intersection Traffic Flow Inputs'],
    ['/src/modules/MissionModeModule.jsx', { progress: createInitialProgress() }, 'Café Inventory Merge'],
    ['/src/modules/MathIntelligenceModule.jsx', { progress: createInitialProgress() }, 'Topic Accuracy Chart'],
    ['/src/modules/OcrMatrixModule.jsx', {}, 'Tesseract.js'],
    ['/src/modules/AiTutorModule.jsx', {}, 'Rule-Based Tutor Mode'],
  ];

  for (const [modPath, props, expectedText] of moduleChecks) {
    const { default: Comp } = await server.ssrLoadModule(modPath);
    const html = renderToStaticMarkup(React.createElement(Comp, props));
    assert.ok(html.includes(expectedText), `${path.basename(modPath)} missing "${expectedText}"`);
    assert.ok(!/scalar/i.test(html), `${path.basename(modPath)} must not reference scalar`);
  }

  // Inverse Matrix singular (det = 0) render check
  const { default: InvMod } = await server.ssrLoadModule('/src/modules/InverseMatrixModule.jsx');
  const singHtml = renderToStaticMarkup(
    React.createElement(InvMod, {
      grid: SINGLE_MATRIX_SAMPLES.inverse[2].grid,
      onChangeGrid: () => {},
      savedMatrices: [],
      onSaveMatrix: () => {},
    })
  );
  assert.ok(singHtml.includes('Inverse Does Not Exist'), 'Singular matrix renders clear message');
  assert.ok(singHtml.includes('Clear') && singHtml.includes('Reset'), 'Inverse renders Clear & Reset buttons');

  console.log(`All ${moduleChecks.length} UI modules + singular inverse + App dashboard SSR smoke checks passed!`);
} finally {
  await server.close();
}
