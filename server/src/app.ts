import dashboardRoutes from "./routes/dashboard.routes.js";
import activityRoutes from "./routes/activity.routes.js";
import commentRoutes from "./routes/comment.routes.js";
import bugRoutes from "./routes/bug.routes.js";
import projectRoutes from "./routes/project.routes.js";
import cookieParser from "cookie-parser";
import authRoutes from "./routes/auth.routes.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";

const app = express();

app.use(helmet());


app.use(
  cors({
    origin: [
      "http://localhost:5173",
      process.env.FRONTEND_URL || "",
    ].filter(Boolean),
    credentials: true,
  })
);


app.use(express.json());
app.use(cookieParser());
app.use(morgan("dev"));
app.use("/api/auth", authRoutes);
app.use("/api/projects", projectRoutes);
app.use("/api/bugs", bugRoutes);
app.get("/api/health", (_req, res) => {
  res.status(200).json({
    success: true,
    message: "FixFlow API is running!",
  });
});
app.use("/api/bugs", commentRoutes);
app.use("/api/bugs", activityRoutes);
app.use("/api/dashboard", dashboardRoutes);
export default app;
