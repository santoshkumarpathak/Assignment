// controller placeholder
import crypto from "crypto";
import Transcript from "../models/Transcript.js";
import Task from "../models/Task.js";
import Graph from "../models/Graph.js";
import { validateDependencies } from "../services/dependency.service.js";
import { detectCycle } from "../services/cycle.service.js";
import { getLLMTasks } from "../services/llm.service.js";

export const processTranscript = async (req, res) => {
  try {
    const { text } = req.body;

    // Basic validation
    if (!text || typeof text !== 'string') {
      return res.status(400).json({ error: "Invalid or missing 'text' in request body." });
    }

    // 1. Normalize and sanitise transcript text
    let cleanedText = text
      .trim()                 // remove leading/trailing spaces
      .replace(/\s+/g, " ")   // collapse multiple spaces/newlines
      .normalize("NFKC");     // normalize unicode (smart quotes, etc.)

    if (!cleanedText) {
      return res.status(400).json({ error: "Transcript is empty after cleaning." });
    }

    console.log("Received transcript text.");
    const hash = crypto.createHash("sha256").update(text).digest("hex");

    let existing = await Transcript.findOne({ hash });

    if (existing) {
      const graph = await Graph.findOne({ transcript_id: existing._id });
      return res.json({ from_cache: true, graph });
    }

    const transcript = await Transcript.create({ text, hash });

    let tasks;
    try {
      tasks = await getLLMTasks(text);  // Pass text directly; getLLMTasks now returns tasks
    } catch (llmError) {
      console.error("Error from getLLMTasks:", llmError.message);
      return res.status(500).json({ error: "Failed to extract tasks: " + llmError.message });
    }

    tasks = validateDependencies(tasks);

    const cycle = detectCycle(tasks);

    const nodes = tasks.map(t => ({
      task_id: t.id,
      status: cycle.cycleNodes.includes(t.id) ? "error" : "ready"
    }));

    const edges = tasks.flatMap(t =>
      t.validated_dependencies.map(dep => ({ from: dep, to: t.id }))
    );

    const graph = await Graph.create({
      transcript_id: transcript._id,
      nodes,
      edges,
      has_cycle: cycle.hasCycle,
      cycle_nodes: cycle.cycleNodes
    });

    for (let t of tasks) {
      await Task.create({
        transcript_id: transcript._id,
        id: t.id,
        description: t.description,
        priority: t.priority,
        dependencies: t.dependencies,
        // validated_dependencies: t.validated_dependencies,
        status: cycle.cycleNodes.includes(t.id) ? "error" : "ready"
      });
    }

    return res.json({ transcript });

  } catch (err) {
    console.error("Error in processTranscript:", err);
    res.status(500).json({ error: err.message });
  }
};