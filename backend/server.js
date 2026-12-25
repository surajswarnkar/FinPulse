import express from "express";
import cors from "cors";
import "dotenv/config";
import { connectDB } from "./config/db.js";
import userRouter from "./routes/userRoute.js";
import incomeRouter from "./routes/incomeRoute.js";
import expenseRouter from "./routes/expenseRoute.js";
import dashboardRouter from "./routes/dashboardRoute.js";

const app = express();
const port = process.env.PORT || 4000;

// CORS is restricted to the configured frontend origins.
const allowedOrigins = (process.env.CORS_ORIGINS || "http://localhost:5173,https://fin-pulse-rho.vercel.app")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    // Requests without an Origin header (e.g. health checks / server-to-server) are allowed.
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error("Origin is not allowed by CORS."));
  },
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Routes
app.use("/api/users", userRouter);
app.use("/api/income", incomeRouter);
app.use("/api/expense", expenseRouter);
app.use("/api/dashboard", dashboardRouter);

app.get("/", (req, res) => {
  res.send("Api Working");
});

// Fail fast rather than starting with missing production secrets/configuration.
if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is required.");
}
if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error("JWT_SECRET is required and must be at least 32 characters long.");
}

// Connect DB first, then start server
connectDB()
  .then(() => {
    app.listen(port, "0.0.0.0", () => {
      console.log(`Server Started on port ${port}`);
    });
  })
  .catch(() => {
    console.error("Server could not start because database connection failed.");
    process.exit(1);
  });