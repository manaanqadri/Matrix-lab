import React, { useEffect, useState } from 'react';
import { Sidebar, Topbar, MobileBottomNav, SavedLibraryDrawer } from './components/Navigation';
import DashboardOverview from './modules/DashboardOverview';
import MatrixCreatorModule from './modules/MatrixCreatorModule';
import AdditionModule from './modules/AdditionModule';
import SubtractionModule from './modules/SubtractionModule';
import MultiplyModule from './modules/MultiplyModule';
import TransposeModule from './modules/TransposeModule';
import InverseMatrixModule from './modules/InverseMatrixModule';
import LinearSolverModule from './modules/LinearSolverModule';
import SmartMistakeDetectorModule from './modules/SmartMistakeDetectorModule';
import BeginnersExplorerModule from './modules/BeginnersExplorerModule';
import LearningModule from './modules/LearningModule';
import LiveVisualizerModule from './modules/LiveVisualizerModule';
import DataConverterModule from './modules/DataConverterModule';
import TimeMachineModule from './modules/TimeMachineModule';
import RealWorldSimulatorModule from './modules/RealWorldSimulatorModule';
import MissionModeModule from './modules/MissionModeModule';
import MathIntelligenceModule from './modules/MathIntelligenceModule';
import OcrMatrixModule from './modules/OcrMatrixModule';
import AiTutorModule from './modules/AiTutorModule';

import { resizeGrid } from './engine/matrixMath';
import {
  INITIAL_SAVED_MATRICES,
  BINARY_SAMPLES,
  SINGLE_MATRIX_SAMPLES,
  LINEAR_SOLVER_SAMPLES,
} from './engine/samples';
import {
  loadProgress,
  saveProgress,
  createInitialProgress,
  applyExerciseAttempt,
  applyDetectorCheck,
  applyMissionComplete,
} from './engine/progressStore';
import {
  loadHistoryState,
  saveHistoryState,
  createInitialHistoryState,
  pushHistoryEntry,
  undoHistory,
  redoHistory,
} from './engine/historyStore';

const STORAGE_KEY = 'matrixlab_saved_matrices_v1';
const THEME_KEY = 'matrixlab_theme_v1';

const cloneGrid = (g) => g.map((r) => [...r]);

export default function App() {
  const [activeModule, setActiveModule] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const [theme, setTheme] = useState(() => {
    try {
      const saved = localStorage.getItem(THEME_KEY);
      if (saved === 'light' || saved === 'dark') return saved;
    } catch {
      // Ignore storage errors
    }
    return 'dark';
  });

  useEffect(() => {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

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

  const [progress, setProgress] = useState(() => loadProgress());
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const [historyState, setHistoryState] = useState(() => loadHistoryState());
  useEffect(() => {
    saveHistoryState(historyState);
  }, [historyState]);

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
  const [inverseGrid, setInverseGrid] = useState(() =>
    cloneGrid(SINGLE_MATRIX_SAMPLES.inverse[0].grid)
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

  const handleRecordAttempt = (payload) => {
    setProgress((prev) => applyExerciseAttempt(prev, payload));
  };

  const handleCompleteMission = (missionId, rewardXp) => {
    setProgress((prev) => applyMissionComplete(prev, missionId, rewardXp));
  };

  const handleRecordHistory = (entry) => {
    setHistoryState((prev) => pushHistoryEntry(prev, entry));
  };

  const navigateTo = (id) => {
    setActiveModule(id);
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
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
      case 'inverse':
        setInverseGrid(makeSquareCopy(copy));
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
            progress={progress}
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
            onRecordAttempt={handleRecordAttempt}
            onRecordHistory={handleRecordHistory}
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
            onRecordAttempt={handleRecordAttempt}
            onRecordHistory={handleRecordHistory}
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
            onRecordAttempt={handleRecordAttempt}
            onRecordHistory={handleRecordHistory}
          />
        );
      case 'transpose':
        return (
          <TransposeModule
            grid={transposeGrid}
            onChangeGrid={setTransposeGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
            onRecordAttempt={handleRecordAttempt}
            onRecordHistory={handleRecordHistory}
          />
        );
      case 'inverse':
        return (
          <InverseMatrixModule
            grid={inverseGrid}
            onChangeGrid={setInverseGrid}
            savedMatrices={savedMatrices}
            onSaveMatrix={handleSaveMatrix}
            onRecordAttempt={handleRecordAttempt}
            onRecordHistory={handleRecordHistory}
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
            onRecordAttempt={handleRecordAttempt}
            onRecordHistory={handleRecordHistory}
          />
        );
      case 'mistake-detector':
        return (
          <SmartMistakeDetectorModule
            savedMatrices={savedMatrices}
            progress={progress}
            onRecordDetectorCheck={(payload) =>
              setProgress((prev) => applyDetectorCheck(prev, payload))
            }
            onClearMistakeHistory={() =>
              setProgress((prev) => ({
                ...prev,
                mistakeHistory: [],
                detectorChecks: [],
              }))
            }
            onSelectModule={navigateTo}
          />
        );
      case 'time-machine':
        return (
          <TimeMachineModule
            historyState={historyState}
            onUndo={() => setHistoryState((prev) => undoHistory(prev))}
            onRedo={() => setHistoryState((prev) => redoHistory(prev))}
            onClearHistory={() => setHistoryState(createInitialHistoryState())}
            onSelectEntry={(idx) => setHistoryState((prev) => ({ ...prev, cursor: idx }))}
            onSendToModule={handleSendToModule}
          />
        );
      case 'live-visualizer':
        return <LiveVisualizerModule savedMatrices={savedMatrices} />;
      case 'data-converter':
        return (
          <DataConverterModule
            onSendToModule={handleSendToModule}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'simulator':
        return <RealWorldSimulatorModule />;
      case 'beginners-explorer':
        return <BeginnersExplorerModule onRecordAttempt={handleRecordAttempt} />;
      case 'learning':
        return <LearningModule onSelectModule={navigateTo} />;
      case 'mission-mode':
        return (
          <MissionModeModule
            progress={progress}
            onCompleteMission={handleCompleteMission}
            onRecordAttempt={handleRecordAttempt}
          />
        );
      case 'math-intelligence':
        return (
          <MathIntelligenceModule
            progress={progress}
            onSelectModule={navigateTo}
            onResetProgress={() => setProgress(createInitialProgress())}
          />
        );
      case 'ocr-matrix':
        return (
          <OcrMatrixModule
            onSendToModule={handleSendToModule}
            onSaveMatrix={handleSaveMatrix}
          />
        );
      case 'ai-tutor':
        return <AiTutorModule onRecordAttempt={handleRecordAttempt} />;
      default:
        return null;
    }
  };

  return (
    <div className="app-shell" data-theme={theme}>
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
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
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
