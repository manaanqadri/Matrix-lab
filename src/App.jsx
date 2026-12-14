import React, { useEffect, useState } from 'react';
import { Sidebar, Topbar, MobileBottomNav, SavedLibraryDrawer } from './components/Navigation';
import DashboardOverview from './modules/DashboardOverview';
import MatrixCreatorModule from './modules/MatrixCreatorModule';
import AdditionModule from './modules/AdditionModule';
import SubtractionModule from './modules/SubtractionModule';
import MultiplyModule from './modules/MultiplyModule';
import TransposeModule from './modules/TransposeModule';
import LinearSolverModule from './modules/LinearSolverModule';
import LearningModule from './modules/LearningModule';
import { resizeGrid } from './engine/matrixMath';
import {
  INITIAL_SAVED_MATRICES,
  BINARY_SAMPLES,
  SINGLE_MATRIX_SAMPLES,
  LINEAR_SOLVER_SAMPLES,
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
  const [addA, setAddA] = useState(() => cloneGrid(BINARY_SAMPLES.addSub[0].A));
  const [addB, setAddB] = useState(() => cloneGrid(BINARY_SAMPLES.addSub[0].B));
  const [subA, setSubA] = useState(() => cloneGrid(BINARY_SAMPLES.addSub[0].A));
  const [subB, setSubB] = useState(() => cloneGrid(BINARY_SAMPLES.addSub[0].B));
  const [mulA, setMulA] = useState(() => cloneGrid(BINARY_SAMPLES.multiply[0].A));
  const [mulB, setMulB] = useState(() => cloneGrid(BINARY_SAMPLES.multiply[0].B));
  const [transposeGrid, setTransposeGrid] = useState(() =>
    cloneGrid(SINGLE_MATRIX_SAMPLES.transpose[0].grid)
  );
  const [solverA, setSolverA] = useState(() => cloneGrid(LINEAR_SOLVER_SAMPLES[1].A));
  const [solverB, setSolverB] = useState(() => [...LINEAR_SOLVER_SAMPLES[1].b]);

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

  const navigateTo = (id) => {
    setActiveModule(id);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleSendToModule = (grid, targetModule) => {
    const copy = cloneGrid(grid);

    switch (targetModule) {
      case 'creator':
        setCreatorGrid(copy);
        break;
      case 'add':
        setAddA(copy);
        setAddB((prev) => resizeGrid(prev, copy.length, copy[0].length, '0'));
        break;
      case 'subtract':
        setSubA(copy);
        setSubB((prev) => resizeGrid(prev, copy.length, copy[0].length, '0'));
        break;
      case 'multiply':
        setMulA(copy);
        break;
      case 'transpose':
        setTransposeGrid(copy);
        break;
      case 'linear-solver':
        setSolverA(copy);
        setSolverB((prev) =>
          Array.from({ length: copy.length }, (_, i) => (prev[i] !== undefined ? prev[i] : '0'))
        );
        break;
      default:
        break;
    }
    navigateTo(targetModule);
  };

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return (
          <DashboardOverview
            onSelectModule={navigateTo}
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
      case 'add':
        return (
          <AdditionModule
            gridA={addA}
            onChangeA={setAddA}
            gridB={addB}
            onChangeB={setAddB}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'subtract':
        return (
          <SubtractionModule
            gridA={subA}
            onChangeA={setSubA}
            gridB={subB}
            onChangeB={setSubB}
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
      case 'transpose':
        return (
          <TransposeModule
            grid={transposeGrid}
            onChangeGrid={setTransposeGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'linear-solver':
        return (
          <LinearSolverModule
            gridA={solverA}
            onChangeA={setSolverA}
            vectorB={solverB}
            onChangeB={setSolverB}
            savedMatrices={savedMatrices}
          />
        );
      case 'learning':
        return <LearningModule onSelectModule={navigateTo} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell">
      <Sidebar
        activeModule={activeModule}
        onSelectModule={navigateTo}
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
        onSelectModule={navigateTo}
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
