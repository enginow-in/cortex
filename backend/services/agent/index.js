import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import router from "./routes/agent.route.js";
import redis from "../../shared/redis/redis.js";
import { setupGracefulShutdown } from "../../shared/gracefulShutdown.js";
dotenv.config();
const app = express();
app.use(express.json());
const port=process.env.PORT

app.use("/",router);

app.use((err, req, res, next) => {

  console.error(err);

  if (err.status) {

    return res
      .status(err.status)
      .json(err.data);

  }

  return res
    .status(500)
    .json({

      success: false,

      message: err.message || "Internal Server Error"

    });

});

const server = app.listen(port, () => {
    connectDB()
  console.log(
    `agent service running on ${port}`
  );
});

setupGracefulShutdown(server, {
  closers: [
    () => mongoose.connection.close(),
    () => redis.quit()
  ]
});
