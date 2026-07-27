import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import dotenv from "dotenv";
import router from "./routes/auth.routes.js";
import redis from "../../shared/redis/redis.js";
import { setupGracefulShutdown } from "../../shared/gracefulShutdown.js";
dotenv.config();
const app = express();
app.use(express.json());
const port=process.env.PORT 



app.get("/", (req, res) => {
  res.status(200).json({
    service: "auth",
    status: "ok"
  });
});
app.use("/",router)
const server = app.listen(port, () => {
    connectDB()
  console.log(
    `auth service running on ${port}`
  );
});

setupGracefulShutdown(server, {
  closers: [
    () => mongoose.connection.close(),
    () => redis.quit()
  ]
});
