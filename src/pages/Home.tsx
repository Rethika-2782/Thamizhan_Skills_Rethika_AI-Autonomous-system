import React, { useState, useCallback, useRef } from 'react';
import Grid from '../components/Grid';
import ControlPanel from '../components/ControlPanel';
import StatsPanel from '../components/StatsPanel';
import Legend from '../components/Legend';
import { astar } from '../algorithms/astar';
import type {
  CellType, ToolMode, SimStats, SimulationStatus,
} from '../types';

const GRID_SIZE = 20;
const ANIMATION_SPEED_MS = 60; // ms between vehicle steps
const OBSTACLE_CHANCE = 0.28;  // density for random map

// ── Helpers ──────────────────────────────────────────────────
function makeEmptyGrid(): CellType[][] {
  return Array.from({ length: GRID_SIZE }, () =>
    Array<CellType>(GRID_SIZE).fill('empty')
  );
}

function cloneGrid(g: CellType[][]): CellType[][] {
  return g.map(row => [...row]);
}

function posKey(r: number, c: number) {
  return `${r},${c}`;
}

const defaultStats: SimStats = {
  pathFound: null,
  totalDistance: 0,
  nodesExplored: 0,
  executionTime: 0,
  status: 'Awaiting Command',
};

// ── Component ─────────────────────────────────────────────────
const Home: React.FC = () => {
  const [grid, setGrid] = useState<CellType[][]>(makeEmptyGrid);
  const [startPos, setStartPos] = useState<[number, number] | null>(null);
  const [endPos, setEndPos]     = useState<[number, number] | null>(null);
  const [obstacles, setObstacles] = useState<Set<string>>(new Set());
  const [path, setPath]           = useState<[number, number][]>([]);
  const [toolMode, setToolMode]   = useState<ToolMode>('start');
  const [vehiclePos, setVehiclePos] = useState<[number, number] | null>(null);
  const [simStatus, setSimStatus]   = useState<SimulationStatus>('idle');
  const [stats, setStats] = useState<SimStats>(defaultStats);
  const [alert, setAlert] = useState<string | null>(null);

  const animRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const simRunning = useRef(false);

  // ── Grid mutation helpers ─────────────────────────────────
  const applyCell = useCallback(
    (r: number, c: number, type: CellType, newGrid: CellType[][]) => {
      newGrid[r][c] = type;
    },
    []
  );

  const clearPathFromGrid = useCallback((g: CellType[][]): CellType[][] => {
    return g.map(row =>
      row.map(cell =>
        cell === 'visited' || cell === 'path' ? 'empty' : cell
      )
    );
  }, []);

  // ── Cell interaction ──────────────────────────────────────
  const handleCellInteraction = useCallback(
    (row: number, col: number) => {
      if (simStatus === 'running' || simStatus === 'recalculating') return;

      setGrid(prev => {
        const g = clearPathFromGrid(cloneGrid(prev));
        setPath([]);
        setStats(s => ({ ...s, pathFound: null }));
        setSimStatus('idle');
        setVehiclePos(null);

        const key = posKey(row, col);

        if (toolMode === 'start') {
          if (startPos) applyCell(startPos[0], startPos[1], 'empty', g);
          applyCell(row, col, 'start', g);
          setStartPos([row, col]);
          setObstacles(obs => { const s = new Set(obs); s.delete(key); return s; });
        } else if (toolMode === 'end') {
          if (endPos) applyCell(endPos[0], endPos[1], 'empty', g);
          applyCell(row, col, 'end', g);
          setEndPos([row, col]);
          setObstacles(obs => { const s = new Set(obs); s.delete(key); return s; });
        } else if (toolMode === 'obstacle') {
          if (g[row][col] === 'empty') {
            applyCell(row, col, 'obstacle', g);
            setObstacles(obs => new Set([...obs, key]));
          }
        } else if (toolMode === 'erase') {
          const current = g[row][col];
          if (current === 'obstacle') {
            applyCell(row, col, 'empty', g);
            setObstacles(obs => { const s = new Set(obs); s.delete(key); return s; });
          } else if (current === 'start') {
            applyCell(row, col, 'empty', g);
            setStartPos(null);
          } else if (current === 'end') {
            applyCell(row, col, 'empty', g);
            setEndPos(null);
          }
        }

        return g;
      });
    },
    [toolMode, startPos, endPos, simStatus, clearPathFromGrid, applyCell]
  );

  // ── Find Path ─────────────────────────────────────────────
  const handleFindPath = useCallback(() => {
    if (!startPos || !endPos) return;
    setSimStatus('planning');
    setVehiclePos(null);

    // Small timeout so the UI can update to "planning" state before heavy compute
    setTimeout(() => {
      const result = astar(
        startPos[0], startPos[1],
        endPos[0],   endPos[1],
        obstacles
      );

      setStats({
        pathFound:     result.found,
        totalDistance: result.path.length - 1,
        nodesExplored: result.nodesExplored,
        executionTime: result.executionTime,
        status: result.found ? 'Path computed' : 'No path available',
      });

      setGrid(prev => {
        const g = clearPathFromGrid(cloneGrid(prev));
        // Paint visited nodes
        for (const [r, c] of result.visited) {
          if (g[r][c] === 'empty') g[r][c] = 'visited';
        }
        // Paint final path over visited
        for (const [r, c] of result.path) {
          if (g[r][c] !== 'start' && g[r][c] !== 'end') g[r][c] = 'path';
        }
        return g;
      });

      setPath(result.path);
      setSimStatus(result.found ? 'idle' : 'no_path');
      setAlert(result.found ? null : 'No valid route found — try removing some obstacles.');
    }, 30);
  }, [startPos, endPos, obstacles, clearPathFromGrid]);

  // ── Simulation ────────────────────────────────────────────
  const stopSim = useCallback(() => {
    simRunning.current = false;
    if (animRef.current) clearTimeout(animRef.current);
  }, []);

  const runSimulation = useCallback(
    (pathToFollow: [number, number][], currentObstacles: Set<string>) => {
      let stepIdx = 0;
      simRunning.current = true;

      // Dynamic obstacle — inject one random obstacle mid-route
      const dynamicObstacleInjected = { done: false };
      const injectAt = Math.floor(pathToFollow.length * 0.4); // ~40% into journey

      const step = () => {
        if (!simRunning.current) return;
        if (stepIdx >= pathToFollow.length) {
          setSimStatus('arrived');
          setVehiclePos(null);
          setAlert(null);
          simRunning.current = false;
          return;
        }

        const [vr, vc] = pathToFollow[stepIdx];
        setVehiclePos([vr, vc]);

        // Inject a dynamic obstacle once
        if (
          stepIdx === injectAt &&
          !dynamicObstacleInjected.done &&
          pathToFollow.length > injectAt + 2
        ) {
          dynamicObstacleInjected.done = true;

          // Pick a cell just ahead on the path to block
          const blockStep = Math.min(stepIdx + 2, pathToFollow.length - 2);
          const [br, bc] = pathToFollow[blockStep];

          // Don't block start or end
          if (br !== endPos![0] || bc !== endPos![1]) {
            const blockKey = posKey(br, bc);
            const newObs = new Set([...currentObstacles, blockKey]);

            setObstacles(newObs);
            setGrid(prev => {
              const g = cloneGrid(prev);
              if (g[br][bc] !== 'start' && g[br][bc] !== 'end') {
                g[br][bc] = 'obstacle';
              }
              return g;
            });

            setSimStatus('recalculating');
            setAlert('⚠ Obstacle Detected — Recalculating Route');

            // Recalculate from current vehicle position
            setTimeout(() => {
              const recalc = astar(vr, vc, endPos![0], endPos![1], newObs);
              if (recalc.found) {
                setAlert(null);
                setGrid(prev2 => {
                  const g2 = clearPathFromGrid(cloneGrid(prev2));
                  for (const [r, c] of recalc.visited) {
                    if (g2[r][c] === 'empty') g2[r][c] = 'visited';
                  }
                  for (const [r, c] of recalc.path) {
                    if (g2[r][c] !== 'start' && g2[r][c] !== 'end') g2[r][c] = 'path';
                  }
                  return g2;
                });
                setSimStatus('running');
                // Restart sim on new path
                stopSim();
                runSimulation(recalc.path, newObs);
              } else {
                setSimStatus('no_path');
                setAlert('Route blocked — no alternative path found.');
                simRunning.current = false;
              }
            }, 800);

            return; // pause stepping until recalc done
          }
        }

        stepIdx++;
        animRef.current = setTimeout(step, ANIMATION_SPEED_MS);
      };

      setSimStatus('running');
      step();
    },
    [endPos, clearPathFromGrid, stopSim]
  );

  const handleRunSimulation = useCallback(() => {
    if (path.length === 0 || !endPos) return;
    stopSim();
    setAlert(null);
    runSimulation(path, obstacles);
  }, [path, obstacles, endPos, runSimulation, stopSim]);

  // ── Random obstacles ──────────────────────────────────────
  const handleRandomObstacles = useCallback(() => {
    stopSim();
    const newGrid = makeEmptyGrid();
    const newObs = new Set<string>();

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (Math.random() < OBSTACLE_CHANCE) {
          newGrid[r][c] = 'obstacle';
          newObs.add(posKey(r, c));
        }
      }
    }

    // Re-apply start/end on top
    if (startPos) {
      const [sr, sc] = startPos;
      newGrid[sr][sc] = 'start';
      newObs.delete(posKey(sr, sc));
    }
    if (endPos) {
      const [er, ec] = endPos;
      newGrid[er][ec] = 'end';
      newObs.delete(posKey(er, ec));
    }

    setGrid(newGrid);
    setObstacles(newObs);
    setPath([]);
    setVehiclePos(null);
    setSimStatus('idle');
    setAlert(null);
    setStats(defaultStats);
  }, [startPos, endPos, stopSim]);

  // ── Clear grid ────────────────────────────────────────────
  const handleClearGrid = useCallback(() => {
    stopSim();
    setGrid(makeEmptyGrid());
    setStartPos(null);
    setEndPos(null);
    setObstacles(new Set());
    setPath([]);
    setVehiclePos(null);
    setSimStatus('idle');
    setAlert(null);
    setStats(defaultStats);
  }, [stopSim]);

  // ── Clear only path ───────────────────────────────────────
  const handleClearPath = useCallback(() => {
    stopSim();
    setGrid(prev => clearPathFromGrid(cloneGrid(prev)));
    setPath([]);
    setVehiclePos(null);
    setSimStatus('idle');
    setAlert(null);
    setStats(defaultStats);
  }, [clearPathFromGrid, stopSim]);

  // ── Render ────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen text-white"
      style={{ background: 'linear-gradient(135deg, #050810 0%, #0a0e1a 50%, #050d14 100%)' }}
    >
      {/* ── Header ── */}
      <header className="border-b border-[#1e2d4a] px-6 py-4"
        style={{ background: 'rgba(5,8,16,0.9)', backdropFilter: 'blur(12px)' }}>
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            {/* Logo mark */}
            <div className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #00d4ff33, #00ff8833)' , border: '1px solid #00d4ff44' }}>
              <span className="text-[#00d4ff] text-sm font-mono font-bold">A*</span>
            </div>
            <div>
              <h1 className="font-mono font-semibold text-[#c8dde8] text-sm tracking-wide">
                AI-Based Autonomous Path Planning System
              </h1>
              <p className="text-[10px] text-[#3a5a7a] font-mono tracking-widest uppercase">
                A* Algorithm · Real-time Simulation · Dynamic Obstacle Avoidance
              </p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-1.5 h-1.5 rounded-full bg-[#00ff88] animate-pulse" />
              <span className="text-[10px] font-mono text-[#5a7a9a] uppercase tracking-wider">System Online</span>
            </div>
            <div className="text-[10px] font-mono text-[#2a4060] border border-[#1e2d4a] rounded px-2 py-1">
              v1.0.0
            </div>
          </div>
        </div>
      </header>

      {/* ── Main layout ── */}
      <main className="max-w-7xl mx-auto px-6 py-6 grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6">

        {/* ── Left: Grid + controls ── */}
        <div className="flex flex-col gap-4">
          {/* Grid panel */}
          <div
            className="rounded-xl border border-[#1e2d4a] p-5"
            style={{ background: 'rgba(13,20,36,0.8)', backdropFilter: 'blur(12px)' }}
          >
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xs font-mono uppercase tracking-widest text-[#5a7a9a]">
                Navigation Grid — 20×20
              </h2>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono text-[#3a5a7a]">Tool:</span>
                <span className="text-[10px] font-mono text-[#00d4ff] uppercase border border-[#00d4ff33] rounded px-2 py-0.5">
                  {toolMode === 'obstacle' ? 'Add Obstacles' :
                   toolMode === 'erase'    ? 'Erase' :
                   toolMode === 'start'    ? 'Set Start' : 'Set Destination'}
                </span>
              </div>
            </div>

            <Grid
              grid={grid}
              vehiclePos={vehiclePos}
              toolMode={toolMode}
              onCellClick={handleCellInteraction}
              onCellDrag={handleCellInteraction}
            />

            <div className="mt-4">
              <Legend />
            </div>
          </div>

          {/* Control panel */}
          <ControlPanel
            toolMode={toolMode}
            simStatus={simStatus}
            hasStart={startPos !== null}
            hasEnd={endPos !== null}
            hasPath={path.length > 0}
            onSetTool={setToolMode}
            onFindPath={handleFindPath}
            onRunSimulation={handleRunSimulation}
            onRandomObstacles={handleRandomObstacles}
            onClearGrid={handleClearGrid}
            onClearPath={handleClearPath}
          />
        </div>

        {/* ── Right: Stats ── */}
        <div>
          <StatsPanel
            stats={stats}
            simStatus={simStatus}
            alert={alert}
          />
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="border-t border-[#1e2d4a] px-6 py-3 mt-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <p className="text-[10px] font-mono text-[#2a4060]">
            Autonomous Systems Internship Project · A* Pathfinding Prototype
          </p>
          <p className="text-[10px] font-mono text-[#2a4060]">
            React · TypeScript · Tailwind CSS
          </p>
        </div>
      </footer>
    </div>
  );
};

export default Home;
