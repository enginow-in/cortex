import mongoose from "mongoose";

 const connectDB =async()=>{
  mongoose.connection.on("connected", () => {
    console.log("✅ Billing DB Connected successfully");
  });
  mongoose.connection.on("error", (err) => {
    console.error("❌ Billing DB connection error:", err);
  });
  mongoose.connection.on("disconnected", () => {
    console.warn("⚠️ Billing DB disconnected");
  });

try {
    await mongoose.connect(process.env.MONGODB_URL);
} catch (error) {
    console.log("Db Error",error)
}

};

export default connectDB