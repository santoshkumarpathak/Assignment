// model placeholder
import mongoose from "mongoose";

const GraphSchema = new mongoose.Schema({
  transcript_id: { type: mongoose.Schema.Types.ObjectId, ref: "Transcript" },

  nodes: Array,
  edges: Array,

  has_cycle: Boolean,
  cycle_nodes: Array,

  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("Graph", GraphSchema);
