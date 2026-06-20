// ============================================================
// A* Path Planning Algorithm — implemented from scratch
// Uses Manhattan distance as the heuristic (admissible for
// grid-based movement with no diagonal moves).
// ============================================================

import type { GridNode, PathResult } from '../types';

const GRID_SIZE = 20;

// ── Heuristic ──────────────────────────────────────────────
// Manhattan distance: |Δrow| + |Δcol|
// This is admissible (never overestimates) for 4-directional
// movement on a uniform-cost grid.
function heuristic(
  ar: number, ac: number,
  br: number, bc: number
): number {
  return Math.abs(ar - br) + Math.abs(ac - bc);
}

// ── Neighbour enumeration ──────────────────────────────────
// We allow 4-directional movement: Up, Down, Left, Right.
function getNeighbours(
  node: GridNode,
  grid: boolean[][]          // true = passable
): [number, number][] {
  const dirs: [number, number][] = [
    [-1, 0], [1, 0], [0, -1], [0, 1],
  ];
  return dirs
    .map(([dr, dc]) => [node.row + dr, node.col + dc] as [number, number])
    .filter(([r, c]) =>
      r >= 0 && r < GRID_SIZE &&
      c >= 0 && c < GRID_SIZE &&
      grid[r][c]
    );
}

// ── Path reconstruction ────────────────────────────────────
// Walk parent pointers from goal back to start, then reverse.
function reconstructPath(node: GridNode): [number, number][] {
  const path: [number, number][] = [];
  let current: GridNode | null = node;
  while (current !== null) {
    path.unshift([current.row, current.col]);
    current = current.parent;
  }
  return path;
}

// ── Main A* function ───────────────────────────────────────
export function astar(
  startRow: number,
  startCol: number,
  endRow: number,
  endCol: number,
  obstacles: Set<string>   // "row,col" strings
): PathResult {
  const t0 = performance.now();

  // Build a passability map (true = no obstacle)
  const grid: boolean[][] = Array.from({ length: GRID_SIZE }, (_, r) =>
    Array.from({ length: GRID_SIZE }, (_, c) => !obstacles.has(`${r},${c}`))
  );

  // The start and end cells must always be passable
  grid[startRow][startCol] = true;
  grid[endRow][endCol]     = true;

  // ── Open set: nodes we've discovered but not yet expanded ──
  // We use a simple array here and find the minimum f manually.
  // For large grids a binary heap would be faster, but 20×20 is fine.
  const openSet: GridNode[] = [];

  // ── Closed set: cells we've already expanded ──────────────
  const closedSet = new Set<string>();

  // ── Visited list for visualization ────────────────────────
  const visited: [number, number][] = [];

  // ── g-score map: best known cost from start to each cell ──
  const gScore: Map<string, number> = new Map();

  const startNode: GridNode = {
    row: startRow,
    col: startCol,
    g: 0,
    h: heuristic(startRow, startCol, endRow, endCol),
    f: 0,
    parent: null,
  };
  startNode.f = startNode.g + startNode.h;

  openSet.push(startNode);
  gScore.set(`${startRow},${startCol}`, 0);

  while (openSet.length > 0) {
    // ── Pick the node with the lowest f score ──────────────
    let lowestIdx = 0;
    for (let i = 1; i < openSet.length; i++) {
      if (openSet[i].f < openSet[lowestIdx].f) {
        lowestIdx = i;
      }
    }
    const current = openSet.splice(lowestIdx, 1)[0];
    const currentKey = `${current.row},${current.col}`;

    // ── Skip if already processed ─────────────────────────
    if (closedSet.has(currentKey)) continue;
    closedSet.add(currentKey);
    visited.push([current.row, current.col]);

    // ── Goal check ────────────────────────────────────────
    if (current.row === endRow && current.col === endCol) {
      const path = reconstructPath(current);
      return {
        path,
        visited,
        found: true,
        executionTime: performance.now() - t0,
        nodesExplored: visited.length,
      };
    }

    // ── Expand neighbours ─────────────────────────────────
    for (const [nr, nc] of getNeighbours(current, grid)) {
      const neighbourKey = `${nr},${nc}`;
      if (closedSet.has(neighbourKey)) continue;

      // Each step costs 1 (uniform grid)
      const tentativeG = current.g + 1;
      const knownG = gScore.get(neighbourKey) ?? Infinity;

      if (tentativeG < knownG) {
        // This path to the neighbour is better than any we've seen
        gScore.set(neighbourKey, tentativeG);
        const h = heuristic(nr, nc, endRow, endCol);
        const neighbour: GridNode = {
          row: nr,
          col: nc,
          g: tentativeG,
          h,
          f: tentativeG + h,
          parent: current,
        };
        openSet.push(neighbour);
      }
    }
  }

  // ── No path found ─────────────────────────────────────────
  return {
    path: [],
    visited,
    found: false,
    executionTime: performance.now() - t0,
    nodesExplored: visited.length,
  };
}
