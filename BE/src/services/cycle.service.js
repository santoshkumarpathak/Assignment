
export const detectCycle = (tasks) => {
  if (!Array.isArray(tasks)) {
    return { hasCycle: false, cycleNodes: [] };
  }

  const graph = {};
  tasks.forEach(t => graph[t.id] = t.validated_dependencies);

  const visited = {};
  const stack = {};
  let cycleNodes = [];

  function dfs(node) {
    if (stack[node]) {
      cycleNodes.push(node);  // Node is part of the cycle
      return true;
    }
    if (visited[node]) return false;

    visited[node] = true;
    stack[node] = true;

    for (let dep of graph[node]) {
      if (dfs(dep)) {
        cycleNodes.push(node);  // Propagate cycle detection up the stack
        return true;
      }
    }

    stack[node] = false;
    return false;
  }

  let hasCycle = false;
  for (let t of tasks) {
    if (!visited[t.id] && dfs(t.id)) {
      hasCycle = true;
      break;  // Stop after finding the first cycle (optional: could continue for all cycles)
    }
  }

  // Remove duplicates from cycleNodes if any (though DFS should avoid most)
  cycleNodes = [...new Set(cycleNodes)];

  return { hasCycle, cycleNodes };
};  