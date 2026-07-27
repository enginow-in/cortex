import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import dotenv from "dotenv"
import router from "./routes/billing.routes.js";
import { setupGracefulShutdown } from "../../shared/gracefulShutdown.js";
dotenv.config()
const port=process.env.PORT
const app =
express();


app.use(express.json());


app.use(helmet());

app.use(morgan("dev"));
app.use(
    "/",
    router
);

app.get("/",(req,res)=>{

    res.json({

        success:true,

        message:"Billing Service Running"

    });

});

const server = app.listen(port, () => {
    connectDB()
  console.log(
    `billing service running on ${port}`
  );
});

setupGracefulShutdown(server, {
  closers: [() => mongoose.connection.close()]
});