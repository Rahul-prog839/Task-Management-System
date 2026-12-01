
const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

require("dotenv").config();
require("./passport");

const express = require("express");
const nodemailer = require("nodemailer");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const authModel = require("./Models/Model");
const bcrypt = require("bcrypt");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const passport = require("passport");
const firebaseAuth = require("./firebaseAdmin");
const rateLimit = require("express-rate-limit");

const {
  createAndSendOTP,
  verifyOTP,
  resendOTP,
} = require("./Services/loginOTPService");

const TodoRoutes = require("./Routes/TodoRoutes");
const NoteRoutes = require("./Routes/NoteRoutes");
const TaskRoutes = require("./Routes/TaskRoutes");

const PORT = process.env.PORT || 8080;
const app = express();

app.set("trust proxy", 1);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many login attempts. Please try again later.",
  },
});

const otpLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many OTP requests. Please try again later.",
  },
});

app.use([
  cors({
    origin: process.env.FRONTEND_DOMAIN,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  }),
  express.json(),
  express.urlencoded({ extended: true }),
]);

const sessionStore = new MongoStore({
  mongoUrl: process.env.MONGO_URL,
  collectionName: "session",
});

app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    store: sessionStore,
    cookie: {
      maxAge: 1000 * 60 * 60 * 24,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
    },
  })
);

app.use(passport.initialize());
app.use(passport.session());

app.get("/", (req, res) => {
  res.json("hello");
});

app.post("/register", async (req, res) => {
  try {
    const { userName, email, password } = req.body;

    if (!userName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await authModel.findOne({
      email: normalizedEmail,
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newAuth = new authModel({
      userName: userName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const savedUser = await newAuth.save();

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      user: {
        userName: savedUser.userName,
        email: savedUser.email,
      },
    });
  } catch (err) {
    console.error("Registration Error:", err);

    return res.status(500).json({
      success: false,
      message: "Unable to register. Please try again.",
    });
  }
});

app.post("/firebase-login", loginLimiter, async (req, res) => {
  try {
    const { idToken } = req.body;

    if (!idToken) {
      return res.status(400).json({
        success: false,
        message: "Firebase token is required",
      });
    }

    const decodedToken = await firebaseAuth.verifyIdToken(idToken);

    const email = decodedToken.email?.trim().toLowerCase();

    if (!email || !decodedToken.email_verified) {
      return res.status(401).json({
        success: false,
        message: "Verified Google email is required",
      });
    }

    let user = await authModel.findOne({
      googleId: decodedToken.uid,
    });

    if (!user) {
      user = await authModel.findOne({ email });

      if (user) {
        user.googleId = decodedToken.uid;
      } else {
        user = new authModel({
          userName: decodedToken.name || "Google User",
          email,
          googleId: decodedToken.uid,
          picUrl: decodedToken.picture || null,
        });
      }
    }

    user.userName = decodedToken.name || user.userName;
    user.picUrl = decodedToken.picture || user.picUrl;

    await user.save();

    const otpResult = await createAndSendOTP(user, "google");

    return res.json({
      success: true,
      message: "Google account verified. OTP sent to your email.",
      challengeId: otpResult.challengeId,
      expiresIn: otpResult.expiresIn,
      resendAfter: otpResult.resendAfter,
    });
  } catch (error) {
    console.error("Firebase Login Error:", error);

    return res.status(401).json({
      success: false,
      message: error.message || "Google authentication failed",
    });
  }
});

app.get(
  "/github",
  loginLimiter,
  passport.authenticate("github", {
    scope: ["user:email"],
  })
);

app.get("/github/callback", (req, res, next) => {
  passport.authenticate("github", async (err, user, info) => {
    try {
      if (err || !user) {
        console.error("GitHub Authentication Error:", err || info);

        const failureUrl = new URL("/", process.env.FRONTEND_DOMAIN);
        failureUrl.searchParams.set(
          "authError",
          "GitHub authentication failed"
        );

        return res.redirect(failureUrl.toString());
      }

      const otpResult = await createAndSendOTP(user, "github");

      const verifyUrl = new URL(
        "/VerifyOTP",
        process.env.FRONTEND_DOMAIN
      );

      verifyUrl.searchParams.set(
        "challengeId",
        otpResult.challengeId
      );

      verifyUrl.searchParams.set("provider", "github");

      return res.redirect(verifyUrl.toString());
    } catch (error) {
      console.error("GitHub OTP Error:", error);

      const failureUrl = new URL("/", process.env.FRONTEND_DOMAIN);
      failureUrl.searchParams.set(
        "authError",
        "Unable to send verification OTP"
      );

      return res.redirect(failureUrl.toString());
    }
  })(req, res, next);
});

app.post("/login", loginLimiter, (req, res, next) => {
  passport.authenticate("local", async (err, user, info) => {
    try {
      if (err) {
        return next(err);
      }

      if (!user) {
        return res.status(401).json({
          success: false,
          message: info?.message || "Invalid email or password",
        });
      }

      const otpResult = await createAndSendOTP(user, "local");

      return res.json({
        success: true,
        message: "Password verified. OTP sent to your email.",
        challengeId: otpResult.challengeId,
        expiresIn: otpResult.expiresIn,
        resendAfter: otpResult.resendAfter,
      });
    } catch (error) {
      console.error("Login OTP Error:", error);

      return res.status(500).json({
        success: false,
        message: error.message || "Unable to send OTP",
      });
    }
  })(req, res, next);
});

app.post("/verify-otp", otpLimiter, async (req, res) => {
  try {
    const { challengeId, otp } = req.body;

    if (!challengeId || !otp) {
      return res.status(400).json({
        success: false,
        message: "Challenge ID and OTP are required",
      });
    }

    const result = await verifyOTP(
      challengeId,
      String(otp)
    );

    if (!result.success) {
      return res.status(401).json(result);
    }

    const user = await authModel.findById(result.userId);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    req.logIn(user, (err) => {
      if (err) {
        console.error("Session Creation Error:", err);

        return res.status(500).json({
          success: false,
          message: "Unable to establish login session",
        });
      }

      return res.json({
        success: true,
        message: "Two-factor authentication successful",
      });
    });
  } catch (error) {
    console.error("OTP Verification Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP. Please try again.",
    });
  }
});

app.post("/resend-otp", otpLimiter, async (req, res) => {
  try {
    const { challengeId } = req.body;

    if (!challengeId) {
      return res.status(400).json({
        success: false,
        message: "Challenge ID is required",
      });
    }

    const result = await resendOTP(challengeId);

    if (!result.success) {
      return res.status(400).json(result);
    }

    return res.json(result);
  } catch (error) {
    console.error("Resend OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP. Please try again.",
    });
  }
});

app.get("/logout", (req, res, next) => {
  req.logOut((err) => {
    if (err) {
      return next(err);
    }

    req.session.destroy((sessionError) => {
      if (sessionError) {
        return next(sessionError);
      }

      res.clearCookie("connect.sid");

      return res.json({
        success: true,
        message: "Successfully logged out",
      });
    });
  });
});

app.get("/getUser", (req, res) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({
      success: false,
      message: "Login Required",
    });
  }

  return res.json({
    userName: req.user.userName,
    email: req.user.email,
    picUrl: req.user.picUrl || null,
  });
});

app.post("/resetPassword/:id/:token", async (req, res) => {
  try {
    const { id, token } = req.params;
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        Status: "Password must be at least 6 characters",
      });
    }

    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET_KEY
    );

    if (decoded.id !== id) {
      return res.status(401).json({
        Status: "Invalid reset link",
      });
    }

    const user = await authModel.findById(id);

    if (!user) {
      return res.status(404).json({
        Status: "User not found",
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    user.password = hashedPassword;
    await user.save();

    return res.json({
      Status: "success",
      message: "Password updated successfully",
    });
  } catch (err) {
    console.error("Reset Password Error:", err);

    return res.status(400).json({
      Status: "Invalid or expired reset link",
    });
  }
});

app.post("/forgotpass", async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        Status: "Please enter your email",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const user = await authModel.findOne({
      email: normalizedEmail,
    });

    if (!user) {
      return res.status(404).json({
        Status: "Enter a valid email",
      });
    }

    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET_KEY,
      { expiresIn: "1d" }
    );

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: normalizedEmail,
      subject: "Forgot password for Task Management System",
      text: `${process.env.FRONTEND_DOMAIN}/ResetPass/${user._id}/${token}`,
    };

    await transporter.sendMail(mailOptions);

    return res.json({
      Status: "success",
      message: "Password reset link sent successfully",
    });
  } catch (error) {
    console.error("Forgot Password Error:", error);

    return res.status(500).json({
      Status: "error",
      message: "Unable to send reset email. Please try again.",
    });
  }
});

const authenticator = (req, res, next) => {
  if (!req.isAuthenticated()) {
    return res.status(401).json({
      error: "Login Required",
    });
  }

  next();
};

app.use("/todo", authenticator, TodoRoutes);
app.use("/note", authenticator, NoteRoutes);
app.use("/task", authenticator, TaskRoutes);

app.listen(PORT, () => {
  console.log(`Server Running On Port: ${PORT}`);
});

module.exports = app;
