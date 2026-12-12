import React, { useEffect, useState } from 'react';
import { Sidebar, Topbar, MobileBottomNav, SavedLibraryDrawer } from './components/Navigation';
import DashboardOverview from './modules/DashboardOverview';
import MatrixCreatorModule from './modules/MatrixCreatorModule';
import AddSubModule from './modules/AddSubModule';
import MultiplyModule from './modules/MultiplyModule';
import ScalarModule from './modules/ScalarModule';
import TransposeModule from './modules/TransposeModule';
import DeterminantModule from './modules/DeterminantModule';
import InverseModule from './modules/InverseModule';
import DetectorModule from './modules/DetectorModule';
import EigenModule from './modules/EigenModule';
import { resizeGrid } from './engine/matrixMath';
import {
  INITIAL_SAVED_MATRICES,
  BINARY_SAMPLES,
  SINGLE_MATRIX_SAMPLES,
} from './engine/samples';

const STORAGE_KEY = 'matrixlab_saved_matrices_v1';

const cloneGrid = (g) => g.map((r) => [...r]);

export default function App() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const [savedMatrices, setSavedMatrices] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage errors
    }
    return INITIAL_SAVED_MATRICES;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedMatrices));
    } catch {
      // Ignore storage errors
    }
  }, [savedMatrices]);

  // Independent module matrix states so switching modules preserves work
  const [creatorGrid, setCreatorGrid] = useState([
    ['2', '1', '0'],
    ['1', '3', '1'],
    ['0', '1', '2'],
  ]);
  const [addSubA, setAddSubA] = useState(() => cloneGrid(BINARY_SAMPLES.addSub[0].A));
  const [addSubB, setAddSubB] = useState(() => cloneGrid(BINARY_SAMPLES.addSub[0].B));
  const [mulA, setMulA] = useState(() => cloneGrid(BINARY_SAMPLES.multiply[0].A));
  const [mulB, setMulB] = useState(() => cloneGrid(BINARY_SAMPLES.multiply[0].B));
  const [scalarGrid, setScalarGrid] = useState(() => cloneGrid(SINGLE_MATRIX_SAMPLES.scalar[0].grid));
  const [transposeGrid, setTransposeGrid] = useState(() =>
    cloneGrid(SINGLE_MATRIX_SAMPLES.transpose[0].grid)
  );
  const [detGrid, setDetGrid] = useState(() => cloneGrid(SINGLE_MATRIX_SAMPLES.determinant[1].grid));
  const [invGrid, setInvGrid] = useState(() => cloneGrid(SINGLE_MATRIX_SAMPLES.inverse[0].grid));
  const [detectorGrid, setDetectorGrid] = useState(() =>
    cloneGrid(SINGLE_MATRIX_SAMPLES.detector[0].grid)
  );
  const [eigenGrid, setEigenGrid] = useState(() => cloneGrid(SINGLE_MATRIX_SAMPLES.eigen[0].grid));

  const handleSaveMatrix = (name, grid) => {
    const newEntry = {
      id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      name: name || 'Saved Matrix',
      grid: cloneGrid(grid),
    };
    setSavedMatrices((prev) => [newEntry, ...prev]);
  };

  const handleDeleteSaved = (id) => {
    setSavedMatrices((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSendToModule = (grid, targetModule) => {
    const copy = cloneGrid(grid);
    const makeSquareCopy = (g) => {
      if (g.length === g[0].length) return g;
      const n = Math.min(8, Math.max(g.length, g[0].length));
      return resizeGrid(g, n, n, '0');
    };

    switch (targetModule) {
      case 'creator':
        setCreatorGrid(copy);
        break;
      case 'add-sub':
        setAddSubA(copy);
        setAddSubB((prev) => resizeGrid(prev, copy.length, copy[0].length, '0'));
        break;
      case 'multiply':
        setMulA(copy);
        break;
      case 'scalar':
        setScalarGrid(copy);
        break;
      case 'transpose':
        setTransposeGrid(copy);
        break;
      case 'determinant':
        setDetGrid(makeSquareCopy(copy));
        break;
      case 'inverse':
        setInvGrid(makeSquareCopy(copy));
        break;
      case 'detector':
        setDetectorGrid(copy);
        break;
      case 'eigen':
        setEigenGrid(makeSquareCopy(copy));
        break;
      default:
        break;
    }
    setActiveModule(targetModule);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardOverview
            onSelectModule={(id) => {
              setActiveModule(id);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            savedMatrices={savedMatrices}
            onSendMatrix={handleSendToModule}
          />
        );
      case 'creator':
        return (
          <MatrixCreatorModule
            grid={creatorGrid}
            onChangeGrid={setCreatorGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
            onSendToModule={handleSendToModule}
          />
        );
      case 'add-sub':
        return (
          <AddSubModule
            gridA={addSubA}
            onChangeA={setAddSubA}
            gridB={addSubB}
            onChangeB={setAddSubB}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'multiply':
        return (
          <MultiplyModule
            gridA={mulA}
            onChangeA={setMulA}
            gridB={mulB}
            onChangeB={setMulB}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'scalar':
        return (
          <ScalarModule
            grid={scalarGrid}
            onChangeGrid={setScalarGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'transpose':
        return (
          <TransposeModule
            grid={transposeGrid}
            onChangeGrid={setTransposeGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'determinant':
        return (
          <DeterminantModule
            grid={detGrid}
            onChangeGrid={setDetGrid}
            savedMatrices={savedMatrices}
          />
        );
      case 'inverse':
        return (
          <InverseModule
            grid={invGrid}
            onChangeGrid={setInvGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'detector':
        return (
          <DetectorModule
            grid={detectorGrid}
            onChangeGrid={setDetectorGrid}
            savedMatrices={savedMatrices}
          />
        );
      case 'eigen':
        return (
          <EigenModule
            grid={eigenGrid}
            onChangeGrid={setEigenGrid}
            savedMatrices={savedMatrices}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={(id) => {
          setActiveModule(id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        savedCount={savedMatrices.length}
      />

      <div className="main-area">
        <Topbar
          activeModule={activeModule}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenLibrary={() => setLibraryOpen(true)}
          savedCount={savedMatrices.length}
        />

        <main className="workspace" key={activeModule}>
          {renderModule()}
        </main>
      </div>

      <MobileBottomNav
        activeModule={activeModule}
        onSelectModule={(id) => {
          setActiveModule(id);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenAllModules={() => setSidebarOpen(true)}
      />

      <SavedLibraryDrawer
        isOpen={libraryOpen}
        onClose={() => setLibraryOpen(false)}
        savedMatrices={savedMatrices}
        onDelete={handleDeleteSaved}
        onLoadIntoModule={handleSendToModule}
      />
    </div>
  );
}
