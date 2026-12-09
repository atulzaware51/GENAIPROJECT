require("dotenv").config();

const app = require("./src/app");
const connectDB = require("./src/config/database");
const { closePdfBrowser } = require("./src/services/ai.services");

const PORT = Number(process.env.PORT || 3000);
const SHUTDOWN_TIMEOUT_MS = 120000;

async function startServer() {
    let server;
    let shuttingDown = false;
    try {
        if (!Number.isInteger(PORT) || PORT < 1 || PORT > 65535) {
            throw new Error("PORT must be a valid TCP port.");
        }
        if (!process.env.JWT_SECRET || Buffer.byteLength(process.env.JWT_SECRET) < 32) {
            throw new Error("JWT_SECRET must be configured with at least 32 bytes.");
        }
        if (!process.env.GEMINI_API_KEY && !process.env.GOOGLE_GENAI_API_KEY) {
            throw new Error("GEMINI_API_KEY or GOOGLE_GENAI_API_KEY must be configured.");
        }
        if (process.env.NODE_ENV === "production") {
            const origins = (process.env.FRONTEND_ORIGINS || "").split(",").map((origin) => origin.trim()).filter(Boolean);
            if (!origins.length) {
                throw new Error("FRONTEND_ORIGINS must be configured in production.");
            }
            const invalidOrigin = origins.some((origin) => {
                try {
                    const parsedOrigin = new URL(origin);
                    return parsedOrigin.protocol !== "https:" || parsedOrigin.origin !== origin;
                } catch {
                    return true;
                }
            });
            if (invalidOrigin) {
                throw new Error("Production FRONTEND_ORIGINS must contain exact HTTPS origins.");
            }
        }

        await connectDB();
        server = app.listen(PORT, () => {
            console.log(`GenAI Interview API listening on port ${PORT}`);
        });
        server.headersTimeout = 15000;
        server.requestTimeout = 120000;
        server.keepAliveTimeout = 5000;

        const shutdown = (signal, exitCode = 0) => {
            if (shuttingDown) return;
            shuttingDown = true;
            console.log(`${signal} received; shutting down.`);
            const timeout = setTimeout(() => {
                console.error("Graceful shutdown timed out.");
                process.exit(1);
            }, SHUTDOWN_TIMEOUT_MS);
            timeout.unref();
            server.close(async (error) => {
                try {
                    await closePdfBrowser();
                    const mongoose = require("mongoose");
                    await mongoose.disconnect();
                    if (error) throw error;
                    clearTimeout(timeout);
                    process.exit(exitCode);
                } catch (shutdownError) {
                    console.error("Shutdown failed:", shutdownError.message);
                    process.exit(1);
                }
            });
        };
        process.once("SIGTERM", () => shutdown("SIGTERM"));
        process.once("SIGINT", () => shutdown("SIGINT"));
        process.once("unhandledRejection", (error) => {
            console.error("Unhandled promise rejection:", error instanceof Error ? error.message : "Non-Error rejection");
            shutdown("unhandledRejection", 1);
        });
        process.once("uncaughtException", (error) => {
            console.error("Uncaught exception:", error.message);
            shutdown("uncaughtException", 1);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        if (server) server.close();
        process.exit(1);
    }
}

startServer().catch((error) => {
    console.error("Unexpected startup failure:", error);
    process.exit(1);
});