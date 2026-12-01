
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useLocation, useNavigate, useSearchParams } from "react-router-dom";

export default function VerifyOTP({ toast }) {
    const [otp, setOtp] = useState("");
    const [loading, setLoading] = useState(false);
    const [resending, setResending] = useState(false);
    const [countdown, setCountdown] = useState(60);

    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();

    const challengeId =
        location.state?.challengeId ||
        searchParams.get("challengeId");

    const provider =
        location.state?.provider ||
        searchParams.get("provider");

    const API_URL = process.env.REACT_APP_API_URL;

    useEffect(() => {
        if (!challengeId) {
            toast.error("Login session not found. Please log in again.");
            navigate("/", { replace: true });
        }
    }, [challengeId, navigate, toast]);

    useEffect(() => {
        if (countdown <= 0) return;

        const timer = setTimeout(() => {
            setCountdown((previous) => previous - 1);
        }, 1000);

        return () => clearTimeout(timer);
    }, [countdown]);

    const handleVerify = async (e) => {
        e.preventDefault();

        if (!/^\d{6}$/.test(otp)) {
            toast.error("Enter a valid 6-digit OTP");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                `${API_URL}/verify-otp`,
                {
                    challengeId,
                    otp,
                },
                { withCredentials: true }
            );

            if (response.data.success) {
                toast.success("Two-factor authentication successful");
                navigate("/Home", { replace: true });
            }
        } catch (error) {
            toast.error(
                error.response?.data?.message || "OTP verification failed"
            );
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        if (countdown > 0 || resending) return;

        try {
            setResending(true);

            const response = await axios.post(
                `${API_URL}/resend-otp`,
                { challengeId },
                { withCredentials: true }
            );

            if (response.data.success) {
                setOtp("");
                setCountdown(response.data.resendAfter || 60);
                toast.success("A new OTP has been sent to your email");
            }
        } catch (error) {
            const retryAfter = error.response?.data?.retryAfter;

            if (retryAfter) {
                setCountdown(retryAfter);
            }

            toast.error(
                error.response?.data?.message || "Unable to resend OTP"
            );
        } finally {
            setResending(false);
        }
    };

    if (!challengeId) return null;

    return (
        <div className="otp-page">
            <div className="otp-card">
                <div className="otp-icon">✉</div>

                <h1>Two-Factor Authentication</h1>

                <p>
                    We've sent a 6-digit verification code to your registered
                    email address.
                </p>

                {provider && (
                    <span className="otp-provider">
                        Signing in with {provider}
                    </span>
                )}

                <form onSubmit={handleVerify}>
                    <label htmlFor="otp">Enter verification code</label>

                    <input
                        id="otp"
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength="6"
                        placeholder="Enter 6-digit OTP"
                        value={otp}
                        onChange={(e) =>
                            setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                        }
                        required
                    />

                    <button type="submit" disabled={loading}>
                        {loading ? "Verifying..." : "Verify OTP"}
                    </button>
                </form>

                <div className="otp-resend">
                    <span>Didn't receive the code?</span>

                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={countdown > 0 || resending}
                    >
                        {resending
                            ? "Sending..."
                            : countdown > 0
                                ? `Resend OTP in ${countdown}s`
                                : "Resend OTP"}
                    </button>
                </div>

                <button
                    type="button"
                    className="otp-back"
                    onClick={() => navigate("/", { replace: true })}
                >
                    Back to Login
                </button>
            </div>
        </div>
    );
}
