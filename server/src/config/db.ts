
import mongoose from "mongoose";

const connectDB = async (): Promise<void> => {
  const mongoURI = process.env.MONGODB_URI;

  if (!mongoURI) {
    throw new Error("MONGODB_URI is missing in the .env file");
  }

  try {
    await mongoose.connect(mongoURI, {
  serverSelectionTimeoutMS: 30000,
  connectTimeoutMS: 30000,
});
    console.log("MongoDB connected successfully!");
  } catch (error) {
    console.error("MongoDB connection failed:", error);
    throw error;
  }
};

export default connectDB;
