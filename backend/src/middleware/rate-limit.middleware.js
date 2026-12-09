const { rateLimit } = require("express-rate-limit");

const authRateLimit = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many authentication attempts. Please try again later." }
});

const generationRateLimit = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 5,
    keyGenerator: (req) => req.user.id,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Report generation limit reached. Please try again later." }
});

const resumePdfRateLimit = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 3,
    keyGenerator: (req) => req.user.id,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Resume PDF generation limit reached. Please try again later." }
});

module.exports = { authRateLimit, generationRateLimit, resumePdfRateLimit };
