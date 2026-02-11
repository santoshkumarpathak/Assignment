
import Graph from "../models/Graph.js";
import Task from "../models/Task.js";
import Transcript from "../models/Transcript.js";
export const listTranscripts = async (req, res) => {
  try {
    const transcripts = await Transcript.find().sort({ createdAt: -1 });
    const results = await Promise.all(
      transcripts.map(async (t) => {
        const taskCount = await Task.countDocuments({ transcript_id: t._id });

        return {
          id: t._id,
          text_preview: t.text.slice(0, 120) + "...",
          total_tasks: taskCount,
          created_at: t.createdAt
        };
      })
    );

    res.json({ success: true, transcripts: results });
  } catch (err) {
    console.error("Error listing transcripts:", err);
    res.status(500).json({ error: err.message });
  }
};

export const getTranscriptById = async (req, res) => {
  try {
    const { id } = req.params;

    const transcript = await Transcript.findById(id);
    if (!transcript) {
      return res.status(404).json({ error: "Transcript not found" });
    }

    const tasks1 = await Task.find({ transcript_id: id });
    const graph = await Graph.findOne({ transcript_id: id });

    res.json({
      success: true,
    //   transcript,
      total_tasks: tasks1.length,
      tasks1,
      graph
    });

  } catch (err) {
    console.error("Error fetching transcript:", err);
    res.status(500).json({ error: err.message });
  }
};
