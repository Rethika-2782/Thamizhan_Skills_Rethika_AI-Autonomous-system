import React, { useCallback } from 'react';
import Cell from './Cell';
import type { CellType, ToolMode } from '../types';

const GRID_SIZE = 20;

interface GridProps {
  grid: CellType[][];
  vehiclePos: [number, number] | null;
  toolMode: ToolMode;
  onCellClick: (row: number, col: number) => void;
  onCellDrag: (row: number, col: number) => void;
}

const Grid: React.FC<GridProps> = ({
  grid, vehiclePos, toolMode, onCellClick, onCellDrag,
}) => {
  const [isDragging, setIsDragging] = React.useState(false);

  const handleMouseDown = useCallback(
    (row: number, col: number) => {
      setIsDragging(true);
      onCellClick(row, col);
    },
    [onCellClick]
  );

  const handleMouseEnter = useCallback(
    (row: number, col: number) => {
      if (isDragging) onCellDrag(row, col);
    },
    [isDragging, onCellDrag]
  );

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
  }, []);

  React.useEffect(() => {
    window.addEventListener('mouseup', handleMouseUp);
    return () => window.removeEventListener('mouseup', handleMouseUp);
  }, [handleMouseUp]);

  const cursorMap: Record<ToolMode, string> = {
    start:    'cursor-crosshair',
    end:      'cursor-crosshair',
    obstacle: 'cursor-cell',
    erase:    'cursor-not-allowed',
  };

  return (
    <div className="relative">
      {/* Grid border glow */}
      <div className="p-[1px] rounded-lg"
        style={{ background: 'linear-gradient(135deg, #00d4ff33, #00ff8833, #ff336633)' }}>
        <div
          className={`
            grid bg-[#0a0e1a] rounded-lg overflow-hidden ${cursorMap[toolMode]}
          `}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
            gap: '1px',
            backgroundColor: '#1e2d4a',
          }}
        >
          {Array.from({ length: GRID_SIZE }, (_, row) =>
            Array.from({ length: GRID_SIZE }, (_, col) => {
              const isVehicle =
                vehiclePos !== null &&
                vehiclePos[0] === row &&
                vehiclePos[1] === col;

              return (
                <Cell
                  key={`${row}-${col}`}
                  row={row}
                  col={col}
                  type={grid[row][col]}
                  isVehicle={isVehicle}
                  onClick={handleMouseDown}
                  onMouseEnter={handleMouseEnter}
                />
              );
            })
          )}
        </div>
      </div>

      {/* Coordinates labels — subtle */}
      <div className="flex justify-between mt-1 px-1">
        <span className="text-[10px] text-[#2a4060] font-mono">0</span>
        <span className="text-[10px] text-[#2a4060] font-mono">col →</span>
        <span className="text-[10px] text-[#2a4060] font-mono">{GRID_SIZE - 1}</span>
      </div>
    </div>
  );
};

export default Grid;
