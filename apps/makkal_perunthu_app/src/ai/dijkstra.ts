// src/ai/dijkstra.ts
import { Graph } from "./cityGraph";

type DijkstraResult = {
  path: number[];
  distance: number;
};

export function dijkstra(
  graph: Graph,
  start: number,
  end: number
): DijkstraResult {
  const distances: Record<number, number> = {};
  const previous: Record<number, number | null> = {};
  const visited = new Set<number>();

  Object.keys(graph).forEach((node) => {
    distances[Number(node)] = Infinity;
    previous[Number(node)] = null;
  });

  distances[start] = 0;

  while (true) {
    let currentNode: number | null = null;
    let smallestDistance = Infinity;

    for (const node in distances) {
      const n = Number(node);
      if (!visited.has(n) && distances[n] < smallestDistance) {
        smallestDistance = distances[n];
        currentNode = n;
      }
    }

    if (currentNode === null) break;
    if (currentNode === end) break;

    visited.add(currentNode);

    for (const { neighbor, cost } of graph[currentNode]) {
      const alt = distances[currentNode] + cost;
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt;
        previous[neighbor] = currentNode;
      }
    }
  }

  // Reconstruct path
  const path: number[] = [];
  let current: number | null = end;

  while (current !== null) {
    path.unshift(current);
    current = previous[current];
  }

  return {
    path,
    distance: distances[end],
  };
}
