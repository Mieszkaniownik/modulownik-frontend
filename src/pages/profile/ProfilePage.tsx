import { useEffect, useState } from "react";

import { leaderboardApi, usersApi } from "../../api";
import { useAuthStore } from "../../stores/auth-store";
import type { PointLog, UserStats } from "../../types";
import "./Profile.css";

export function ProfilePage() {
  const { user, fetchUser } = useAuthStore();
  const [stats, setStats] = useState<UserStats | null>(null);
  const [history, setHistory] = useState<PointLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    nickname: "",
    bio: "",
    faculty: "",
    yearOfStudy: "",
  });

  useEffect(() => {
    if (user) {
      setFormData({
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        nickname: user.nickname || "",
        bio: user.bio || "",
        faculty: user.faculty || "",
        yearOfStudy: user.yearOfStudy?.toString() || "",
      });
    }
  }, [user]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [statsData, historyData] = await Promise.all([
          leaderboardApi.getMyStats(),
          leaderboardApi.getMyHistory(10),
        ]);
        setStats(statsData);
        setHistory(Array.isArray(historyData) ? historyData : []);
      } catch (error) {
        console.error("Failed to load profile data:", error);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, []);

  const handleSave = async () => {
    if (!user) {
      return;
    }

    try {
      setSaving(true);
      await usersApi.update(user.id, {
        firstName: formData.firstName,
        lastName: formData.lastName,
        nickname: formData.nickname || undefined,
        bio: formData.bio || undefined,
        faculty: formData.faculty || undefined,
        yearOfStudy: formData.yearOfStudy
          ? Number.parseInt(formData.yearOfStudy, 10)
          : undefined,
      });
      await fetchUser();
      setEditing(false);
    } catch (error) {
      console.error("Failed to update profile:", error);
    } finally {
      setSaving(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const getActionLabel = (reason: string) => {
    const labels: Record<string, string> = {
      POST_CREATED: "Created a post",
      COMMENT_ADDED: "Added a comment",
      EVENT_CREATED: "Created an event",
      EVENT_ATTENDED: "Attended an event",
      ITEM_SOLD: "Sold an item",
      REACTION_RECEIVED: "Received a reaction",
      DAILY_LOGIN: "Daily login bonus",
    };
    return labels[reason] || reason;
  };

  if (!user) {
    return (
      <div className="profile-page">
        <div className="container">
          <div className="loading-state">
            <div className="atomic-spinner"></div>
            <p>Loading profile...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="container">
        {/* Header */}
        <header className="profile-header">
          <div className="profile-avatar">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.firstName} />
            ) : (
              <span className="avatar-placeholder">
                {user.firstName[0]}
                {user.lastName[0]}
              </span>
            )}
          </div>
          <div className="profile-info">
            <h1 className="profile-name">
              {user.firstName} {user.lastName}
            </h1>
            {user.nickname ? (
              <span className="profile-nickname">@{user.nickname}</span>
            ) : null}
            <div className="profile-badges">
              {user.isAdmin ? (
                <span className="badge badge-admin">Admin</span>
              ) : null}
              {user.isVerified ? (
                <span className="badge badge-verified">✓ Verified</span>
              ) : null}
              <span className="badge badge-points">★ {user.points} points</span>
            </div>
          </div>
          <button
            className="btn btn-secondary edit-btn"
            onClick={() => {
              setEditing(!editing);
            }}
          >
            {editing ? "Cancel" : "Edit Profile"}
          </button>
        </header>

        <div className="profile-content">
          {/* Profile Details */}
          <section className="profile-section profile-details">
            <h2>Profile Details</h2>
            {editing ? (
              <form
                className="edit-form"
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSave();
                }}
              >
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">First Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.firstName}
                      onChange={(e) => {
                        setFormData({ ...formData, firstName: e.target.value });
                      }}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Last Name</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.lastName}
                      onChange={(e) => {
                        setFormData({ ...formData, lastName: e.target.value });
                      }}
                      required
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Nickname</label>
                  <input
                    type="text"
                    className="form-input"
                    value={formData.nickname}
                    onChange={(e) => {
                      setFormData({ ...formData, nickname: e.target.value });
                    }}
                    placeholder="Optional display name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Bio</label>
                  <textarea
                    className="form-textarea"
                    value={formData.bio}
                    onChange={(e) => {
                      setFormData({ ...formData, bio: e.target.value });
                    }}
                    placeholder="Tell us about yourself..."
                    rows={3}
                  />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Faculty</label>
                    <input
                      type="text"
                      className="form-input"
                      value={formData.faculty}
                      onChange={(e) => {
                        setFormData({ ...formData, faculty: e.target.value });
                      }}
                      placeholder="e.g., W4N - Informatyka"
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Year of Study</label>
                    <input
                      type="number"
                      className="form-input"
                      min="1"
                      max="7"
                      value={formData.yearOfStudy}
                      onChange={(e) => {
                        setFormData({
                          ...formData,
                          yearOfStudy: e.target.value,
                        });
                      }}
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </form>
            ) : (
              <div className="details-grid">
                <div className="detail-item">
                  <span className="detail-label">Email</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                {user.studentId ? (
                  <div className="detail-item">
                    <span className="detail-label">Student ID</span>
                    <span className="detail-value">{user.studentId}</span>
                  </div>
                ) : null}
                {user.faculty ? (
                  <div className="detail-item">
                    <span className="detail-label">Faculty</span>
                    <span className="detail-value">{user.faculty}</span>
                  </div>
                ) : null}
                {user.yearOfStudy ? (
                  <div className="detail-item">
                    <span className="detail-label">Year of Study</span>
                    <span className="detail-value">{user.yearOfStudy}</span>
                  </div>
                ) : null}
                {user.bio ? (
                  <div className="detail-item full-width">
                    <span className="detail-label">Bio</span>
                    <span className="detail-value">{user.bio}</span>
                  </div>
                ) : null}
                <div className="detail-item">
                  <span className="detail-label">Member Since</span>
                  <span className="detail-value">
                    {formatDate(user.createdAt)}
                  </span>
                </div>
              </div>
            )}
          </section>

          {/* Stats */}
          <section className="profile-section profile-stats">
            <h2>Statistics</h2>
            {loading ? (
              <div className="loading-state small">
                <div className="atomic-spinner small"></div>
              </div>
            ) : stats ? (
              <div className="stats-grid">
                <div className="stat-card">
                  <span className="stat-icon">📝</span>
                  <span className="stat-value">{stats.postsCount}</span>
                  <span className="stat-label">Posts</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">💬</span>
                  <span className="stat-value">{stats.commentsCount}</span>
                  <span className="stat-label">Comments</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">📅</span>
                  <span className="stat-value">{stats.eventsCreated}</span>
                  <span className="stat-label">Events Created</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">🎉</span>
                  <span className="stat-value">{stats.eventsAttended}</span>
                  <span className="stat-label">Events Attended</span>
                </div>
                <div className="stat-card">
                  <span className="stat-icon">🛒</span>
                  <span className="stat-value">{stats.marketItemsSold}</span>
                  <span className="stat-label">Items Sold</span>
                </div>
                <div className="stat-card highlight">
                  <span className="stat-icon">⭐</span>
                  <span className="stat-value">{stats.totalPoints}</span>
                  <span className="stat-label">Total Points</span>
                </div>
              </div>
            ) : (
              <p className="no-data">No statistics available</p>
            )}
          </section>

          {/* Point History */}
          <section className="profile-section profile-history">
            <h2>Recent Activity</h2>
            {loading ? (
              <div className="loading-state small">
                <div className="atomic-spinner small"></div>
              </div>
            ) : history.length > 0 ? (
              <div className="history-list">
                {history.map((log) => (
                  <div key={log.id} className="history-item">
                    <div className="history-info">
                      <span className="history-action">
                        {getActionLabel(log.reason)}
                      </span>
                      <span className="history-date">
                        {formatDate(log.createdAt)}
                      </span>
                    </div>
                    <span
                      className={`history-points ${
                        log.points > 0 ? "positive" : "negative"
                      }`}
                    >
                      {log.points > 0 ? "+" : ""}
                      {log.points}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="no-data">No activity yet</p>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
