// routes placeholder
import express from "express";
import { processTranscript } from "../controllers/transcript.controller.js";
import { getTranscriptById, listTranscripts } from "../controllers/list.controller.js";

const transRouter = express.Router();



transRouter.post("/process", processTranscript);
transRouter.get("/transcript-list", listTranscripts);
transRouter.get("/transcript/:id", getTranscriptById);


export default transRouter;