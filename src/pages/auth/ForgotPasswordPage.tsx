import { KeyRound } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { authApi } from "../../api";
import "./Auth.css";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await authApi.forgotPassword(email);
      setSent(true);
    } catch {
      setError("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-form-container">
          <div className="auth-form-wrapper">
            <div className="auth-header">
              <h1>Reset Password</h1>
              <p>Enter your email and we&apos;ll send you a reset link.</p>
            </div>

            {sent ? (
              <div className="auth-success">
                <p>
                  If an account exists for that email, a password reset link has
                  been sent.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="auth-form">
                {error ? (
                  <div className="auth-error">
                    <span>⚠️</span> {error}
                  </div>
                ) : null}

                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-input"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                    }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary btn-lg btn-full"
                >
                  <KeyRound size={20} />
                  Send reset link
                </button>
              </form>
            )}

            <div className="auth-footer">
              <p>
                <Link to="/login">Back to login</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
