import React, { useMemo, useState } from 'react';
import { Car, Users, TrendingUp, Package, Info, AlertCircle } from 'lucide-react';
import { multiplyMatrices, formatNumber } from '../engine/matrixMath';
import { solveLinearSystem } from '../engine/linearSolver';

export default function RealWorldSimulatorModule() {
  const [scenario, setScenario] = useState('traffic'); // 'traffic' | 'social' | 'population' | 'resources'

  // 1. Traffic Network: 4-junction inflows (cars/hr)
  const [inflows, setInflows] = useState(['120', '80', '90', '110']);

  // 2. Social Network: 4×4 symmetric adjacency matrix
  const [socialAdj, setSocialAdj] = useState([
    [0, 1, 1, 0],
    [1, 0, 1, 1],
    [1, 1, 0, 1],
    [0, 1, 1, 0],
  ]);

  // 3. Population Movement (Markov 2-region: City vs Suburbs)
  const [stayCity, setStayCity] = useState(0.85);
  const [staySuburb, setStaySuburb] = useState(0.9);
  const [initCity, setInitCity] = useState(600);
  const [initSuburb, setInitSuburb] = useState(400);
  const [years, setYears] = useState(5);

  // 4. Resource Distribution: 2 Factories × 3 Materials, and unit prices
  const [demandMatrix, setDemandMatrix] = useState([
    ['10', '20', '15'],
    ['14', '12', '25'],
  ]);
  const [unitCosts, setUnitCosts] = useState(['50', '30', '20']);

  // Traffic network solver: conservation at 4 intersections
  // f1 - f4 = in1, f2 - f1 = in2, f3 - f2 = in3, f4 - f3 = in4 (or balanced grid with outflow)
  // Let's model a realistic 4-node network with outflows:
  // A: x1 + x4 = b1, B: x1 - x2 = b2, C: x2 - x3 = b3, D: x3 + x4 = b4 -> unique/consistent!
  // Better: standard 4-intersection flow where f4 is exit to highway:
  // At J1: x1 + x4 = in1; J2: x1 - x2 = in2 - 60; J3: x2 - x3 = in3 - 80; J4: x3 + x4 = in4
  // Let's make an invertible 4-branch street balance model:
  // [1, 0, 0, 1; -1, 1, 0, 0; 0, -1, 1, 0; 0, 0, 1, -1]
  // Wait det([1,0,0,1; -1,1,0,0; 0,-1,1,0; 0,0,1,-1]) = -2 (always unique!)
  const trafficResult = useMemo(() => {
    const nums = inflows.map((v) => Number(v));
    if (nums.some((n) => !Number.isFinite(n))) {
      return { ok: false, error: 'Enter valid numbers for all 4 junction traffic values.' };
    }
    const A = [
      [1, 0, 0, 1],
      [-1, 1, 0, 0],
      [0, -1, 1, 0],
      [0, 0, 1, -1],
    ];
    return solveLinearSystem(A, nums, 'gauss-jordan');
  }, [inflows]);

  // Social network A^2 = 2-step mutual connections
  const socialPaths = useMemo(() => {
    const prod = multiplyMatrices(socialAdj, socialAdj);
    const names = ['Aarav', 'Bina', 'Chirag', 'Diya'];
    const degrees = socialAdj.map((row, idx) => ({
      name: names[idx],
      direct: row.reduce((s, v) => s + v, 0),
      twoStep: prod.ok ? prod.result[idx].reduce((s, v, c) => (c !== idx ? s + v : s), 0) : 0,
    }));
    return { names, a2: prod.ok ? prod.result : [], degrees };
  }, [socialAdj]);

  // Population Markov T^k * p0
  const popHistory = useMemo(() => {
    const T = [
      [stayCity, 1 - staySuburb],
      [1 - stayCity, staySuburb],
    ];
    let vec = [[initCity], [initSuburb]];
    const series = [{ year: 0, city: initCity, suburb: initSuburb }];
    for (let yr = 1; yr <= years; yr++) {
      const next = multiplyMatrices(T, vec);
      vec = next.result;
      series.push({
        year: yr,
        city: Math.round(vec[0][0]),
        suburb: Math.round(vec[1][0]),
      });
    }
    return { T, series };
  }, [stayCity, staySuburb, initCity, initSuburb, years]);

  // Resource distribution cost = DemandMatrix * UnitCosts
  const resourceTotals = useMemo(() => {
    const D = demandMatrix.map((r) => r.map((v) => Number(v) || 0));
    const C = unitCosts.map((v) => [Number(v) || 0]);
    const prod = multiplyMatrices(D, C);
    return prod.ok ? prod.result.map((r) => r[0]) : [0, 0];
  }, [demandMatrix, unitCosts]);

  return (
    <div>
      <div className="compat-banner">
        <div className="segmented" role="tablist" aria-label="Simulation scenario">
          {[
            { id: 'traffic', label: 'Traffic Network', icon: Car },
            { id: 'social', label: 'Social Network', icon: Users },
            { id: 'population', label: 'Population Shift', icon: TrendingUp },
            { id: 'resources', label: 'Resource Cost', icon: Package },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={scenario === tab.id}
                className={scenario === tab.id ? 'active' : ''}
                onClick={() => setScenario(tab.id)}
              >
                <Icon size={14} style={{ marginRight: 5, verticalAlign: '-2px' }} />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {scenario === 'traffic' && (
        <div className="module-grid">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              4-Intersection Traffic Flow Inputs (cars/hr)
            </h3>
            <p className="panel-subtitle" style={{ marginBottom: 14 }}>
              Adjust traffic entering/leaving each junction to solve for street flows f₁, f₂, f₃, f₄.
            </p>
            <div className="stat-grid" style={{ marginBottom: 12 }}>
              {inflows.map((val, idx) => (
                <label key={idx} className="stat-card" style={{ display: 'block' }}>
                  <div className="stat-label">Junction {idx + 1} Net Flow</div>
                  <input
                    type="number"
                    className="text-input mono-input"
                    style={{ width: '100%', marginTop: 6 }}
                    value={val}
                    onChange={(e) => {
                      const next = e.target.value;
                      setInflows((prev) => prev.map((p, i) => (i === idx ? next : p)));
                    }}
                  />
                </label>
              ))}
            </div>
            <div className="alert alert-info">
              <Info size={17} style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                Traffic conservation writes each junction as a row in <code>A · f = b</code> and solves
                all 4 street flow rates simultaneously!
              </div>
            </div>
          </div>

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Computed Road Segment Flows
            </h3>
            {!trafficResult.ok ? (
              <div className="alert alert-error">
                <AlertCircle size={17} /> <div>{trafficResult.error}</div>
              </div>
            ) : (
              <div className="stat-grid">
                {trafficResult.solutionVector.map((flow, idx) => (
                  <div key={idx} className="stat-card">
                    <div className="stat-label">Road Segment f{idx + 1}</div>
                    <div className="stat-value cyan">{formatNumber(flow, 1)} cars/hr</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {scenario === 'social' && (
        <div className="module-grid">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 8 }}>
              Friendship Adjacency Matrix (A)
            </h3>
            <p className="panel-subtitle" style={{ marginBottom: 12 }}>
              Click any cell (off-diagonal) to toggle a friendship (1 = connected, 0 = not connected).
            </p>
            <div className="matrix-scroll">
              <div
                className="matrix-grid"
                style={{ gridTemplateColumns: 'repeat(5, minmax(56px, auto))' }}
              >
                <div />
                {socialPaths.names.map((n) => (
                  <div key={n} style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--cyan-400)' }}>
                    {n}
                  </div>
                ))}
                {socialAdj.map((row, r) => (
                  <React.Fragment key={r}>
                    <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.75rem', fontWeight: 700, color: 'var(--purple-400)' }}>
                      {socialPaths.names[r]}
                    </div>
                    {row.map((val, c) => (
                      <button
                        key={`${r}-${c}`}
                        type="button"
                        disabled={r === c}
                        onClick={() => {
                          setSocialAdj((prev) =>
                            prev.map((pr, ri) =>
                              pr.map((pc, ci) => {
                                if ((ri === r && ci === c) || (ri === c && ci === r)) {
                                  return val === 1 ? 0 : 1;
                                }
                                return pc;
                              })
                            )
                          );
                        }}
                        className={`matrix-cell-display ${r !== c ? 'interactive' : ''}`}
                        style={{
                          minWidth: 50,
                          padding: 8,
                          background: val === 1 ? 'rgba(34, 211, 238, 0.2)' : undefined,
                          borderColor: val === 1 ? 'var(--cyan-400)' : undefined,
                        }}
                      >
                        {val}
                      </button>
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              2-Step Friend Paths (A² = A × A)
            </h3>
            <p className="panel-subtitle" style={{ marginBottom: 12 }}>
              Squaring the adjacency matrix reveals how many mutual friends connect any two people!
            </p>
            <div className="steps-list">
              {socialPaths.degrees.map((d) => (
                <div key={d.name} className="step-row">
                  <span className="step-num">{d.name[0]}</span>
                  <span>
                    <strong>{d.name}</strong>: {d.direct} direct friend(s) •{' '}
                    <strong style={{ color: 'var(--cyan-400)' }}>{d.twoStep}</strong> two-step
                    connection paths
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {scenario === 'population' && (
        <div className="module-grid">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              City ↔ Suburbs Migration (Markov Matrix)
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <label style={{ fontSize: '0.82rem' }}>
                Stay in City Rate: <strong>{Math.round(stayCity * 100)}%</strong> (Move to Suburbs:{' '}
                {Math.round((1 - stayCity) * 100)}%)
                <input type="range" min="0.5" max="0.98" step="0.01" value={stayCity} onChange={(e) => setStayCity(Number(e.target.value))} style={{ width: '100%' }} />
              </label>
              <label style={{ fontSize: '0.82rem' }}>
                Stay in Suburbs Rate: <strong>{Math.round(staySuburb * 100)}%</strong> (Move to City:{' '}
                {Math.round((1 - staySuburb) * 100)}%)
                <input type="range" min="0.5" max="0.98" step="0.01" value={staySuburb} onChange={(e) => setStaySuburb(Number(e.target.value))} style={{ width: '100%' }} />
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                <label className="dim-picker">
                  <span>Initial City</span>
                  <input type="number" className="text-input mono-input" style={{ width: 85 }} value={initCity} onChange={(e) => setInitCity(Number(e.target.value) || 0)} />
                </label>
                <label className="dim-picker">
                  <span>Initial Suburb</span>
                  <input type="number" className="text-input mono-input" style={{ width: 85 }} value={initSuburb} onChange={(e) => setInitSuburb(Number(e.target.value) || 0)} />
                </label>
              </div>
              <label style={{ fontSize: '0.82rem' }}>
                Projection Horizon: <strong>{years} years</strong>
                <input type="range" min="1" max="10" value={years} onChange={(e) => setYears(Number(e.target.value))} style={{ width: '100%' }} />
              </label>
            </div>
          </div>

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Projected Population Over {years} Years (Tᵏ · p₀)
            </h3>
            <div className="steps-list">
              {popHistory.series.map((pt) => (
                <div key={pt.year} className="step-row">
                  <span className="step-num">Y{pt.year}</span>
                  <span>
                    City: <strong style={{ color: 'var(--cyan-400)' }}>{pt.city}</strong> | Suburbs:{' '}
                    <strong style={{ color: 'var(--purple-400)' }}>{pt.suburb}</strong>
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {scenario === 'resources' && (
        <div className="module-grid">
          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Factory Material Needs × Unit Costs
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 12 }}>
              {demandMatrix.map((row, r) => (
                <div key={r} className="chip-row">
                  <span style={{ fontSize: '0.8rem', fontWeight: 700, minWidth: 74 }}>
                    Factory {r + 1}:
                  </span>
                  {['Steel', 'Wood', 'Glass'].map((mat, c) => (
                    <label key={mat} className="dim-picker">
                      <span>{mat}</span>
                      <input
                        type="number"
                        className="text-input mono-input"
                        style={{ width: 62, minHeight: 34 }}
                        value={row[c]}
                        onChange={(e) => {
                          const v = e.target.value;
                          setDemandMatrix((prev) =>
                            prev.map((pr, ri) => (ri === r ? pr.map((pc, ci) => (ci === c ? v : pc)) : pr))
                          );
                        }}
                      />
                    </label>
                  ))}
                </div>
              ))}
            </div>

            <div className="chip-row">
              <span style={{ fontSize: '0.8rem', fontWeight: 700 }}>Unit Prices:</span>
              {['Steel', 'Wood', 'Glass'].map((mat, idx) => (
                <label key={mat} className="dim-picker">
                  <span>{mat}</span>
                  <input
                    type="number"
                    className="text-input mono-input"
                    style={{ width: 64, minHeight: 34 }}
                    value={unitCosts[idx]}
                    onChange={(e) => {
                      const v = e.target.value;
                      setUnitCosts((prev) => prev.map((p, i) => (i === idx ? v : p)));
                    }}
                  />
                </label>
              ))}
            </div>
          </div>

          <div className="panel">
            <h3 className="panel-title" style={{ marginBottom: 10 }}>
              Total Cost Matrix (D × C)
            </h3>
            <div className="stat-grid">
              <div className="stat-card">
                <div className="stat-label">Factory 1 Total Cost</div>
                <div className="stat-value cyan">{formatNumber(resourceTotals[0], 2)}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Factory 2 Total Cost</div>
                <div className="stat-value purple">{formatNumber(resourceTotals[1], 2)}</div>
              </div>
              <div className="stat-card">
                <div className="stat-label">Combined Budget</div>
                <div className="stat-value emerald">
                  {formatNumber(resourceTotals[0] + resourceTotals[1], 2)}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
