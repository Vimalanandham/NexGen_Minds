// src/ai/cityGraph.ts

export type Graph = {
  [nodeId: number]: { neighbor: number; cost: number }[];
};

const ROWS = 5;
const COLS = 7;
const TOTAL_NODES = ROWS * COLS;

/**
 * Builds grid-based city graph (5x7 = 35 nodes)
 * Each node connects to its valid adjacent neighbors
 */
export function buildCityGraph(): Graph {
  const graph: Graph = {};

  for (let node = 1; node <= TOTAL_NODES; node++) {
    const neighbors: { neighbor: number; cost: number }[] = [];

    const row = Math.floor((node - 1) / COLS);
    const col = (node - 1) % COLS;

    // LEFT
    if (col > 0) {
      neighbors.push({ neighbor: node - 1, cost: 1 });
    }

    // RIGHT
    if (col < COLS - 1) {
      neighbors.push({ neighbor: node + 1, cost: 1 });
    }

    // UP
    if (row > 0) {
      neighbors.push({ neighbor: node - COLS, cost: 1 });
    }

    // DOWN
    if (row < ROWS - 1) {
      neighbors.push({ neighbor: node + COLS, cost: 1 });
    }

    graph[node] = neighbors;
  }

  return graph;
}

/**
 * ✅ Concrete graph instance used by AI algorithms
 */
export const cityGraph: Graph = buildCityGraph();
