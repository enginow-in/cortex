import mongoose from "mongoose";

const connectDB = async () => {

  const uri = process.env.MONGODB_URL;

  if (!uri) {
    console.error("❌ MONGODB_URL is not set");
    process.exit(1);
  }

  // Surface connection lifecycle events. Previously a mid-flight disconnect was
  // completely invisible.
  mongoose.connection.on("error", (err) => {
    console.error("MongoDB connection error:", err.message);
  });

  mongoose.connection.on("disconnected", () => {
    console.warn("⚠️  MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    console.log("✅ MongoDB reconnected");
  });

  try {
    await mongoose.connect(uri, {
      serverSelectionTimeoutMS: 10000,
      socketTimeoutMS: 45000,
      maxPoolSize: 10
    });

    console.log("DB Connected");
  } catch (error) {
    // Fail fast. The previous version swallowed this error, so the process kept
    // running and reported healthy while every request 500'd with no database.
    // Exiting non-zero lets the orchestrator restart the service instead.
    console.error("Db Error", error.message);
    process.exit(1);
  }

};

export default connectDB;
