const mongoose = require('mongoose')

const blacklistTokenSchema = new mongoose.Schema({
    tokenHash: {
        type: String,
        required: true,
        select: false
    },
    expiresAt: {
        type: Date,
        required: true
    },
    token: {
        type: String,
        select: false
    }
}, {
    timestamps: true
})

blacklistTokenSchema.index({ tokenHash: 1 }, { unique: true, sparse: true })
blacklistTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 })

const tokenBlacklistModel = mongoose.model("blacklistTokens", blacklistTokenSchema)


module.exports = tokenBlacklistModel