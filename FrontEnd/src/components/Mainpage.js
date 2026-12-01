
import { auth, googleProvider } from "../firebase";
import { signInWithPopup } from "firebase/auth";
import React, { useState } from "react";
import "../App.css";
import { FaGithub } from "react-icons/fa";
import { FcGoogle } from "react-icons/fc";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function Mainpage({ toast, signIn }) {
  const [users, setUsers] = useState({
    userName: "",
    email: "",
    password: "",
  });

  const [userLogin, setUserLogin] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const API_URL = process.env.REACT_APP_API_URL;

  const googleAuth = async () => {
    try {
      setLoading(true);

      const result = await signInWithPopup(auth, googleProvider);
      const idToken = await result.user.getIdToken();

      const response = await axios.post(
        `${API_URL}/firebase-login`,
        { idToken },
        { withCredentials: true }
      );

      if (response.data.success) {
        toast.success("Google account verified. OTP sent.");

        navigate("/VerifyOTP", {
          state: {
            challengeId: response.data.challengeId,
            provider: "google",
          },
        });
      }
    } catch (error) {
      console.error("Google Login Error:", error);

      toast.error(
        error.response?.data?.message || "Google login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const githubAuth = () => {
    window.location.href = `${API_URL}/github`;
  };

  const openForgotPass = () => {
    navigate("/ForgotPass");
  };

  const handleOnchange = (e) => {
    setUsers({
      ...users,
      [e.target.name]: e.target.value,
    });
  };

  const handleUserLogin = (e) => {
    setUserLogin({
      ...userLogin,
      [e.target.name]: e.target.value,
    });
  };

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!userLogin.email || !userLogin.password) {
      toast.error("Enter your email and password");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/login`,
        userLogin,
        { withCredentials: true }
      );

      if (response.data.success) {
        setUserLogin({
          email: "",
          password: "",
        });

        toast.success("OTP sent to your registered email");

        navigate("/VerifyOTP", {
          state: {
            challengeId: response.data.challengeId,
            provider: "local",
          },
        });
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Login failed"
      );
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!users.userName || !users.email || !users.password) {
      toast.error("Please fill in all fields");
      return;
    }

    try {
      setLoading(true);

      const response = await axios.post(
        `${API_URL}/register`,
        users
      );

      if (response.data.success) {
        toast.success("Registered successfully");

        setUsers({
          userName: "",
          email: "",
          password: "",
        });

        signIn();
      }
    } catch (error) {
      toast.error(
        error.response?.data?.message || "Registration failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className="form-container sign-up">
        <form onSubmit={handleRegister}>
          <h1>Create Account</h1>

          <div className="social-icons">
            <button
              type="button"
              onClick={googleAuth}
              className="icon"
              disabled={loading}
            >
              <FcGoogle size={22} />
            </button>

            <button
              type="button"
              onClick={githubAuth}
              className="icon"
              disabled={loading}
            >
              <FaGithub size={22} />
            </button>
          </div>

          <span>or use your email for registration</span>

          <input
            type="text"
            placeholder="Username"
            id="userName"
            name="userName"
            value={users.userName}
            onChange={handleOnchange}
          />

          <input
            type="email"
            placeholder="Email"
            id="email"
            name="email"
            value={users.email}
            onChange={handleOnchange}
          />

          <input
            type="password"
            placeholder="Password"
            id="password"
            name="password"
            value={users.password}
            onChange={handleOnchange}
          />

          <button className="bt" type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Sign Up"}
          </button>
        </form>
      </div>

      <div className="form-container sign-in">
        <form onSubmit={handleLogin}>
          <h1>Sign In</h1>

          <div className="social-icons">
            <button
              type="button"
              onClick={googleAuth}
              className="icon"
              disabled={loading}
            >
              <FcGoogle size={22} />
            </button>

            <button
              type="button"
              onClick={githubAuth}
              className="icon"
              disabled={loading}
            >
              <FaGithub size={22} />
            </button>
          </div>

          <span>or use your email and password</span>

          <input
            type="email"
            name="email"
            value={userLogin.email}
            onChange={handleUserLogin}
            placeholder="Email"
          />

          <input
            type="password"
            name="password"
            value={userLogin.password}
            onChange={handleUserLogin}
            placeholder="Password"
          />

          <a
            href="/ForgotPass"
            onClick={(e) => {
              e.preventDefault();
              openForgotPass();
            }}
          >
            Forgot your password?
          </a>

          <button className="bt" type="submit" disabled={loading}>
            {loading ? "Please wait..." : "Sign In"}
          </button>
        </form>
      </div>
    </>
  );
}
