import React from 'react';
import type { ToolMode, SimulationStatus } from '../types';

interface ControlPanelProps {
  toolMode: ToolMode;
  simStatus: SimulationStatus;
  hasStart: boolean;
  hasEnd: boolean;
  hasPath: boolean;
  onSetTool: (mode: ToolMode) => void;
  onFindPath: () => void;
  onRunSimulation: () => void;
  onRandomObstacles: () => void;
  onClearGrid: () => void;
  onClearPath: () => void;
}

interface BtnProps {
  label: string;
  icon: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  variant?: 'default' | 'primary' | 'danger' | 'warning' | 'success';
}

const variantStyles: Record<NonNullable<BtnProps['variant']>, string> = {
  default: 'bg-[#0d1424] border-[#1e2d4a] text-[#8aaabb] hover:border-[#00d4ff55] hover:text-[#00d4ff]',
  primary: 'bg-[#001a2a] border-[#00d4ff44] text-[#00d4ff] hover:bg-[#002a3a] hover:border-[#00d4ff]',
  danger:  'bg-[#1a0010] border-[#ff336644] text-[#ff3366] hover:bg-[#2a0020] hover:border-[#ff3366]',
  warning: 'bg-[#1a1200] border-[#ffaa0044] text-[#ffaa00] hover:bg-[#2a1a00] hover:border-[#ffaa00]',
  success: 'bg-[#001a0d] border-[#00ff8844] text-[#00ff88] hover:bg-[#002a15] hover:border-[#00ff88]',
};

const Btn: React.FC<BtnProps> = ({
  label, icon, onClick, disabled, active, variant = 'default',
}) => (
  <button
    onClick={onClick}
    disabled={disabled}
    className={`
      flex items-center gap-2 px-3 py-2.5 rounded-lg border text-xs font-mono
      transition-all duration-150 select-none
      ${variantStyles[variant]}
      ${active ? 'ring-1 ring-[#00d4ff] brightness-125' : ''}
      ${disabled ? 'opacity-30 cursor-not-allowed' : 'cursor-pointer'}
    `}
  >
    <span className="text-base leading-none">{icon}</span>
    <span className="tracking-wide">{label}</span>
  </button>
);

const ControlPanel: React.FC<ControlPanelProps> = ({
  toolMode, simStatus,
  hasStart, hasEnd, hasPath,
  onSetTool, onFindPath, onRunSimulation,
  onRandomObstacles, onClearGrid, onClearPath,
}) => {
  const isRunning = simStatus === 'running' || simStatus === 'recalculating' || simStatus === 'planning';

  return (
    <div
      className="rounded-xl border border-[#1e2d4a] p-4"
      style={{ background: 'rgba(13,20,36,0.8)', backdropFilter: 'blur(12px)' }}
    >
      <h3 className="text-xs font-mono uppercase tracking-widest text-[#5a7a9a] mb-4">
        Control Panel
      </h3>

      {/* Placement tools */}
      <div className="mb-4">
        <p className="text-[10px] font-mono text-[#3a5a7a] uppercase tracking-wider mb-2">
          Placement Tools
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Btn icon="🟢" label="Set Start"
            onClick={() => onSetTool('start')}
            active={toolMode === 'start'}
            variant="success"
          />
          <Btn icon="🔴" label="Set Destination"
            onClick={() => onSetTool('end')}
            active={toolMode === 'end'}
            variant="danger"
          />
          <Btn icon="🟦" label="Add Obstacles"
            onClick={() => onSetTool('obstacle')}
            active={toolMode === 'obstacle'}
          />
          <Btn icon="🧹" label="Erase"
            onClick={() => onSetTool('erase')}
            active={toolMode === 'erase'}
          />
        </div>
      </div>

      {/* Path controls */}
      <div className="mb-4">
        <p className="text-[10px] font-mono text-[#3a5a7a] uppercase tracking-wider mb-2">
          Navigation
        </p>
        <div className="grid grid-cols-1 gap-2">
          <Btn icon="🔍" label="Find Path"
            onClick={onFindPath}
            disabled={!hasStart || !hasEnd || isRunning}
            variant="primary"
          />
          <Btn icon="🚗" label="Run Simulation"
            onClick={onRunSimulation}
            disabled={!hasPath || isRunning}
            variant="success"
          />
        </div>
      </div>

      {/* Utility controls */}
      <div>
        <p className="text-[10px] font-mono text-[#3a5a7a] uppercase tracking-wider mb-2">
          Grid Tools
        </p>
        <div className="grid grid-cols-2 gap-2">
          <Btn icon="🎲" label="Random Map"
            onClick={onRandomObstacles}
            disabled={isRunning}
            variant="warning"
          />
          <Btn icon="✖" label="Clear Path"
            onClick={onClearPath}
            disabled={!hasPath || isRunning}
          />
          <Btn icon="🗑" label="Clear All"
            onClick={onClearGrid}
            disabled={isRunning}
            variant="danger"
          />
        </div>
      </div>

      {/* Hint */}
      <div className="mt-4 rounded-lg bg-[#05090f] border border-[#1a2a3a] p-3">
        <p className="text-[10px] font-mono text-[#3a5a7a] leading-relaxed">
          💡 <strong className="text-[#5a7a9a]">Tip:</strong> Select a tool, then click or drag on the grid.
          During simulation, random obstacles trigger automatic route recalculation.
        </p>
      </div>
    </div>
  );
};

export default ControlPanel;
