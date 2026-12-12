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

  const { SINGLE_MATRIX_SAMPLES, BINARY_SAMPLES } = await server.ssrLoadModule('/src/engine/samples.js');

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
      '/src/modules/AddSubModule.jsx',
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
      '/src/modules/ScalarModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.scalar[0].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Scalar Multiplier',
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
      '/src/modules/DeterminantModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.determinant[1].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
      },
      '-85',
    ],
    [
      '/src/modules/InverseModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.inverse[0].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
        onSaveMatrix: () => {},
      },
      'Inverse Matrix',
    ],
    [
      '/src/modules/DetectorModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.detector[0].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
      },
      'Orthogonal Matrix',
    ],
    [
      '/src/modules/EigenModule.jsx',
      {
        grid: SINGLE_MATRIX_SAMPLES.eigen[0].grid,
        onChangeGrid: () => {},
        savedMatrices: [],
      },
      'Eigenvalues &amp; Normalized Eigenvectors',
    ],
  ];

  for (const [modPath, props, expectedText] of moduleChecks) {
    const { default: Comp } = await server.ssrLoadModule(modPath);
    const html = renderToStaticMarkup(React.createElement(Comp, props));
    assert.ok(html.includes(expectedText), `${path.basename(modPath)} missing "${expectedText}"`);
  }

  // Invalid input validation render check
  const { default: DetMod } = await server.ssrLoadModule('/src/modules/DeterminantModule.jsx');
  const errHtml = renderToStaticMarkup(
    React.createElement(DetMod, {
      grid: [['1', 'bad'], ['3', '4']],
      onChangeGrid: () => {},
      savedMatrices: [],
    })
  );
  assert.ok(errHtml.includes('invalid or empty entries'), 'Invalid input renders error alert');

  // Singular inverse render check
  const { default: InvMod } = await server.ssrLoadModule('/src/modules/InverseModule.jsx');
  const singHtml = renderToStaticMarkup(
    React.createElement(InvMod, {
      grid: SINGLE_MATRIX_SAMPLES.inverse[2].grid,
      onChangeGrid: () => {},
      savedMatrices: [],
      onSaveMatrix: () => {},
    })
  );
  assert.ok(singHtml.includes('Inverse Does Not Exist'), 'Singular matrix renders clear explanation');

  console.log('All 10 UI views + validation SSR smoke checks passed!');
} finally {
  await server.close();
}
