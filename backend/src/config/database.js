const mongoose = require("mongoose");
const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");

/*
|--------------------------------------------------------------------------
| CONNECT TO MONGODB
|--------------------------------------------------------------------------
*/

async function connectDB() {

    /*
     * Make sure the MongoDB URI exists.
     */
    if (!process.env.MONGODB_URI) {

        throw new Error(
            "MONGODB_URI is missing from .env"
        );
    }

    const maxPoolSize = Number(process.env.MONGODB_MAX_POOL_SIZE || 10);
    if (!Number.isInteger(maxPoolSize) || maxPoolSize < 1 || maxPoolSize > 100) {
        throw new Error("MONGODB_MAX_POOL_SIZE must be an integer between 1 and 100.");
    }

    try {

        console.log("Connecting to MongoDB...");

        await mongoose.connect(process.env.MONGODB_URI, {
            serverSelectionTimeoutMS: 10000,
            maxPoolSize,
            minPoolSize: 0,
            maxIdleTimeMS: 60000,
            autoIndex: process.env.NODE_ENV !== "production"
        });
        const userModel = require("../models/user.model");
        const blacklistTokenModel = require("../models/blacklist.model");
        const interviewReportModel = require("../models/interviewReportModel");
        const legacyTokens = blacklistTokenModel
            .find({ token: { $exists: true, $type: "string" } })
            .select("+token")
            .cursor();
        for await (const legacyToken of legacyTokens) {
            const decoded = jwt.decode(legacyToken.token);
            if (Number.isFinite(decoded?.exp) && decoded.exp * 1000 > Date.now()) {
                const tokenHash = crypto.createHash("sha256").update(legacyToken.token).digest("hex");
                await blacklistTokenModel.updateOne(
                    { tokenHash },
                    { $setOnInsert: { tokenHash, expiresAt: new Date(decoded.exp * 1000) } },
                    { upsert: true }
                );
            }
            await blacklistTokenModel.deleteOne({ _id: legacyToken._id });
        }
        await Promise.all([
            userModel.createIndexes(),
            blacklistTokenModel.createIndexes(),
            interviewReportModel.createIndexes()
        ]);

        console.log("---------------------------------------");
        console.log("MongoDB connected successfully");
        console.log("Database:", mongoose.connection.name);
        console.log("---------------------------------------");

    } catch (error) {

        console.error("---------------------------------------");
        console.error("MongoDB connection failed");
        console.error(error.message);
        console.error("---------------------------------------");

        /*
         * Send error back to server.js.
         */
        throw error;
    }
}

/*
|--------------------------------------------------------------------------
| EXPORT
|--------------------------------------------------------------------------
*/

module.exports = connectDB;