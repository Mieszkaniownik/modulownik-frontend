import {
  ArrowRight,
  Calendar,
  MessageSquare,
  ShoppingBag,
  Star,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { eventsApi, leaderboardApi, postsApi } from "../../api";
import { useAuthStore } from "../../stores";
import type { Event, LeaderboardEntry, Post } from "../../types";
import "./Dashboard.css";

export function DashboardPage() {
  const { user, isAuthenticated } = useAuthStore();
  const [recentPosts, setRecentPosts] = useState<Post[]>([]);
  const [upcomingEvents, setUpcomingEvents] = useState<Event[]>([]);
  const [topUsers, setTopUsers] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsResult, eventsResult, leaderboardResult] =
          await Promise.allSettled([
            postsApi.getFeed({ limit: 3 }),
            eventsApi.getAll({ limit: 3 }),
            leaderboardApi.getLeaderboard("global", undefined, "all", 5),
          ]);

        if (postsResult.status === "fulfilled") {
          setRecentPosts(postsResult.value);
        }
        if (eventsResult.status === "fulfilled") {
          setUpcomingEvents(eventsResult.value);
        }
        if (leaderboardResult.status === "fulfilled") {
          setTopUsers(leaderboardResult.value);
        }
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    void fetchData();
  }, []);

  const quickActions = [
    {
      icon: MessageSquare,
      label: "Post Something",
      path: "/posts/new",
      color: "teal",
      description: "Share with your community",
    },
    {
      icon: Calendar,
      label: "Create Event",
      path: "/events/new",
      color: "tomato",
      description: "Organize a gathering",
    },
    {
      icon: ShoppingBag,
      label: "List Item",
      path: "/marketplace/new",
      color: "saffron",
      description: "Sell or give away items",
    },
    {
      icon: Trophy,
      label: "View Rankings",
      path: "/leaderboard",
      color: "coffee",
      description: "Check your position",
    },
  ];

  if (isLoading) {
    return (
      <div className="loading-screen">
        <div className="atomic-spinner">
          <div className="nucleus"></div>
          <div className="electron e1"></div>
          <div className="electron e2"></div>
          <div className="electron e3"></div>
        </div>
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-page">
      {/* Hero Section */}
      <section className="dashboard-hero">
        <div className="hero-background">
          <div className="hero-shape shape-1"></div>
          <div className="hero-shape shape-2"></div>
          <div className="hero-shape shape-3"></div>
        </div>
        <div className="hero-container">
          <div className="hero-content">
            <div className="hero-badge">
              <span>★ STUDENT HUB ★</span>
            </div>
            <h1 className="hero-title">
              {isAuthenticated && user ? (
                <>
                  Welcome back,
                  <span className="highlight">{user.firstName}!</span>
                </>
              ) : (
                <>
                  Welcome to
                  <span className="highlight">Modułownik!</span>
                </>
              )}
            </h1>
            <p className="hero-subtitle">
              Your retro-futuristic hub for everything dorm life. Connect,
              share, and thrive with your neighbors!
            </p>
            {!isAuthenticated && (
              <div className="hero-actions">
                <Link to="/register" className="btn btn-primary btn-lg">
                  Join the Community
                </Link>
                <Link to="/login" className="btn btn-outline btn-lg">
                  Sign In
                </Link>
              </div>
            )}
          </div>
          <div className="hero-visual">
            <img
              src={`${import.meta.env.BASE_URL}logo.png`}
              alt="Modułownik"
              className="hero-logo"
            />
          </div>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="dashboard-section">
        <div className="section-container">
          <h2 className="section-title">
            <span className="title-accent">Quick</span> Actions
          </h2>
          <div className="actions-grid">
            {quickActions.map((action) => (
              <Link
                key={action.path}
                to={action.path}
                className={`action-card action-${action.color}`}
              >
                <div className="action-icon">
                  <action.icon size={32} />
                </div>
                <div className="action-info">
                  <h3>{action.label}</h3>
                  <p>{action.description}</p>
                </div>
                <ArrowRight className="action-arrow" size={24} />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="dashboard-section">
        <div className="section-container">
          <div className="dashboard-grid">
            {/* Recent Posts */}
            <div className="dashboard-card">
              <div className="card-header">
                <h3>
                  <MessageSquare className="header-icon" />
                  Latest from Community
                </h3>
                <Link to="/posts" className="see-all-link">
                  See All <ArrowRight size={16} />
                </Link>
              </div>
              <div className="card-body">
                {recentPosts.length > 0 ? (
                  <div className="posts-list">
                    {recentPosts.map((post) => (
                      <Link
                        key={post.id}
                        to={`/posts/${post.id}`}
                        className="post-item"
                      >
                        <div className="post-meta">
                          <span
                            className={`post-type badge badge-${post.type.toLowerCase()}`}
                          >
                            {post.type}
                          </span>
                          <span className="post-date">
                            {new Date(post.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        <h4 className="post-title">{post.title}</h4>
                        <p className="post-excerpt">
                          {post.content.slice(0, 80)}...
                        </p>
                        <div className="post-stats">
                          <span>💬 {post._count?.comments || 0}</span>
                          <span>❤️ {post._count?.reactions || 0}</span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <span className="empty-icon">📝</span>
                    <p>No posts yet. Be the first!</p>
                    <Link to="/posts/new" className="btn btn-primary btn-sm">
                      Create Post
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Upcoming Events */}
            <div className="dashboard-card">
              <div className="card-header">
                <h3>
                  <Calendar className="header-icon" />
                  Upcoming Events
                </h3>
                <Link to="/events" className="see-all-link">
                  See All <ArrowRight size={16} />
                </Link>
              </div>
              <div className="card-body">
                {upcomingEvents.length > 0 ? (
                  <div className="events-list">
                    {upcomingEvents.map((event) => (
                      <Link
                        key={event.id}
                        to={`/events/${event.id}`}
                        className="event-item"
                      >
                        <div className="event-date-badge">
                          <span className="month">
                            {new Date(event.startTime).toLocaleDateString(
                              "en",
                              { month: "short" },
                            )}
                          </span>
                          <span className="day">
                            {new Date(event.startTime).getDate()}
                          </span>
                        </div>
                        <div className="event-info">
                          <h4 className="event-title">{event.title}</h4>
                          <p className="event-location">
                            {event.location || "TBD"}
                          </p>
                          <span
                            className={`badge badge-${event.scope.toLowerCase()}`}
                          >
                            {event.scope}
                          </span>
                        </div>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <div className="empty-state">
                    <span className="empty-icon">🎉</span>
                    <p>No upcoming events.</p>
                    <Link to="/events/new" className="btn btn-secondary btn-sm">
                      Create Event
                    </Link>
                  </div>
                )}
              </div>
            </div>

            {/* Leaderboard */}
            <div className="dashboard-card leaderboard-card">
              <div className="card-header">
                <h3>
                  <TrendingUp className="header-icon" />
                  Top Contributors
                </h3>
                <Link to="/leaderboard" className="see-all-link">
                  Full Rankings <ArrowRight size={16} />
                </Link>
              </div>
              <div className="card-body">
                <div className="leaderboard-list">
                  {topUsers.map((entry, index) => (
                    <div
                      key={entry.userId}
                      className={`leaderboard-item rank-${String(index + 1)}`}
                    >
                      <div className="rank-badge">
                        {index === 0
                          ? "🥇"
                          : index === 1
                            ? "🥈"
                            : index === 2
                              ? "🥉"
                              : `#${String(index + 1)}`}
                      </div>
                      <div className="user-info">
                        <div className="user-avatar">
                          {entry.avatarUrl ? (
                            <img src={entry.avatarUrl} alt={entry.firstName} />
                          ) : (
                            <span>
                              {entry.firstName[0]}
                              {entry.lastName[0]}
                            </span>
                          )}
                        </div>
                        <span className="user-name">
                          {entry.nickname ||
                            `${entry.firstName} ${entry.lastName[0]}.`}
                        </span>
                      </div>
                      <div className="user-points">
                        <Star size={14} />
                        {entry.points}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
