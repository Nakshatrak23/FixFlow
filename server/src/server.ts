
import dotenv from "dotenv";

dotenv.config({ path: "../.env" });
import app from "./app.js";
import connectDB from "./config/db.js";

const PORT = process.env.PORT || 5000;

const startServer = async (): Promise<void> => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`FixFlow server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Failed to start FixFlow server:", error);
    process.exit(1);
  }
};

startServer();
