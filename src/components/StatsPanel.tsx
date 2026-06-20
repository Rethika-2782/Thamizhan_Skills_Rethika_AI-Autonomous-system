import React from 'react';
import type { SimStats, SimulationStatus } from '../types';

interface StatsPanelProps {
  stats: SimStats;
  simStatus: SimulationStatus;
  alert: string | null;
}

const statusColors: Record<SimulationStatus, string> = {
  idle:          'text-[#5a7a9a]',
  planning:      'text-[#00d4ff]',
  running:       'text-[#00ff88]',
  recalculating: 'text-[#ffaa00]',
  arrived:       'text-[#00ff88]',
  no_path:       'text-[#ff3366]',
};

const statusLabels: Record<SimulationStatus, string> = {
  idle:          'Awaiting Command',
  planning:      'Computing Path…',
  running:       'Navigating',
  recalculating: 'Recalculating Route',
  arrived:       'Destination Reached',
  no_path:       'No Path Found',
};

const StatRow: React.FC<{ label: string; value: string; accent?: string }> = ({
  label, value, accent,
}) => (
  <div className="flex items-center justify-between py-2.5 border-b border-[#1e2d4a]">
    <span className="text-[#5a7a9a] text-xs font-mono uppercase tracking-wider">{label}</span>
    <span className={`font-mono text-sm font-semibold ${accent ?? 'text-[#c8dde8]'}`}>
      {value}
    </span>
  </div>
);

const StatsPanel: React.FC<StatsPanelProps> = ({ stats, simStatus, alert }) => {
  const pathFoundColor =
    stats.pathFound === null
      ? 'text-[#5a7a9a]'
      : stats.pathFound
      ? 'text-[#00ff88]'
      : 'text-[#ff3366]';

  return (
    <div className="flex flex-col gap-4">
      {/* System Status */}
      <div
        className="rounded-xl border border-[#1e2d4a] p-4"
        style={{ background: 'rgba(13,20,36,0.8)', backdropFilter: 'blur(12px)' }}
      >
        <div className="flex items-center gap-2 mb-4">
          <div
            className={`w-2 h-2 rounded-full ${simStatus === 'idle' ? 'bg-[#5a7a9a]' : 'bg-[#00ff88] animate-pulse'}`}
          />
          <h3 className="text-xs font-mono uppercase tracking-widest text-[#5a7a9a]">
            System Status
          </h3>
        </div>

        <div className={`text-base font-mono font-semibold ${statusColors[simStatus]}`}>
          {statusLabels[simStatus]}
        </div>

        {alert && (
          <div
            className="mt-3 rounded-lg border border-[#ffaa0044] bg-[#1a1000] px-3 py-2"
          >
            <p className="text-[#ffaa00] text-xs font-mono font-semibold">{alert}</p>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div
        className="rounded-xl border border-[#1e2d4a] p-4"
        style={{ background: 'rgba(13,20,36,0.8)', backdropFilter: 'blur(12px)' }}
      >
        <h3 className="text-xs font-mono uppercase tracking-widest text-[#5a7a9a] mb-3">
          Path Analytics
        </h3>

        <StatRow
          label="Path Found"
          value={stats.pathFound === null ? '—' : stats.pathFound ? 'YES' : 'NO'}
          accent={pathFoundColor}
        />
        <StatRow
          label="Total Distance"
          value={stats.totalDistance > 0 ? `${stats.totalDistance} steps` : '—'}
        />
        <StatRow
          label="Nodes Explored"
          value={stats.nodesExplored > 0 ? stats.nodesExplored.toString() : '—'}
        />
        <StatRow
          label="Execution Time"
          value={stats.executionTime > 0 ? `${stats.executionTime.toFixed(2)} ms` : '—'}
        />
      </div>

      {/* Algorithm Info */}
      <div
        className="rounded-xl border border-[#1e2d4a] p-4"
        style={{ background: 'rgba(13,20,36,0.8)', backdropFilter: 'blur(12px)' }}
      >
        <h3 className="text-xs font-mono uppercase tracking-widest text-[#5a7a9a] mb-3">
          Algorithm Details
        </h3>
        <div className="space-y-2">
          {[
            ['Algorithm',  'A* (A-Star)'],
            ['Heuristic',  'Manhattan Distance'],
            ['Movement',   '4-Directional'],
            ['Grid Size',  '20 × 20'],
          ].map(([k, v]) => (
            <div key={k} className="flex justify-between">
              <span className="text-[#3a5a7a] text-xs font-mono">{k}</span>
              <span className="text-[#7aaabb] text-xs font-mono">{v}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Mini graph — path efficiency */}
      {stats.nodesExplored > 0 && stats.totalDistance > 0 && (
        <div
          className="rounded-xl border border-[#1e2d4a] p-4"
          style={{ background: 'rgba(13,20,36,0.8)', backdropFilter: 'blur(12px)' }}
        >
          <h3 className="text-xs font-mono uppercase tracking-widest text-[#5a7a9a] mb-3">
            Efficiency
          </h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between mb-1">
                <span className="text-[#3a5a7a] text-xs font-mono">Path / Explored</span>
                <span className="text-[#00d4ff] text-xs font-mono">
                  {((stats.totalDistance / stats.nodesExplored) * 100).toFixed(0)}%
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#1e2d4a] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${Math.min(100, (stats.totalDistance / stats.nodesExplored) * 100)}%`,
                    background: 'linear-gradient(90deg, #00d4ff, #00ff88)',
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StatsPanel;
