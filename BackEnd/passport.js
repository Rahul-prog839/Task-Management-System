
const passport = require("passport");
require("dotenv").config();

const GitHubStrategy = require("passport-github2").Strategy;
const LocalStrategy = require("passport-local").Strategy;

const authModel = require("./Models/Model");
const bcrypt = require("bcrypt");

const githubCredentials = {
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL:
    process.env.GITHUB_CALLBACK_URL ||
    "http://localhost:8080/github/callback",
  scope: ["user:email"],
};

const githubCallback = async (
  accessToken,
  refreshToken,
  profile,
  cb
) => {
  try {
    const email = profile.emails?.[0]?.value?.trim().toLowerCase();

    if (!email) {
      return cb(new Error("GitHub email is unavailable"));
    }

    const githubPicture = profile.photos?.[0]?.value || "";

    const newUser = {
      userName: profile.displayName || profile.username,
      email,
      githubId: profile.id,
      picUrl: githubPicture,
    };

    let user = await authModel.findOne({
      githubId: profile.id,
    });

    if (user) {
      user.userName = newUser.userName;

      if (githubPicture) {
        user.picUrl = githubPicture;
      }

      await user.save();
      return cb(null, user);
    }

    user = await authModel.findOne({ email });

    if (user) {
      user.githubId = profile.id;

      if (githubPicture) {
        user.picUrl = githubPicture;
      }

      await user.save();
      return cb(null, user);
    }

    const savedUser = await authModel.create(newUser);
    return cb(null, savedUser);
  } catch (err) {
    return cb(err);
  }
};

const LocalStrategycallback = async (email, password, done) => {
  try {
    const user = await authModel.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!user) {
      return done(null, false, {
        message: "Email not registered",
      });
    }

    if (!user.password) {
      return done(null, false, {
        message: "Please set your password using Forgot Password first.",
      });
    }

    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return done(null, false, {
        message: "Incorrect password",
      });
    }

    return done(null, user);
  } catch (err) {
    return done(err);
  }
};

passport.use(
  new GitHubStrategy(githubCredentials, githubCallback)
);

passport.use(
  new LocalStrategy(
    { usernameField: "email" },
    LocalStrategycallback
  )
);

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser((userId, done) => {
  authModel
    .findById(userId)
    .then((user) => {
      done(null, user);
    })
    .catch((err) => {
      done(err);
    });
});

module.exports = passport;
