import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";

import { authApi } from "../../api";
import { useAuthStore } from "../../stores";
import "./Auth.css";

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");
  const { loginWithTokens } = useAuthStore();
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    "verifying",
  );
  const ran = useRef(false);

  useEffect(() => {
    if (ran.current || !token) {
      if (!token) {
        setStatus("error");
        setError("Missing verification token.");
      }
      return;
    }
    ran.current = true;

    void (async () => {
      try {
        const response = await authApi.verifyEmail(token);
        await loginWithTokens({
          token: response.token,
          refreshToken: response.refreshToken,
        });
        setStatus("success");
      } catch {
        setStatus("error");
        setError("Verification link is invalid or expired.");
      }
    })();
  }, [token, loginWithTokens]);

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-form-container">
          <div className="auth-form-wrapper">
            <div className="auth-header">
              <h1>Email Verification</h1>
            </div>

            {status === "verifying" ? (
              <p className="auth-message">Verifying your email address…</p>
            ) : null}

            {status === "success" ? (
              <div className="auth-success">
                <p>Your email is verified. You are now logged in.</p>
                <button
                  type="button"
                  className="btn btn-primary btn-lg btn-full"
                  onClick={() => void navigate("/")}
                >
                  Go to dashboard
                </button>
              </div>
            ) : null}

            {status === "error" ? (
              <div className="auth-error">
                <span>⚠️</span> {error}
              </div>
            ) : null}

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
