import React from 'react';
import type { CellType } from '../types';

interface CellProps {
  row: number;
  col: number;
  type: CellType;
  isVehicle: boolean;
  onClick: (row: number, col: number) => void;
  onMouseEnter: (row: number, col: number) => void;
}

const cellStyles: Record<CellType, string> = {
  empty:    'bg-[#0d1424] hover:bg-[#1a2640] border-[#1e2d4a]',
  start:    'bg-[#00ff88] border-[#00ff88] shadow-[0_0_8px_#00ff88]',
  end:      'bg-[#ff3366] border-[#ff3366] shadow-[0_0_8px_#ff3366]',
  obstacle: 'bg-[#1a2640] border-[#2a3a5a]',
  visited:  'bg-[#0a3d5c] border-[#0a4d7c]',
  path:     'bg-[#00d4ff] border-[#00d4ff] shadow-[0_0_6px_#00d4ff55]',
  vehicle:  'bg-[#ff6b35] border-[#ff6b35] shadow-[0_0_12px_#ff6b3599]',
};

const cellIcons: Partial<Record<CellType, string>> = {
  start:   'S',
  end:     'D',
  vehicle: '▲',
};

const Cell: React.FC<CellProps> = ({
  row, col, type, isVehicle, onClick, onMouseEnter,
}) => {
  const displayType: CellType = isVehicle ? 'vehicle' : type;

  return (
    <div
      className={`
        w-full aspect-square border transition-all duration-150 cursor-pointer
        flex items-center justify-center select-none
        ${cellStyles[displayType]}
        ${displayType === 'vehicle' ? 'z-10 relative animate-pulse' : ''}
      `}
      style={{ fontSize: '10px' }}
      onClick={() => onClick(row, col)}
      onMouseEnter={() => onMouseEnter(row, col)}
    >
      {isVehicle ? (
        <span className="text-white font-bold" style={{ fontSize: '11px' }}>▲</span>
      ) : cellIcons[type] ? (
        <span className={`font-bold ${type === 'start' ? 'text-[#001a0d]' : type === 'end' ? 'text-white' : 'text-white'}`}
          style={{ fontSize: type === 'start' || type === 'end' ? '9px' : '10px' }}>
          {cellIcons[type]}
        </span>
      ) : null}
    </div>
  );
};

export default Cell;
