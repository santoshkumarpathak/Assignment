import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import dotenv from "dotenv";
import connectDB from "./db.js";
// import transcriptRoutes from "./routes/transcript.routes.js";
import transRouter from "./routes/transcript.routes.js";
import path from "path";
import { fileURLToPath } from "url";

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());
app.use(bodyParser.json());
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use("/api", transRouter);

app.use(express.static(path.join(__dirname, "/dist")));  // Adjust "../build" based on your actual structure
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "/dist", "index.html"));
});
app.listen(5000, () => console.log("Server running on 5000"));
connectDB();
