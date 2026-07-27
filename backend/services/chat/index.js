import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import router from "./routes/chat.routes.js";
import connectDB from "./config/db.js";
import { setupGracefulShutdown } from "../../shared/gracefulShutdown.js";

dotenv.config();
const app = express();
app.use(express.json());
const port=process.env.PORT


app.use("/",router)


const server = app.listen(port, () => {
    connectDB()
  console.log(
    `chat service running on ${port}`
  );
});

setupGracefulShutdown(server, {
  closers: [() => mongoose.connection.close()]
});
