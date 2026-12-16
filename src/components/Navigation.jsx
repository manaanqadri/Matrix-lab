import React from 'react';
import {
  LayoutDashboard,
  Grid3X3,
  Plus,
  Minus,
  X as TimesIcon,
  ArrowLeftRight,
  FlipHorizontal,
  Calculator,
  SearchCheck,
  Compass,
  GraduationCap,
  History,
  PlayCircle,
  FileSpreadsheet,
  Globe,
  Rocket,
  Brain,
  ScanText,
  Bot,
  Sun,
  Moon,
  Menu,
  X,
  Bookmark,
  Trash2,
  ArrowUpRight,
} from 'lucide-react';
import { MODULE_DEFS } from '../engine/samples';

export const MODULE_ICONS = {
  dashboard: LayoutDashboard,
  creator: Grid3X3,
  add: Plus,
  subtract: Minus,
  multiply: TimesIcon,
  transpose: ArrowLeftRight,
  inverse: FlipHorizontal,
  'linear-solver': Calculator,
  'mistake-detector': SearchCheck,
  'live-visualizer': PlayCircle,
  'time-machine': History,
  'data-converter': FileSpreadsheet,
  simulator: Globe,
  'beginners-explorer': Compass,
  learning: GraduationCap,
  'mission-mode': Rocket,
  'math-intelligence': Brain,
  'ocr-matrix': ScanText,
  'ai-tutor': Bot,
};

const CATEGORIES = [
  'Workspace',
  'Operations',
  'Solvers & Labs',
  'Learn & Intelligence',
];

export function Sidebar({ activeModule, onSelectModule, isOpen, onClose, savedCount }) {
  return (
    <>
      <div className={`sidebar-backdrop${isOpen ? ' open' : ''}`} onClick={onClose} />
      <aside className={`sidebar${isOpen ? ' open' : ''}`} aria-label="Module Navigation">
        <div className="sidebar-brand">
          <div className="brand-lockup">
            <div className="brand-logo" aria-hidden="true">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                <path d="M6 4H4V20H6" stroke="#a78bfa" strokeWidth="2.2" strokeLinecap="round" />
                <path d="M18 4H20V20H18" stroke="#22d3ee" strokeWidth="2.2" strokeLinecap="round" />
                <circle cx="9.5" cy="9" r="2" fill="#e9d5ff" />
                <circle cx="14.5" cy="9" r="2" fill="#22d3ee" />
                <circle cx="9.5" cy="15" r="2" fill="#22d3ee" />
                <circle cx="14.5" cy="15" r="2" fill="#a855f7" />
              </svg>
            </div>
            <div>
              <div className="brand-title">MatrixLab</div>
              <div className="brand-subtitle">Matrix Intelligence Lab</div>
            </div>
          </div>
          <button type="button" className="sidebar-close-btn" onClick={onClose} aria-label="Close navigation">
            <X size={18} />
          </button>
        </div>

        <nav className="sidebar-scroll">
          {CATEGORIES.map((cat) => {
            const items = MODULE_DEFS.filter((m) => m.category === cat);
            if (items.length === 0) return null;
            return (
              <div key={cat} className="nav-group">
                <div className="nav-group-label">{cat}</div>
                {items.map((mod) => {
                  const Icon = MODULE_ICONS[mod.id] || Grid3X3;
                  const isActive = activeModule === mod.id;
                  return (
                    <button
                      key={mod.id}
                      type="button"
                      className={`nav-item${isActive ? ' active' : ''}`}
                      onClick={() => {
                        onSelectModule(mod.id);
                        onClose();
                      }}
                    >
                      <span className="nav-item-left">
                        <Icon size={17} />
                        <span>{mod.label}</span>
                      </span>
                      <span className="nav-badge">{mod.badge}</span>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <span className="status-dot">Math.js Ready</span>
          <span>{savedCount} saved</span>
        </div>
      </aside>
    </>
  );
}

export function Topbar({
  activeModule,
  onOpenSidebar,
  onOpenLibrary,
  savedCount,
  theme = 'dark',
  onToggleTheme,
}) {
  const current = MODULE_DEFS.find((m) => m.id === activeModule) || MODULE_DEFS[0];
  return (
    <header className="topbar">
      <div className="topbar-left">
        <button
          type="button"
          className="menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open module menu"
        >
          <Menu size={20} />
        </button>
        <div className="topbar-heading">
          <h1 className="topbar-title">{current.label}</h1>
          <p className="topbar-desc">{current.description}</p>
        </div>
      </div>

      <div className="topbar-actions">
        {onToggleTheme && (
          <button
            type="button"
            className="btn btn-sm"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span className="hide-xs">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        )}
        <button type="button" className="library-pill" onClick={onOpenLibrary}>
          <Bookmark size={15} />
          <span className="hide-xs">Saved Matrices</span>
          <span className="nav-badge" style={{ background: 'rgba(139,92,246,0.35)', color: '#fff' }}>
            {savedCount}
          </span>
        </button>
      </div>
    </header>
  );
}

export function MobileBottomNav({ activeModule, onSelectModule, onOpenAllModules }) {
  const tabs = [
    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
    { id: 'add', label: 'Add', icon: Plus },
    { id: 'inverse', label: 'Inverse', icon: FlipHorizontal },
    { id: 'linear-solver', label: 'Solver', icon: Calculator },
  ];

  const isCustomActive = !tabs.some((t) => t.id === activeModule);

  return (
    <nav className="mobile-bottom-nav" aria-label="Quick Mobile Navigation">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeModule === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            className={`mobile-tab${active ? ' active' : ''}`}
            onClick={() => onSelectModule(tab.id)}
          >
            <Icon size={19} />
            <span>{tab.label}</span>
          </button>
        );
      })}
      <button
        type="button"
        className={`mobile-tab${isCustomActive ? ' active' : ''}`}
        onClick={onOpenAllModules}
      >
        <Menu size={19} />
        <span>All ({MODULE_DEFS.length})</span>
      </button>
    </nav>
  );
}

export function SavedLibraryDrawer({
  isOpen,
  onClose,
  savedMatrices,
  onDelete,
  onLoadIntoModule,
}) {
  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
        aria-label="Saved Matrices Library"
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Saved Matrices Library</h2>
            <p style={{ margin: '4px 0 0', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              Send any saved matrix directly to Matrix Creator or an operation.
            </p>
          </div>
          <button type="button" className="btn btn-sm" onClick={onClose} aria-label="Close drawer">
            <X size={16} />
          </button>
        </div>

        {savedMatrices.length === 0 ? (
          <div className="alert alert-info">
            No saved matrices yet. Create one in Matrix Creator or save any result matrix!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {savedMatrices.map((item) => (
              <div key={item.id} className="eigen-card">
                <div className="eigen-card-head">
                  <div>
                    <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      {item.grid.length} × {item.grid[0].length} matrix
                    </div>
                  </div>
                  <button
                    type="button"
                    className="btn btn-sm btn-ghost"
                    onClick={() => onDelete(item.id)}
                    title="Delete saved matrix"
                  >
                    <Trash2 size={15} color="#fb7185" />
                  </button>
                </div>

                <div
                  style={{
                    fontFamily: 'var(--font-mono)',
                    fontSize: '0.78rem',
                    color: 'var(--text-secondary)',
                    background: 'rgba(5, 8, 20, 0.7)',
                    padding: '8px 10px',
                    borderRadius: 9,
                    overflowX: 'auto',
                    marginBottom: 10,
                  }}
                >
                  {item.grid.map((row, r) => (
                    <div key={r}>[ {row.join('  ')} ]</div>
                  ))}
                </div>

                <div className="chip-row">
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'creator');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Creator
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'add');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Add
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'subtract');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Subtract
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'multiply');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Multiply
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'transpose');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Transpose
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'inverse');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Inverse
                  </button>
                  <button
                    type="button"
                    className="chip"
                    onClick={() => {
                      onLoadIntoModule(item.grid, 'linear-solver');
                      onClose();
                    }}
                  >
                    <ArrowUpRight size={12} /> Solver
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
