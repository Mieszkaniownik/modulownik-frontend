import { Check, Search, Shield, ShieldOff, Trash2, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { adminApi } from "../../api";
import type { AdminReport, AdminStats, AdminUser } from "../../api";
import "./Admin.css";
import { LocationsPanel } from "./LocationsPanel";

type Tab = "users" | "reports" | "locations";

export function AdminPage() {
  const [tab, setTab] = useState<Tab>("users");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [reports, setReports] = useState<AdminReport[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsData, usersData, reportsData] = await Promise.all([
        adminApi.getStats(),
        adminApi.listUsers(search),
        adminApi.listReports("PENDING"),
      ]);
      setStats(statsData);
      setUsers(usersData.items);
      setReports(reportsData);
    } catch {
      setError("Could not load moderation data.");
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleBan = async (user: AdminUser) => {
    try {
      const updated = await adminApi.setBan(user.id, !user.isBanned);
      setUsers((previous) =>
        previous.map((u) => (u.id === updated.id ? updated : u)),
      );
    } catch {
      setError("Could not update the user.");
    }
  };

  const handleReport = async (report: AdminReport, status: string) => {
    try {
      await adminApi.updateReport(report.id, status);
      setReports((previous) => previous.filter((r) => r.id !== report.id));
      if (stats) {
        setStats({
          ...stats,
          pendingReports: Math.max(0, stats.pendingReports - 1),
        });
      }
    } catch {
      setError("Could not update the report.");
    }
  };

  const handleDeletePost = async (report: AdminReport) => {
    if (!report.post) {
      return;
    }
    try {
      await adminApi.deletePost(report.post.id);
      await handleReport(report, "RESOLVED");
    } catch {
      setError("Could not delete the post.");
    }
  };

  const handleDeleteComment = async (report: AdminReport) => {
    if (!report.comment) {
      return;
    }
    try {
      await adminApi.deleteComment(report.comment.id);
      await handleReport(report, "RESOLVED");
    } catch {
      setError("Could not delete the comment.");
    }
  };

  const handleDeleteMessage = async (report: AdminReport) => {
    if (!report.message) {
      return;
    }
    try {
      await adminApi.deleteMessage(report.message.id);
      await handleReport(report, "RESOLVED");
    } catch {
      setError("Could not delete the message.");
    }
  };

  return (
    <div className="admin-page">
      <div className="container">
        <header className="admin-header">
          <Shield className="header-icon" />
          <div>
            <h1>Moderation</h1>
            <p>Manage users and handle reports.</p>
          </div>
        </header>

        {error ? (
          <div className="retro-alert retro-alert-error">{error}</div>
        ) : null}

        {stats ? (
          <div className="admin-stats">
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.users}</span>
              <span className="admin-stat-label">Users</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.posts}</span>
              <span className="admin-stat-label">Posts</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.marketItems}</span>
              <span className="admin-stat-label">Listings</span>
            </div>
            <div className="admin-stat">
              <span className="admin-stat-value">{stats.pendingReports}</span>
              <span className="admin-stat-label">Pending reports</span>
            </div>
          </div>
        ) : null}

        <div className="admin-tabs">
          <button
            type="button"
            className={`admin-tab ${tab === "users" ? "active" : ""}`}
            onClick={() => {
              setTab("users");
            }}
          >
            Users
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === "reports" ? "active" : ""}`}
            onClick={() => {
              setTab("reports");
            }}
          >
            Reports {reports.length > 0 ? `(${String(reports.length)})` : ""}
          </button>
          <button
            type="button"
            className={`admin-tab ${tab === "locations" ? "active" : ""}`}
            onClick={() => {
              setTab("locations");
            }}
          >
            Locations
          </button>
        </div>

        {loading ? <p className="admin-empty">Loading…</p> : null}

        {tab === "users" ? (
          <section className="admin-section">
            <div className="admin-search">
              <Search size={16} />
              <input
                type="search"
                placeholder="Search by email or name…"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
              />
            </div>
            <div className="admin-table">
              {users.map((user) => (
                <div key={user.id} className="admin-row">
                  <div className="admin-row-main">
                    <span className="admin-row-title">
                      {user.firstName} {user.lastName}
                      {user.isAdmin ? (
                        <span className="admin-badge">admin</span>
                      ) : null}
                      {user.isBanned ? (
                        <span className="admin-badge danger">banned</span>
                      ) : null}
                      {user.isVerified ? null : (
                        <span className="admin-badge muted">unverified</span>
                      )}
                    </span>
                    <span className="admin-row-sub">{user.email}</span>
                  </div>
                  <button
                    type="button"
                    className={`admin-action ${user.isBanned ? "" : "danger"}`}
                    onClick={() => void handleBan(user)}
                    disabled={user.isAdmin}
                  >
                    {user.isBanned ? (
                      <Shield size={16} />
                    ) : (
                      <ShieldOff size={16} />
                    )}
                    {user.isBanned ? "Unban" : "Ban"}
                  </button>
                </div>
              ))}
              {!loading && users.length === 0 ? (
                <p className="admin-empty">No users found.</p>
              ) : null}
            </div>
          </section>
        ) : null}

        {tab === "locations" ? <LocationsPanel /> : null}

        {tab === "reports" ? (
          <section className="admin-section">
            <div className="admin-table">
              {reports.map((report) => (
                <div key={report.id} className="admin-report">
                  <div className="admin-report-head">
                    <span className="admin-badge">{report.reason}</span>
                    <span className="admin-row-sub">
                      {new Date(report.createdAt).toLocaleString()}
                    </span>
                  </div>
                  {report.description ? (
                    <p className="admin-report-text">{report.description}</p>
                  ) : null}
                  {report.post ? (
                    <p className="admin-report-text muted">
                      Post:{" "}
                      {report.post.title ?? report.post.content?.slice(0, 120)}
                    </p>
                  ) : null}
                  {report.comment ? (
                    <p className="admin-report-text muted">
                      Comment: {report.comment.content.slice(0, 160)}
                    </p>
                  ) : null}
                  {report.message ? (
                    <p className="admin-report-text muted">
                      Message: {report.message.content.slice(0, 160)}
                    </p>
                  ) : null}
                  <p className="admin-row-sub">
                    Reported by {report.author?.email ?? "unknown"}
                    {report.reportedUser
                      ? ` · target ${report.reportedUser.email}`
                      : ""}
                  </p>
                  <div className="admin-report-actions">
                    <button
                      type="button"
                      className="admin-action"
                      onClick={() => void handleReport(report, "RESOLVED")}
                    >
                      <Check size={16} /> Resolve
                    </button>
                    <button
                      type="button"
                      className="admin-action"
                      onClick={() => void handleReport(report, "DISMISSED")}
                    >
                      <X size={16} /> Dismiss
                    </button>
                    {report.post ? (
                      <button
                        type="button"
                        className="admin-action danger"
                        onClick={() => void handleDeletePost(report)}
                      >
                        <Trash2 size={16} /> Delete post
                      </button>
                    ) : null}
                    {report.comment ? (
                      <button
                        type="button"
                        className="admin-action danger"
                        onClick={() => void handleDeleteComment(report)}
                      >
                        <Trash2 size={16} /> Delete comment
                      </button>
                    ) : null}
                    {report.message ? (
                      <button
                        type="button"
                        className="admin-action danger"
                        onClick={() => void handleDeleteMessage(report)}
                      >
                        <Trash2 size={16} /> Delete message
                      </button>
                    ) : null}
                  </div>
                </div>
              ))}
              {!loading && reports.length === 0 ? (
                <p className="admin-empty">
                  No pending reports. Nice and calm.
                </p>
              ) : null}
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
