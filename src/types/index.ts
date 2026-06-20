// ============================================================
// Core type definitions for the Autonomous Path Planning System
// ============================================================

export type CellType =
  | 'empty'
  | 'start'
  | 'end'
  | 'obstacle'
  | 'visited'
  | 'path'
  | 'vehicle';

export interface Cell {
  row: number;
  col: number;
  type: CellType;
}

export interface GridNode {
  row: number;
  col: number;
  g: number;       // Cost from start to this node
  h: number;       // Heuristic cost from this node to end
  f: number;       // Total cost: f = g + h
  parent: GridNode | null;
}

export type ToolMode = 'start' | 'end' | 'obstacle' | 'erase';

export interface PathResult {
  path: [number, number][];
  visited: [number, number][];
  found: boolean;
  executionTime: number;
  nodesExplored: number;
}

export interface SimStats {
  pathFound: boolean | null;
  totalDistance: number;
  nodesExplored: number;
  executionTime: number;
  status: string;
}

export type SimulationStatus =
  | 'idle'
  | 'planning'
  | 'running'
  | 'recalculating'
  | 'arrived'
  | 'no_path';
