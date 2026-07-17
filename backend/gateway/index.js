import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import redis from "../shared/redis/redis.js";
import dotenv from "dotenv";
import proxy from "express-http-proxy";
import { proxyWithUser } from "./utils/proxyWithHeaders.js";
import { protect } from "./middlewares/auth.middleware.js";
import { rateLimit } from "./middlewares/rateLimit.js";
import { getCurrentUser } from "./controllers/user.controller.js";
import cookieParser from "cookie-parser"
dotenv.config();
const app = express();
const port=process.env.PORT || 5000
app.use(cors({
    origin:"http://localhost:5173",
    credentials:true
}));
app.use(
  "/uploads",
  express.static("uploads")
);
app.use(helmet());
app.use(morgan("dev"));
app.use(cookieParser());
app.use(express.json());

// Global Redis-backed rate limit for all API traffic.
app.use(rateLimit({
  windowSeconds: Number(process.env.RATE_LIMIT_WINDOW) || 60,
  max: Number(process.env.RATE_LIMIT_MAX) || 120,
  scope: "global"
}));

// Stricter limit for the unauthenticated auth endpoints (login/logout), which
// are otherwise open to brute-force / abuse.
app.use("/api/auth", rateLimit({
  windowSeconds: Number(process.env.AUTH_RATE_LIMIT_WINDOW) || 60,
  max: Number(process.env.AUTH_RATE_LIMIT_MAX) || 20,
  scope: "auth"
}), proxy(process.env.AUTH_SERVICE))
app.use("/api/me",protect,getCurrentUser)
app.use("/api/chat",protect,proxyWithUser(process.env.CHAT_SERVICE))
app.use("/api/agent",protect,proxyWithUser(process.env.AGENT_SERVICE))
app.use("/api/billing",protect,proxyWithUser(process.env.BILLING_SERVICE))


app.get("/", (req, res) => {
  res.status(200).json({
    service: "gateway",
    status: "ok"
  });
});


app.listen(port, () => {
  console.log(
    `Gateway running on ${port}`
  );
});
