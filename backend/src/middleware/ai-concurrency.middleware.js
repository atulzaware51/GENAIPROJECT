const MAX_CONCURRENT_AI_REQUESTS = 2;
let activeRequests = 0;

function limitAiConcurrency(req, res, next) {
    if (activeRequests >= MAX_CONCURRENT_AI_REQUESTS) {
        res.set("Retry-After", "30");
        return res.status(503).json({ message: "AI services are busy. Please try again shortly." });
    }

    activeRequests += 1;
    let released = false;
    const release = () => {
        if (released) return;
        released = true;
        activeRequests -= 1;
    };

    res.once("finish", release);
    res.once("close", release);
    return next();
}

module.exports = { limitAiConcurrency };
