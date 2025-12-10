import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { loginSuccess } from "../Store/usersSlice";

const Login = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const API_URL = process.env.REACT_APP_SERVER_URL;

const handleLogin = async (e) => {
  e.preventDefault();

  // === VALIDATION ===

  // 1) Empty fields
  if (!email.trim() || !password.trim()) {
    setMessageType("error");
    setMessage("❌ Please enter email and password.");
    return;
  }

  // 2) Validate email format
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    setMessageType("error");
    setMessage("❌ Please enter a valid email address.");
    return;
  }

  // 3) Password length
  if (password.length < 6) {
    setMessageType("error");
    setMessage("❌ Password must be at least 6 characters.");
    return;
  }

  // 4) Must include special character
  const specialCharRegex = /[@#$%^&*!]/;
  if (!specialCharRegex.test(password)) {
    setMessageType("error");
    setMessage("❌ Password must contain at least one special character (@#$%^&*!).");
    return;
  }

  // === IF VALID → Continue ===
  try {
    const res = await fetch(`${API_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await res.json();

    if (res.ok) {
      setMessageType("success");
      setMessage("✔ " + data.message);

      dispatch(loginSuccess(data.user));
      localStorage.setItem("user", JSON.stringify(data.user));

      setTimeout(() => {
        if (data.user.role === "customer") {
          navigate("/home");
        } else if (data.user.role === "owner") {
          navigate("/admin-dashboard");
        }
      }, 800);
    } else {
      setMessageType("error");
      setMessage("❌ " + data.message);
    }
  } catch (err) {
    setMessageType("error");
    setMessage("❌ Unable to login. Please try again.");
  }
};


  return (
    <div className="page">
      <main className="card">
        <h1 className="brand">Camping Rental System</h1>

        {message && (
          <div
            className={`alert ${messageType === "success" ? "alert-success" : "alert-error"}`}
          >
            {message}
          </div>
        )}

        <form onSubmit={handleLogin} noValidate>
          <label htmlFor="email">Email</label>
          <input
            className="input"
            id="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="password">Password</label>
          <input
            className="input"
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button className="btn" type="submit">
            Login
          </button>

          <div className="actions">
            <span className="link" onClick={() => navigate("/register")}>
              Register
            </span>
          </div>
        </form>

      
      </main>

      {/* CSS INSIDE COMPONENT */}
      <style>{`
        :root {
          --bg: #f4f6fb;
          --card: #ffffff;
          --text: #0f172a;
          --muted: #475569;
          --primary: #2563eb;
          --primary-700: #1d4ed8;
          --ring: rgba(37, 99, 235, .35);
          --border: #e5e7eb;
        }

        .page {
          min-height: 100vh;
          display: grid;
          place-items: center;
          padding: 24px;
          background:
            radial-gradient(80vw 80vw at -10% -10%, rgba(37,99,235,.10), transparent 60%),
            radial-gradient(60vw 60vw at 110% 10%, rgba(37,99,235,.12), transparent 55%),
            var(--bg);
        }

        .card {
          width: 100%;
          max-width: 420px;
          background: var(--card);
          border-radius: 20px;
          padding: 28px;
          box-shadow: 0 10px 30px rgba(37, 99, 235, .15),
                      0 2px 10px rgba(15, 23, 42, .06);
          border: 1px solid var(--border);
        }

        .brand {
          text-align: center;
          font-weight: 800;
          font-size: 1.55rem;
          margin-bottom: 18px;
        }

        label {
          display: block;
          font-size: .92rem;
          color: var(--muted);
          margin: 12px 0 6px;
        }

       .input{
  width: 100%;
  max-width: 100%;
  appearance:none;
  border:1px solid var(--border);
  border-radius:12px;
  height:44px;
  padding: 0 14px;
  font-size: 1rem;
  background:#fff;
  outline: none;
  box-sizing: border-box; /* ensures no overflow */
  display: block;
  transition: border-color .2s ease, box-shadow .2s ease;
}

        .input:focus {
          border-color: var(--primary);
          box-shadow: 0 0 0 4px var(--ring);
        }

        .btn {
          width: 100%;
          height: 46px;
          border: none;
          border-radius: 12px;
          margin-top: 18px;
          font-size: 1rem;
          font-weight: 700;
          color: white;
          cursor: pointer;
          background: linear-gradient(180deg, var(--primary), var(--primary-700));
          box-shadow: 0 8px 16px rgba(37,99,235,.25);
        }

        .btn:hover {
          filter: brightness(1.05);
        }

        .actions {
          text-align: center;
          margin-top: 14px;
        }

        .link {
          color: var(--primary);
          font-weight: 600;
          cursor: pointer;
        }

        .link:hover {
          text-decoration: underline;
        }

        .footer-note {
          margin-top: 14px;
          font-size: .85rem;
          color: var(--muted);
          text-align: center;
        }

        .alert {
          padding: 12px;
          border-radius: 10px;
          margin-bottom: 15px;
          font-size: .9rem;
          text-align: center;
        }
        .alert-success {
          background: #d4edda;
          color: #155724;
          border: 1px solid #c3e6cb;
        }
        .alert-error {
          background: #f8d7da;
          color: #721c24;
          border: 1px solid #f5c6cb;
        }

      `}</style>
    </div>
  );
};

export default Login;
