
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { Resend } = require("resend");
const LoginOTP = require("../Models/LoginOTP");

const OTP_EXPIRY_MINUTES = 5;
const RESEND_COOLDOWN_SECONDS = 60;
const MAX_OTP_ATTEMPTS = 5;
const MAX_RESENDS = 5;

const resend = new Resend(process.env.RESEND_API_KEY);

const sendOTPEmail = async (email, otp) => {
    if (!process.env.RESEND_API_KEY) {
        throw new Error("Resend API key is not configured");
    }

    const { data, error } = await resend.emails.send({
        from: process.env.RESEND_FROM_EMAIL || "Task Management System <onboarding@resend.dev>",
        to: email,
        subject: "Your Task Management System Login OTP",
        text: `Your login verification code is ${otp}.

This code expires in ${OTP_EXPIRY_MINUTES} minutes.

Do not share this code with anyone.`,
        html: `
            <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h2>Task Management System</h2>
                <p>Your login verification code is:</p>
                <h1 style="letter-spacing: 8px;">${otp}</h1>
                <p>This code expires in ${OTP_EXPIRY_MINUTES} minutes.</p>
                <p>Do not share this code with anyone.</p>
            </div>
        `,
    });

    if (error) {
        throw new Error(error.message || "Resend email delivery failed");
    }

    return data;
};

const createAndSendOTP = async (user, provider) => {
    if (!user || !user._id || !user.email) {
        throw new Error("Valid user details are required");
    }

    if (!["local", "google", "github"].includes(provider)) {
        throw new Error("Invalid authentication provider");
    }

    const email = user.email.trim().toLowerCase();

    await LoginOTP.deleteMany({
        userId: user._id,
        provider,
    });

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const challengeId = crypto.randomUUID();
    const now = new Date();

    const challenge = new LoginOTP({
        challengeId,
        userId: user._id,
        email,
        otpHash,
        provider,
        attempts: 0,
        resendCount: 0,
        expiresAt: new Date(
            now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
        ),
        lastSentAt: now,
    });

    await challenge.save();

    try {
        await sendOTPEmail(email, otp);
    } catch (error) {
        await LoginOTP.deleteOne({ challengeId });
        console.error("OTP Email Error:", error);
        throw new Error("Unable to send OTP email. Please try again.");
    }

    return {
        success: true,
        challengeId,
        message: "OTP sent successfully",
        expiresIn: OTP_EXPIRY_MINUTES * 60,
        resendAfter: RESEND_COOLDOWN_SECONDS,
    };
};

const verifyOTP = async (challengeId, enteredOTP) => {
    if (
        typeof challengeId !== "string" ||
        typeof enteredOTP !== "string" ||
        !/^\d{6}$/.test(enteredOTP)
    ) {
        return {
            success: false,
            message: "Invalid verification details",
        };
    }

    const challenge = await LoginOTP.findOne({ challengeId });

    if (!challenge) {
        return {
            success: false,
            message: "OTP session not found. Please log in again.",
        };
    }

    const now = new Date();

    if (challenge.expiresAt <= now) {
        await LoginOTP.deleteOne({ _id: challenge._id });

        return {
            success: false,
            message: "OTP expired. Please log in again.",
        };
    }

    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
        await LoginOTP.deleteOne({ _id: challenge._id });

        return {
            success: false,
            message: "Maximum OTP attempts exceeded. Please log in again.",
        };
    }

    const isValid = await bcrypt.compare(
        enteredOTP,
        challenge.otpHash
    );

    if (!isValid) {
        const updatedChallenge = await LoginOTP.findOneAndUpdate(
            {
                _id: challenge._id,
                expiresAt: { $gt: now },
                attempts: { $lt: MAX_OTP_ATTEMPTS },
            },
            {
                $inc: { attempts: 1 },
            },
            {
                new: true,
            }
        );

        if (!updatedChallenge) {
            return {
                success: false,
                message: "OTP expired or maximum attempts exceeded.",
            };
        }

        const remainingAttempts =
            MAX_OTP_ATTEMPTS - updatedChallenge.attempts;

        if (remainingAttempts <= 0) {
            await LoginOTP.deleteOne({ _id: challenge._id });

            return {
                success: false,
                message: "Maximum OTP attempts exceeded. Please log in again.",
            };
        }

        return {
            success: false,
            message: `Incorrect OTP. ${remainingAttempts} attempts remaining.`,
        };
    }

    const consumedChallenge = await LoginOTP.findOneAndDelete({
        _id: challenge._id,
        otpHash: challenge.otpHash,
        expiresAt: { $gt: now },
        attempts: { $lt: MAX_OTP_ATTEMPTS },
    });

    if (!consumedChallenge) {
        return {
            success: false,
            message: "OTP has already been used or expired. Please log in again.",
        };
    }

    return {
        success: true,
        userId: consumedChallenge.userId,
        provider: consumedChallenge.provider,
    };
};

const resendOTP = async (challengeId) => {
    if (typeof challengeId !== "string") {
        return {
            success: false,
            message: "Invalid OTP session",
        };
    }

    const challenge = await LoginOTP.findOne({ challengeId });

    if (!challenge) {
        return {
            success: false,
            message: "OTP session not found. Please log in again.",
        };
    }

    const now = new Date();

    if (challenge.expiresAt <= now) {
        await LoginOTP.deleteOne({ _id: challenge._id });

        return {
            success: false,
            message: "OTP expired. Please log in again.",
        };
    }

    if (challenge.attempts >= MAX_OTP_ATTEMPTS) {
        await LoginOTP.deleteOne({ _id: challenge._id });

        return {
            success: false,
            message: "Maximum OTP attempts exceeded. Please log in again.",
        };
    }

    if (challenge.resendCount >= MAX_RESENDS) {
        return {
            success: false,
            message: "Maximum OTP resend limit reached. Please log in again.",
        };
    }

    const elapsedSeconds =
        (now.getTime() - challenge.lastSentAt.getTime()) / 1000;

    if (elapsedSeconds < RESEND_COOLDOWN_SECONDS) {
        return {
            success: false,
            message: "Please wait before requesting another OTP.",
            retryAfter: Math.ceil(
                RESEND_COOLDOWN_SECONDS - elapsedSeconds
            ),
        };
    }

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);

    const updatedChallenge = await LoginOTP.findOneAndUpdate(
        {
            _id: challenge._id,
            expiresAt: { $gt: now },
            attempts: { $lt: MAX_OTP_ATTEMPTS },
            resendCount: { $lt: MAX_RESENDS },
            lastSentAt: {
                $lte: new Date(
                    now.getTime() - RESEND_COOLDOWN_SECONDS * 1000
                ),
            },
        },
        {
            $set: {
                otpHash,
                lastSentAt: now,
                expiresAt: new Date(
                    now.getTime() + OTP_EXPIRY_MINUTES * 60 * 1000
                ),
            },
            $inc: {
                resendCount: 1,
            },
        },
        {
            new: true,
        }
    );

    if (!updatedChallenge) {
        return {
            success: false,
            message: "Please wait before requesting another OTP.",
        };
    }

    try {
        await sendOTPEmail(updatedChallenge.email, otp);
    } catch (error) {
        console.error("Resend OTP Email Error:", error);

        await LoginOTP.deleteOne({
            _id: updatedChallenge._id,
        });

        return {
            success: false,
            message: "Unable to send OTP. Please log in again.",
        };
    }

    return {
        success: true,
        message: "A new OTP has been sent",
        expiresIn: OTP_EXPIRY_MINUTES * 60,
        resendAfter: RESEND_COOLDOWN_SECONDS,
    };
};

module.exports = {
    createAndSendOTP,
    verifyOTP,
    resendOTP,
    OTP_EXPIRY_MINUTES,
    RESEND_COOLDOWN_SECONDS,
};
