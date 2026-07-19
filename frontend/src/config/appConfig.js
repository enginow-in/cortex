export const appConfig = {
  firebaseApiKey: import.meta.env.VITE_FIREBASE_API_KEY || "",
  razorpayKey: import.meta.env.VITE_RAZORPAY_KEY || "",
  serverUrl: import.meta.env.VITE_SERVER_URL || "http://localhost:5000",
};

export default appConfig;
