import { useEffect, useState } from "react";

import { leaderboardApi } from "../../api";
import { useAuthStore } from "../../stores/auth-store";
import type { LeaderboardEntry } from "../../types";
import "./Leaderboard.css";

export function LeaderboardPage() {
  const { user } = useAuthStore();
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        setLoading(true);
        const data = await leaderboardApi.getLeaderboard();
        setEntries(Array.isArray(data) ? data : []);
      } catch (error_) {
        setError("Failed to load leaderboard");
        console.error(error_);
      } finally {
        setLoading(false);
      }
    };
    void fetchLeaderboard();
  }, []);

  const getMedal = (rank: number) => {
    switch (rank) {
      case 1: {
        return "🥇";
      }
      case 2: {
        return "🥈";
      }
      case 3: {
        return "🥉";
      }
      default: {
        return null;
      }
    }
  };

  const getRankClass = (rank: number) => {
    if (rank === 1) {
      return "rank-gold";
    }
    if (rank === 2) {
      return "rank-silver";
    }
    if (rank === 3) {
      return "rank-bronze";
    }
    return "";
  };

  const getDisplayName = (entry: LeaderboardEntry) => {
    if (entry.nickname) {
      return entry.nickname;
    }
    return `${entry.firstName} ${entry.lastName}`;
  };

  return (
    <div className="leaderboard-page">
      <div className="container">
        {/* Header */}
        <header className="leaderboard-header">
          <h1 className="page-title">Leaderboard</h1>
          <p className="page-subtitle">
            See who&apos;s on top of the rankings!
          </p>
        </header>

        {/* Content */}
        <div className="leaderboard-content">
          {loading ? (
            <div className="loading-state">
              <div className="atomic-spinner"></div>
              <p>Loading rankings...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <span className="error-icon">⚠️</span>
              <p>{error}</p>
            </div>
          ) : entries.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🏆</span>
              <h3>No Rankings Yet</h3>
              <p>Be the first to earn points and climb the leaderboard!</p>
            </div>
          ) : (
            <>
              {/* Top 3 Podium */}
              <div className="podium">
                {/* Second Place */}
                {entries[1] ? (
                  <div className="podium-item podium-silver">
                    <div className="podium-avatar">
                      <span className="medal">{getMedal(2)}</span>
                    </div>
                    <div className="podium-info">
                      <span className="podium-name">
                        {getDisplayName(entries[1])}
                      </span>
                      <span className="podium-points">
                        <span className="star">★</span> {entries[1].points}
                      </span>
                    </div>
                    <div className="podium-stand stand-2">2</div>
                  </div>
                ) : null}

                {/* First Place */}
                {entries[0] ? (
                  <div className="podium-item podium-gold">
                    <div className="podium-avatar">
                      <span className="medal">{getMedal(1)}</span>
                    </div>
                    <div className="podium-info">
                      <span className="podium-name">
                        {getDisplayName(entries[0])}
                      </span>
                      <span className="podium-points">
                        <span className="star">★</span> {entries[0].points}
                      </span>
                    </div>
                    <div className="podium-stand stand-1">1</div>
                  </div>
                ) : null}

                {/* Third Place */}
                {entries[2] ? (
                  <div className="podium-item podium-bronze">
                    <div className="podium-avatar">
                      <span className="medal">{getMedal(3)}</span>
                    </div>
                    <div className="podium-info">
                      <span className="podium-name">
                        {getDisplayName(entries[2])}
                      </span>
                      <span className="podium-points">
                        <span className="star">★</span> {entries[2].points}
                      </span>
                    </div>
                    <div className="podium-stand stand-3">3</div>
                  </div>
                ) : null}
              </div>

              {/* Rankings Table */}
              <div className="rankings-table">
                <div className="table-header">
                  <span className="col-rank">Rank</span>
                  <span className="col-user">User</span>
                  <span className="col-points">Points</span>
                </div>
                <div className="table-body">
                  {entries.slice(3).map((entry) => (
                    <div
                      key={entry.userId}
                      className={`table-row ${
                        user?.id === entry.userId ? "current-user" : ""
                      }`}
                    >
                      <span className={`col-rank ${getRankClass(entry.rank)}`}>
                        {getMedal(entry.rank) || `#${String(entry.rank)}`}
                      </span>
                      <span className="col-user">
                        {getDisplayName(entry)}
                        {user?.id === entry.userId && (
                          <span className="you-badge">You</span>
                        )}
                      </span>
                      <span className="col-points">
                        <span className="star">★</span>
                        {entry.points}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* User's Rank (if not in top entries) */}
              {user && !entries.some((e) => e.userId === user.id) ? (
                <div className="your-rank">
                  <span className="your-rank-label">Your Position</span>
                  <div className="your-rank-content">
                    <span className="your-rank-points">
                      <span className="star">★</span> {user.points || 0} points
                    </span>
                  </div>
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
