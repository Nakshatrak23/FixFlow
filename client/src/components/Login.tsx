
import { useState } from "react";
import { isAxiosError } from "axios";
import api from "../services/api";

interface LoginProps {
  onLogin: () => void;
}

function Login({ onLogin }: LoginProps) {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      if (isRegister) {
        await api.post("/auth/register", {
          name,
          email,
          password,
        });
      } else {
        await api.post("/auth/login", {
          email,
          password,
        });
      }

      onLogin();
    } catch (err: unknown) {
      if (isAxiosError(err)) {
        setError(
          err.response?.data?.message ||
          (isRegister
            ? "Registration failed. Please try again."
            : "Invalid email or password.")
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setIsRegister(!isRegister);
    setName("");
    setEmail("");
    setPassword("");
    setError("");
  };

  return (
    <div className="login-page">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>FixFlow</h1>

        <p className="login-subtitle">
          {isRegister
            ? "Create your FixFlow account"
            : "Sign in to manage your projects"}
        </p>

        {isRegister && (
          <>
            <label>Full name</label>
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Enter your name"
              minLength={2}
              maxLength={50}
              required
            />
          </>
        )}

        <label>Email address</label>
        <input
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="Enter your email"
          required
        />

        <label>Password</label>
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          minLength={isRegister ? 8 : undefined}
          required
        />

        {error && <p className="login-error">{error}</p>}

        <button type="submit" disabled={loading}>
          {loading
            ? "Please wait..."
            : isRegister
              ? "Create Account"
              : "Sign In"}
        </button>

        <p className="login-subtitle">
          {isRegister
            ? "Already have an account?"
            : "Don't have an account?"}

          {" "}
          <button
            type="button"
            onClick={switchMode}
            disabled={loading}
            style={{
              background: "none",
              border: "none",
              color: "#6366f1",
              cursor: "pointer",
              fontWeight: 600,
              padding: 0,
              width: "auto",
            }}
          >
            {isRegister ? "Sign In" : "Sign Up"}
          </button>
        </p>
      </form>
    </div>
  );
}

export default Login;
