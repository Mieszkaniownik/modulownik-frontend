import {
  Bell,
  ChevronRight,
  Eye,
  LogOut,
  Moon,
  Settings,
  Shield,
  Sun,
  Trash2,
} from "lucide-react";
import { useState } from "react";

import { useAuthStore, useThemeStore } from "../../stores";
import "./Settings.css";

export function SettingsPage() {
  const { logout } = useAuthStore();
  const { theme, setTheme } = useThemeStore();
  const [settings, setSettings] = useState({
    emailNotifications: true,
    pushNotifications: true,
    showEmail: false,
    showRoom: true,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleToggle = (key: keyof typeof settings) => {
    setSettings((previous) => ({
      ...previous,
      [key]: !previous[key],
    }));
  };

  const handleDeleteAccount = () => {
    // Would call API to delete account
    // eslint-disable-next-line no-alert
    alert("Account deletion would be implemented here");
    setShowDeleteConfirm(false);
  };

  return (
    <div className="settings-page">
      <div className="container">
        <header className="settings-header">
          <Settings className="header-icon" />
          <h1>Settings</h1>
        </header>

        <div className="settings-sections">
          {/* Notifications */}
          <section className="settings-section">
            <h2 className="section-title">
              <Bell size={20} />
              Notifications
            </h2>
            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Email Notifications</span>
                  <span className="setting-description">
                    Receive updates via email
                  </span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={settings.emailNotifications}
                    onChange={() => {
                      handleToggle("emailNotifications");
                    }}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Push Notifications</span>
                  <span className="setting-description">
                    Receive browser push notifications
                  </span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={settings.pushNotifications}
                    onChange={() => {
                      handleToggle("pushNotifications");
                    }}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          </section>

          {/* Privacy */}
          <section className="settings-section">
            <h2 className="section-title">
              <Shield size={20} />
              Privacy
            </h2>
            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Show Email</span>
                  <span className="setting-description">
                    Allow others to see your email address
                  </span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={settings.showEmail}
                    onChange={() => {
                      handleToggle("showEmail");
                    }}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">Show Room Location</span>
                  <span className="setting-description">
                    Display your room info on your profile
                  </span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={settings.showRoom}
                    onChange={() => {
                      handleToggle("showRoom");
                    }}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          </section>

          {/* Appearance */}
          <section className="settings-section">
            <h2 className="section-title">
              <Eye size={20} />
              Appearance
            </h2>
            <div className="settings-list">
              <div className="setting-item">
                <div className="setting-info">
                  <span className="setting-label">
                    {theme === "dark" ? <Moon size={18} /> : <Sun size={18} />}
                    Dark Mode
                  </span>
                  <span className="setting-description">
                    Switch between light and dark theme
                  </span>
                </div>
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={theme === "dark"}
                    onChange={() => {
                      setTheme(theme === "dark" ? "light" : "dark");
                    }}
                  />
                  <span className="toggle-slider"></span>
                </label>
              </div>
            </div>
          </section>

          {/* Account */}
          <section className="settings-section">
            <h2 className="section-title">
              <Shield size={20} />
              Account
            </h2>
            <div className="settings-list">
              <button className="setting-item clickable" onClick={logout}>
                <div className="setting-info">
                  <span className="setting-label">
                    <LogOut size={18} />
                    Log Out
                  </span>
                  <span className="setting-description">
                    Sign out of your account
                  </span>
                </div>
                <ChevronRight size={20} />
              </button>
              <button
                className="setting-item clickable danger"
                onClick={() => {
                  setShowDeleteConfirm(true);
                }}
              >
                <div className="setting-info">
                  <span className="setting-label">
                    <Trash2 size={18} />
                    Delete Account
                  </span>
                  <span className="setting-description">
                    Permanently delete your account and data
                  </span>
                </div>
                <ChevronRight size={20} />
              </button>
            </div>
          </section>

          {/* App Info */}
          <section className="settings-section app-info">
            <div className="app-version">
              <span>Modułownik v1.0.0</span>
              <span className="separator">•</span>
              <span>Made with ☢️ in Wrocław</span>
            </div>
            <p className="copyright">
              © 2025 Modułownik. For PWr students, by PWr students.
            </p>
          </section>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm ? (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowDeleteConfirm(false);
          }}
        >
          <div
            className="modal-content delete-modal"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <div className="modal-icon danger">
              <Trash2 size={32} />
            </div>
            <h3>Delete Account?</h3>
            <p>
              This action cannot be undone. All your data, posts, and history
              will be permanently deleted.
            </p>
            <div className="modal-actions">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  setShowDeleteConfirm(false);
                }}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDeleteAccount}>
                Delete Account
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
