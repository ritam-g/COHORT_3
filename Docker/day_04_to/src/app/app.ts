import express from "express";
import mongoose from "mongoose";
import morgan from "morgan";
import { redis } from "../config/redis.js";

const app = express();

app.use(express.json());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.send("Hello World!");
});

app.get("/health", (req, res) => {
  const mongoConnected = mongoose.connection.readyState === 1;
  const redisConnected = redis.status === "ready";
  const allHealthy = mongoConnected && redisConnected;

  res.status(allHealthy ? 200 : 503).json({
    success: allHealthy,
    message: allHealthy ? "Server is healthy" : "Service degraded",
    services: {
      mongo: mongoConnected ? "connected" : "disconnected",
      redis: redisConnected ? "connected" : "disconnected",
    },
  });
});

export default app;