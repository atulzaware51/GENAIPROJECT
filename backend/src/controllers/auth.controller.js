const userModel = require("../models/user.model")
const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const tokenBlacklistModel = require("../models/blacklist.model")
const crypto = require("node:crypto")

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    maxAge: 24 * 60 * 60 * 1000,
    path: "/"
}

function safeUser(user) {
    return { id: user._id.toString(), username: user.username, email: user.email }
}

function signToken(user) {
    return jwt.sign(
        { id: user._id.toString(), username: user.username },
        process.env.JWT_SECRET,
        { expiresIn: "1d", algorithm: "HS256" }
    )
}

/**
 * @name registerUserController
 * @description Register a new user, expects username, email and password in request body
 * @access Public
 */
async function registerUserController(req, res) {
    try {
        const { username: rawUsername, email: rawEmail, password } = req.body || {}
        if (typeof rawUsername !== "string" || typeof rawEmail !== "string" || typeof password !== "string") {
            return res.status(400).json({ message: "Username, email and password are required." })
        }
        const username = rawUsername.trim()
        const email = rawEmail.trim().toLowerCase()
        if (username.length < 3 || username.length > 30) {
            return res.status(400).json({ message: "Username must be between 3 and 30 characters." })
        }
        if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            return res.status(400).json({ message: "Enter a valid email address." })
        }
        if (password.length < 12 || Buffer.byteLength(password, "utf8") > 72) {
            return res.status(400).json({ message: "Password must be at least 12 characters and no more than 72 bytes." })
        }

        const existingUser = await userModel.findOne({ $or: [{ username }, { email }] }).lean()
        if (existingUser) {
            return res.status(409).json({ message: "An account already exists with that username or email." })
        }

        const hashedPassword = await bcrypt.hash(password, 12)
        const user = await userModel.create({ username, email, password: hashedPassword })

        res.cookie("token", signToken(user), cookieOptions)
        return res.status(201).json({ message: "User registered successfully.", user: safeUser(user) })
    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({ message: "An account already exists with that username or email." })
        }
        console.error("Register user error:", error.message)
        return res.status(500).json({ message: "Unable to register the user." })
    }
}

/**
 * @name loginUserController
 * @description Login a user, expects email and password in request body
 * @access Public
 */
async function loginUserController(req, res) {
    try {
        const { email: rawEmail, password } = req.body || {}
        if (typeof rawEmail !== "string" || typeof password !== "string" || !rawEmail.trim() || !password) {
            return res.status(400).json({ message: "Email and password are required." })
        }
        const email = rawEmail.trim().toLowerCase()

        const user = await userModel.findOne({ email }).select("+password")
        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({ message: "Invalid email or password." })
        }

        res.cookie("token", signToken(user), cookieOptions)
        return res.status(200).json({ message: "User logged in successfully.", user: safeUser(user) })
    } catch (error) {
        console.error("Login error:", error.message)
        return res.status(500).json({ message: "Unable to log in." })
    }
}

/**
 * @name logoutUserController
 * @description Clear token cookie and add token to blacklist
 * @access Public
 */
async function logoutUserController(req, res) {
    try {
        const token = req.cookies.token
        if (token) {
            try {
                const decoded = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ["HS256"] })
                const expiresAt = new Date(decoded.exp * 1000)
                if (expiresAt > new Date()) {
                    const tokenHash = crypto.createHash("sha256").update(token).digest("hex")
                    await tokenBlacklistModel.updateOne(
                        { tokenHash },
                        { $setOnInsert: { tokenHash, expiresAt } },
                        { upsert: true }
                    )
                }
            } catch (error) {
                if (error.name !== "TokenExpiredError" && error.name !== "JsonWebTokenError") throw error
            }
        }
        res.clearCookie("token", cookieOptions)
        return res.status(200).json({ message: "User logged out successfully." })
    } catch (error) {
        console.error("Logout error:", error.message)
        return res.status(500).json({ message: "Unable to log out." })
    }
}

/**
 * @name getMeController
 * @description Get details for current authenticated user
 * @access Private
 */
async function getMeController(req, res) {
    try {
        const user = await userModel.findById(req.user.id)
        if (!user) {
            return res.status(404).json({ message: "User not found." })
        }
        return res.status(200).json({ message: "User details fetched successfully.", user: safeUser(user) })
    } catch (error) {
        console.error("Get current user error:", error.message)
        return res.status(500).json({ message: "Unable to fetch user details." })
    }
}

module.exports = {
    registerUserController,
    loginUserController,
    logoutUserController,
    getMeController
}
