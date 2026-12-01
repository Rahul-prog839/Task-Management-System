
const mongoose = require("mongoose");
const authModel = require("./Model");

const loginOTPSchema = new mongoose.Schema(
    {
        challengeId: {
            type: String,
            required: true,
            unique: true,
            index: true,
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            required: true,
            ref: "Authentication",
        },
        email: {
            type: String,
            required: true,
        },
        otpHash: {
            type: String,
            required: true,
        },
        provider: {
            type: String,
            enum: ["local", "google", "github"],
            required: true,
        },
        attempts: {
            type: Number,
            default: 0,
        },
        resendCount: {
            type: Number,
            default: 0,
        },
        expiresAt: {
            type: Date,
            required: true,
        },
        lastSentAt: {
            type: Date,
            default: Date.now,
        },
    },
    {
        timestamps: true,
    }
);

loginOTPSchema.index(
    { expiresAt: 1 },
    { expireAfterSeconds: 0 }
);

const LoginOTP =
    authModel.db.models.LoginOTP ||
    authModel.db.model("LoginOTP", loginOTPSchema);

module.exports = LoginOTP;
