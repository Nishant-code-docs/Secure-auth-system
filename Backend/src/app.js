import express from "express";
import cors from 'cors'
import cookieParser from "cookie-parser";
import userRoutes from "./routes/users.routes.js";
import { errorHandler } from "./utils/ApiError.js";

const app = express();

app.use(cors({
    origin: process.env.ORIGIN,
    credentials:true
}))

app.use(express.json());
app.use(cookieParser());

// ── Routes ────────────────────────────────────────────────
app.use("/", userRoutes);

// ── Global error handler (must be AFTER all routes) ───────
app.use(errorHandler);

export default app;