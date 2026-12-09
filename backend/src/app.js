const express = require("express");
const cookieParser = require("cookie-parser");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");
const { authRateLimit } = require("./middleware/rate-limit.middleware");

const app = express();
const allowedOrigins = (process.env.FRONTEND_ORIGINS || "http://localhost:5173,http://127.0.0.1:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

if (process.env.TRUST_PROXY === "true") {
    app.set("trust proxy", 1);
}

app.disable("x-powered-by");
app.use(helmet());
app.use((req, res, next) => {
    const origin = req.get("Origin");
    if (origin && !allowedOrigins.includes(origin)) {
        return res.status(403).json({ message: "Origin is not allowed." });
    }
    return next();
});
app.use(cors({ origin: allowedOrigins, credentials: true }));
app.use(express.json({ limit: "100kb" }));
app.use(cookieParser());

const apiRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many requests. Please try again later." }
});

app.use("/api", apiRateLimit);

const authRouter = require("./routes/auth.routes");
const interviewRouter = require("./routes/interview.routes");

app.use("/api/auth/login", authRateLimit);
app.use("/api/auth/register", authRateLimit);
app.use("/api/auth", authRouter);
app.use("/api/interview", interviewRouter);

app.get("/api/health", (req, res) => res.json({ status: "ok" }));
app.get("/api/health/live", (req, res) => res.json({ status: "ok" }));
app.get("/api/health/ready", (req, res) => {
    const mongoose = require("mongoose");
    const ready = mongoose.connection.readyState === 1;
    return res.status(ready ? 200 : 503).json({ status: ready ? "ok" : "unavailable" });
});

app.use((req, res) => res.status(404).json({ message: "Route not found." }));

app.use((error, req, res, next) => {
    if (res.headersSent) return next(error);
    if (error.name === "MulterError") {
        const status = error.code === "LIMIT_FILE_SIZE" ? 413 : 400;
        const message = error.code === "LIMIT_FILE_SIZE"
            ? "Resume PDF must be 5 MB or smaller."
            : "The uploaded file could not be processed.";
        return res.status(status).json({ message });
    }
    if (error.message === "Only PDF resume files are supported.") {
        return res.status(400).json({ message: error.message });
    }
    if (error.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large." });
    }
    if (error.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Request body contains invalid JSON." });
    }
    console.error("Request failed:", error.message);
    return res.status(500).json({ message: "Something went wrong while processing the request." });
});

module.exports = app;
