import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cookieParser from "cookie-parser";
import authRouter from "./routes/authRoutes.js";
import noteRouter from "./routes/noteRoutes.js";
import requestLogger from "./middleware/requestLogger.js";
import errorHandler from "./middleware/errorHandler.js";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use(requestLogger);

app.get("/api/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "server is running",
  });
});

app.use("/api/auth", authRouter);
app.use("/api/notes", noteRouter);

app.use(errorHandler);

export default app;
