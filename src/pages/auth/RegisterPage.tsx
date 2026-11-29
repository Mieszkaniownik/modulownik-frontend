import { Eye, EyeOff, UserPlus } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";

import { useAuthStore } from "../../stores";
import "./Auth.css";

export function RegisterPage() {
  const { register, isLoading } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    nickname: "",
  });
  const [validationError, setValidationError] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [registered, setRegistered] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError("");
    setError(null);

    if (!/^[\p{L}\p{N}_.-]{3,32}$/u.test(formData.nickname)) {
      setValidationError(
        "Nickname must be 3-32 characters: letters, digits, _ . or -",
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setValidationError("Passwords do not match");
      return;
    }

    if (formData.password.length < 8) {
      setValidationError("Password must be at least 8 characters");
      return;
    }

    try {
      await register({
        email: formData.email,
        password: formData.password,
        nickname: formData.nickname,
      });
      setRegistered(true);
    } catch {
      setError("Registration failed. Please try again.");
    }
  };

  if (registered) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-form-container">
            <div className="auth-form-wrapper">
              <div className="auth-header">
                <h1>Check your inbox</h1>
                <p>
                  We sent a verification link to{" "}
                  <strong>{formData.email}</strong>. Click it to activate your
                  account.
                </p>
              </div>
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

  return (
    <div className="auth-page">
      <div className="auth-container">
        {/* Left Side - Decorative */}
        <div className="auth-visual">
          <div className="visual-content">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="Modułownik"
              className="auth-logo"
            />
            <h2>Join the Community!</h2>
            <p>Create an account and connect with your dorm neighbors.</p>
            <div className="decorative-circles">
              <div className="circle circle-1"></div>
              <div className="circle circle-2"></div>
              <div className="circle circle-3"></div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-form-container">
          <div className="auth-form-wrapper">
            <div className="auth-header">
              <h1>Sign Up</h1>
              <p>Create your account to get started</p>
            </div>

            {error || validationError ? (
              <div className="auth-error">
                <span>⚠️</span> {error || validationError}
              </div>
            ) : null}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label className="form-label">Nickname</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="nickname"
                  minLength={3}
                  maxLength={32}
                  value={formData.nickname}
                  onChange={(e) => {
                    setFormData({ ...formData, nickname: e.target.value });
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email Address</label>
                <input
                  type="email"
                  className="form-input"
                  placeholder="your@email.com"
                  value={formData.email}
                  onChange={(e) => {
                    setFormData({ ...formData, email: e.target.value });
                  }}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Password</label>
                <div className="password-input-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    className="form-input"
                    placeholder="Min. 8 characters"
                    value={formData.password}
                    onChange={(e) => {
                      setFormData({ ...formData, password: e.target.value });
                    }}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => {
                      setShowPassword(!showPassword);
                    }}
                  >
                    {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Confirm Password</label>
                <input
                  type="password"
                  className="form-input"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      confirmPassword: e.target.value,
                    });
                  }}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <span className="loading-text">Creating account...</span>
                ) : (
                  <>
                    <UserPlus size={20} />
                    Create Account
                  </>
                )}
              </button>
            </form>

            <p className="auth-legal">
              By creating an account you accept the{" "}
              <Link to="/terms">Terms</Link> and the{" "}
              <Link to="/privacy">Privacy Policy</Link>.
            </p>

            <div className="auth-footer">
              <p>
                Already have an account? <Link to="/login">Sign in</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
