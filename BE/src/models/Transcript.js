import mongoose from "mongoose";

const TranscriptSchema = new mongoose.Schema({
  text: { type: String, required: true },
  hash: { type: String, required: true, unique: true },
  created_at: { type: Date, default: Date.now }
});

export default mongoose.model("Transcript", TranscriptSchema);
