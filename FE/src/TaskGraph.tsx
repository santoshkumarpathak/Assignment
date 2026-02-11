import React, { useCallback, useEffect, useState } from "react";
import ReactFlow, {
  Node,
  Edge,
  addEdge,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  Connection,
} from "reactflow";
import "reactflow/dist/style.css";
import axios from "axios";
import { CircularProgress } from "@mui/material";

// ------------------------------------
// Types
// ------------------------------------
export interface Task {
  id: string;
  description: string;
  priority: "high" | "medium" | "low";
  owner: string;
  module: string;
  dependencies: string[];
}

interface TaskGraphProps {
  graphId: string | null;
}

// ------------------------------------
// Group Tasks by Priority
// ------------------------------------
const groupTasksByPriority = (tasks: Task[]) => {
  const grouped: Record<string, Task[]> = { high: [], medium: [], low: [] };

  tasks.forEach((task) => {
    if (grouped[task.priority]) grouped[task.priority].push(task);
  });

  return grouped;
};

// ------------------------------------
// Main Component
// ------------------------------------
const TaskGraph: React.FC<TaskGraphProps> = ({ graphId }) => {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node[]>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // -----------------------------
  // Generate Graph Nodes + Edges
  // -----------------------------
  const generateGraphData = useCallback((taskList: Task[]) => {
    const newNodes: Node[] = [];
    const newEdges: Edge[] = [];

    const grouped = groupTasksByPriority(taskList);

    const priorityPositions: Record<string, number> = {
      high: 0,
      medium: 400,
      low: 800,
    };

    const verticalSpacing = 150;

    Object.entries(grouped).forEach(([priority, list]) => {
      list.forEach((task, index) => {
        newNodes.push({
          id: task.id,
          position: {
            x: priorityPositions[priority],
            y: index * verticalSpacing,
          },
          data: {
            label: `${task.id}: ${task.description}`,
          },
          style: {
            background:
              priority === "high"
                ? "#ffcccc"
                : priority === "medium"
                  ? "#fff8c6"
                  : "#ccffcc",
            border: "2px solid #333",
            borderRadius: 6,
            padding: 10,
          },
          type: "default",
        });
      });
    });

    // Add dependency edges
    taskList.forEach((task) => {
      task.dependencies.forEach((dep) => {
        newEdges.push({
          id: `${dep}-${task.id}`,
          source: dep,
          target: task.id,
          type: "smoothstep",
          style: { stroke: "#555", strokeWidth: 2 },
        });
      });
    });

    setNodes(newNodes);
    setEdges(newEdges);
  }, [setNodes, setEdges]);

  // -----------------------------
  // API Call to Load Graph Data
  // -----------------------------
  const loadGraphData = async () => {
    if (!graphId) return;

    try {
      setIsLoading(true);

      const apiUrl = `http://localhost:5000/api/transcript/${graphId}`;

      const headers = {
        Authorization: "Bearer YOUR_ACCESS_TOKEN_HERE",
        Accept: "application/json",
        // "User-Agent": "MyApp/1.0",
      };

      const response = await axios.get(apiUrl, { headers });
      if (response.status === 200) {
        const dbTasks: Task[] = response.data.tasks1;
        const tasks = mapDBTasks(dbTasks);     // FIXED
        generateGraphData(tasks);
      } else {
        alert("Unexpected server response!");
      }
    } catch (error: any) {
      console.error("Error:", error?.response?.data || error.message);
      alert("Failed to load graph data.");
    } finally {
      setIsLoading(false);
    }
  };
  const mapDBTasks = (dbTasks: any[]): Task[] => {
    return dbTasks.map((t) => ({
      id: t.id,
      description: t.description,
      dependencies: t.dependencies || [],

      // Convert priority numbers to words
      priority:
        t.priority === "1" ? "high" :
          t.priority === "2" ? "medium" :
            "low",

      // Fallback owner/module (optional)
      owner: t.owner || "Unknown",
      module: t.module || "General",
    }));
  };

  // Fetch graph whenever graphId changes
  useEffect(() => {
    loadGraphData();
  }, [graphId]);

  // -----------------------------
  // Handle Graph Connect Events
  // -----------------------------
  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div style={{ height: "600px", width: "100%" }}>
      {isLoading ? (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
          <CircularProgress />
        </div>
      ) :
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onConnect={onConnect}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          fitView
        >
          <Controls />
          <Background />
        </ReactFlow>}
    </div>
  );
};

export default TaskGraph;
