# AI-Based Autonomous Path Planning System

> **Tamizhan Skills — AI Autonomous System Internship Project**
> **Author:** Rethika
> **Live Demo:** [https://spectacular-froyo-eaa023.netlify.app/](https://spectacular-froyo-eaa023.netlify.app/)

A web-based prototype simulating autonomous vehicle navigation using the **A\* (A-Star)** pathfinding algorithm. Built as part of the **Tamizhan Skills AI Autonomous System Internship** certification project.

---

## Features

- **Interactive 20×20 Grid** — place start, destination, and obstacles by clicking or dragging
- **A\* Algorithm** — implemented from scratch with Manhattan distance heuristic
- **Path Visualization** — see explored nodes and the final optimal path
- **Vehicle Simulation** — animated vehicle travels along the computed path
- **Dynamic Obstacle Avoidance** — mid-route obstacle injection triggers automatic recalculation
- **Statistics Dashboard** — execution time, nodes explored, path length, efficiency
- **Random Map Generator** — instant obstacle layouts for testing
- **Futuristic Dark UI** — glassmorphism, neon accents, monospace typography

---

## Tech Stack

| Tool | Purpose |
|------|---------|
| React 18 | UI framework |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| Vite | Build tool |

---

## Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Start dev server
npm run dev

# 3. Open browser
# http://localhost:5173
```

---

## How to Use

1. **Set Start** → click a cell to place the green start node
2. **Set Destination** → click a cell to place the red destination node
3. **Add Obstacles** → click/drag cells to draw walls
4. **Find Path** → runs A\* and visualises explored nodes + optimal path
5. **Run Simulation** → animates the vehicle along the path; a dynamic obstacle is injected mid-journey and the route is automatically recalculated
6. **Random Map** → generates a randomised obstacle layout instantly
7. **Clear All** → resets the grid

---

## Algorithm Details

```
A* uses:
  f(n) = g(n) + h(n)
  g(n) = cost from start to n (uniform = 1 per step)
  h(n) = Manhattan distance from n to goal
```

- **Open Set** — discovered but unexpanded nodes
- **Closed Set** — fully expanded nodes (skip revisits)
- **Neighbour Search** — 4-directional (Up/Down/Left/Right)
- **Path Reconstruction** — walk parent pointers from goal → start

---

## Project Structure

```
src/
├── algorithms/
│   └── astar.ts          # A* implementation with full comments
├── components/
│   ├── Cell.tsx           # Individual grid cell
│   ├── ControlPanel.tsx   # Tool buttons and actions
│   ├── Grid.tsx           # 20×20 grid with drag support
│   ├── Legend.tsx         # Color legend
│   └── StatsPanel.tsx     # Analytics dashboard
├── pages/
│   └── Home.tsx           # Main page with all state logic
├── types/
│   └── index.ts           # TypeScript interfaces
├── App.tsx
├── main.tsx
└── index.css
```

---

## Internship Project Notes

**Organization:** Tamizhan Skills
**Program:** AI Autonomous System Internship
**Author:** Rethika
**Live Demo:** [https://spectacular-froyo-eaa023.netlify.app/](https://spectacular-froyo-eaa023.netlify.app/)

This prototype demonstrates:
- Graph search algorithms (A\*)
- Real-time path visualization
- Event-driven simulation with dynamic replanning
- Professional UI/UX for engineering dashboards

*No backend, database, ML training, ROS, or external APIs used.*

---

*© Rethika · Tamizhan Skills AI Autonomous System Internship*
