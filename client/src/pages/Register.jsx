import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("customer");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");

  const API_URL = process.env.REACT_APP_SERVER_URL;

  const handleRegister = async (e) => {
    e.preventDefault();

    const specialCharRegex = /[!@#$%^&*(),.?":{}|<>]/;
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    // 1) Required fields
    if (!name.trim() || !email.trim() || !password || !confirmPassword) {
      setMessageType("error");
      setMessage("Please fill in all fields.");
      return;
    }

    // 2) Email format
    if (!emailRegex.test(email.trim())) {
      setMessageType("error");
      setMessage("Please enter a valid email address.");
      return;
    }

    // 3) Password length
    if (password.length < 6) {
      setMessageType("error");
      setMessage("Password must be at least 6 characters.");
      return;
    }

    // 4) Special character requirement
    if (!specialCharRegex.test(password)) {
      setMessageType("error");
      setMessage(
        "Password must contain at least one special character (!,@,#,$,%,^,* etc)."
      );
      return;
    }

    // 5) Confirm password match
    if (password !== confirmPassword) {
      setMessageType("error");
      setMessage("Passwords did not match!");
      return;
    }

    try {
      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          password,
          role,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        setMessageType("success");
        setMessage(data.message || "Account created successfully!");
        setName("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setRole("customer");

        setTimeout(() => {
          navigate("/");
        }, 1200);
      } else {
        setMessageType("error");
        setMessage(data.message || "Error registering user.");
      }
    } catch (err) {
      console.error(err);
      setMessageType("error");
      setMessage("Error registering user. Please try again.");
    }
  };

  return (
    <div className="page">
      <main className="card" role="main" aria-labelledby="brand-title">
        <h1 id="brand-title" className="brand">
          Create your account
        </h1>

        {message && (
          <p
            className={`msg ${
              messageType === "error" ? "error" : "success"
            }`}
            role="alert"
          >
            {messageType === "error" ? "❌ " : "✅ "}
            {message}
          </p>
        )}

        <form onSubmit={handleRegister} noValidate>
          <label htmlFor="email">Email</label>
          <input
            className="input"
            id="email"
            name="email"
            type="email"
            placeholder="you@example.com"
            autoComplete="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <label htmlFor="name">Full Name</label>
          <input
            className="input"
            id="name"
            name="name"
            type="text"
            placeholder="camping_fan"
            autoComplete="name"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <label htmlFor="password">Password</label>
          <input
            className="input"
            id="password"
            name="password"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            minLength={6}
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <label htmlFor="confirm">Confirm Password</label>
          <input
            className="input"
            id="confirm"
            name="confirm"
            type="password"
            placeholder="••••••••"
            autoComplete="new-password"
            minLength={6}
            required
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <button className="btn" type="submit">
            Register
          </button>

          <div className="actions">
            <span className="hint">
              Already have an account?{" "}
              <span className="link" onClick={() => navigate("/")}>
                Login
              </span>
            </span>
          </div>
        </form>
      </main>

      {/* Scoped CSS */}
      <style>{`
        :root{
          --bg: #f4f6fb;
          --card: #ffffff;
          --text: #0f172a;
          --muted: #475569;
          --primary: #2563eb;
          --primary-700: #1d4ed8;
          --ring: rgba(37, 99, 235, .35);
          --border: #e5e7eb;
          --error: #dc2626;
          --success: #16a34a;
        }

        .page{
          min-height:100vh;
          margin:0;
          font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Ubuntu, Cantarell, Noto Sans, Helvetica, Arial, "Apple Color Emoji", "Segoe UI Emoji";
          color:var(--text);
          background:
            radial-gradient(80vw 80vw at -10% -10%, rgba(37,99,235,.10), transparent 60%),
            radial-gradient(60vw 60vw at 110% 10%, rgba(37,99,235,.12), transparent 55%),
            var(--bg);
          display:grid;
          place-items:center;
          padding:24px;
        }

        .card{
          width: 100%;
          max-width: 480px;
          background: var(--card);
          border-radius: 20px;
          padding: 28px 26px 24px;
          box-shadow: 0 10px 30px rgba(37, 99, 235, .15), 0 2px 10px rgba(15, 23, 42, .06);
          border: 1px solid var(--border);
        }

        .brand{
          margin: 6px 0 18px;
          text-align:center;
          font-weight: 800;
          letter-spacing: .2px;
          line-height: 1.2;
          font-size: 1.55rem;
        }

        label{
          display:block;
          font-size:.92rem;
          color:var(--muted);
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
          box-sizing: border-box;
          display: block;
          transition: border-color .2s ease, box-shadow .2s ease;
        }

        .input:focus{
          border-color: var(--primary);
          box-shadow: 0 0 0 4px var(--ring);
        }

        .btn{
          display:block;
          width:100%;
          border:0;
          height: 46px;
          margin-top:18px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 1rem;
          cursor:pointer;
          background: linear-gradient(180deg, var(--primary), var(--primary-700));
          color:#fff;
          box-shadow: 0 8px 16px rgba(37,99,235,.25);
          transition: transform .05s ease, filter .15s ease, box-shadow .15s ease;
        }
        .btn:hover{ filter: brightness(1.02); box-shadow: 0 10px 18px rgba(37,99,235,.3);} 
        .btn:active{ transform: translateY(1px); }

        .actions{ text-align:center; margin-top: 14px; }
        .link{ color: var(--primary); text-decoration:none; font-weight:600; cursor:pointer; }
        .link:hover{ text-decoration:underline; }

        .hint{ font-size:.85rem; color:var(--muted); margin-top:10px; }

        .msg{
          font-size:.9rem;
          margin-top:10px;
          margin-bottom:4px;
        }
        .msg.error{ color:var(--error); }
        .msg.success{ color:var(--success); }
      `}</style>
    </div>
  );
};

export default Register;
