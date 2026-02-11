import mongoose from "mongoose";

const TaskSchema = new mongoose.Schema({
  transcript_id: { type: mongoose.Schema.Types.ObjectId, ref: "Transcript" },

  id: { type: String, required: true },
  description: String,
  priority: String,

  dependencies: [String],
  // validated_dependencies: [String],

  status: { type: String, default: "ready" },

  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("Task", TaskSchema);
