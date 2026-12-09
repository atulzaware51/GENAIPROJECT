const crypto = require("node:crypto");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model");

async function authUser(req, res, next) {
    const token = req.cookies?.token;
    if (!token) {
        return res.status(401).json({ message: "Authentication token not provided." });
    }
    if (!process.env.JWT_SECRET) {
        return res.status(500).json({ message: "Authentication is not configured." });
    }

    let decoded;
    try {
        decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] });
    } catch (error) {
        if (error.name === "JsonWebTokenError" || error.name === "TokenExpiredError" || error.name === "NotBeforeError") {
            return res.status(401).json({ message: "Invalid or expired authentication token." });
        }
        return next(error);
    }

    if (typeof decoded.id !== "string") {
        return res.status(401).json({ message: "Invalid or expired authentication token." });
    }

    try {
        const tokenHash = crypto.createHash("sha256").update(token).digest("hex");
        const isTokenBlacklisted = await tokenBlacklistModel.findOne({
            $or: [{ tokenHash }, { token }]
        }).lean();
        if (isTokenBlacklisted) {
            return res.status(401).json({ message: "Authentication token is invalid." });
        }
    } catch (error) {
        return next(error);
    }

    req.user = decoded;
    return next();
}

module.exports = { authUser };
