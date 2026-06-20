import React from 'react';

const items = [
  { color: '#00ff88', label: 'Start', shadow: '0 0 6px #00ff88' },
  { color: '#ff3366', label: 'Destination', shadow: '0 0 6px #ff3366' },
  { color: '#1a2640', label: 'Obstacle', shadow: 'none', border: '#2a3a5a' },
  { color: '#0a3d5c', label: 'Explored', shadow: 'none', border: '#0a4d7c' },
  { color: '#00d4ff', label: 'Path', shadow: '0 0 6px #00d4ff55' },
  { color: '#ff6b35', label: 'Vehicle', shadow: '0 0 8px #ff6b3599' },
];

const Legend: React.FC = () => (
  <div className="flex flex-wrap gap-x-4 gap-y-2">
    {items.map(({ color, label, shadow, border }) => (
      <div key={label} className="flex items-center gap-1.5">
        <div
          className="w-3.5 h-3.5 rounded-sm border"
          style={{
            backgroundColor: color,
            boxShadow: shadow,
            borderColor: border ?? color,
          }}
        />
        <span className="text-[11px] text-[#8aaabb] font-mono">{label}</span>
      </div>
    ))}
  </div>
);

export default Legend;
