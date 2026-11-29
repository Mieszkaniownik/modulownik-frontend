import { KeyRound } from "lucide-react";
import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import { locationsApi } from "../../api";
import { useAuthStore } from "../../stores";
import "./Onboarding.css";

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user, fetchUser } = useAuthStore();
  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (code.trim().length === 0) {
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await locationsApi.joinRoomByInviteCode(code.trim());
      await fetchUser();
      void navigate("/");
    } catch {
      setError(
        "That invite code did not work. Check it and try again, or ask your room admin for a new one.",
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">
        <header className="onboarding-header">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Modułownik"
            className="onboarding-logo"
          />
          <h1>Join your room</h1>
          <p>
            {user ? `Hi ${user.firstName}! ` : ""}
            Enter the invite code for your room to connect with your module.
          </p>
        </header>

        {error ? (
          <div className="retro-alert retro-alert-error">{error}</div>
        ) : null}

        <section className="onboarding-step">
          <h2>
            <KeyRound size={18} /> Room invite code
          </h2>
          <form
            className="onboarding-inline-form"
            onSubmit={(event) => void handleSubmit(event)}
          >
            <input
              type="text"
              className="retro-input"
              placeholder="e.g. K7M2XQ9R"
              maxLength={16}
              autoComplete="off"
              autoCapitalize="characters"
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
              }}
            />
            <button
              type="submit"
              className="btn btn-outline btn-sm"
              disabled={code.trim().length === 0 || saving}
            >
              {saving ? "Joining…" : "Join room"}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
