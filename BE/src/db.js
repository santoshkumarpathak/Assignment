import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config(); // Loads the variables from .env
const connectDB = async () => {
  try {
    const url = process.env.MONGO_URI;
    console.log("db connection initiate.");
    await mongoose.connect(url);

    console.log("MongoDB Connected Successfully");
  } catch (error) {
    console.error("MongoDB Connection Error:", error.message);
    process.exit(1);
  }
};

export default connectDB;