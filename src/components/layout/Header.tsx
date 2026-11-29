import {
  Bell,
  Calendar,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  MessageSquare,
  Moon,
  Settings,
  Shield,
  ShoppingBag,
  Sun,
  Trophy,
  User,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import { notificationsApi } from "../../api";
import { useAuthStore, useThemeStore } from "../../stores";
import "./Header.css";

export function Header() {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { theme, toggleTheme } = useThemeStore();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    const fetchUnreadCount = async () => {
      try {
        const response = await notificationsApi.getUnreadCount();
        setUnreadCount(response.count || 0);
      } catch (error) {
        console.error("Failed to fetch unread count:", error);
      }
    };

    if (isAuthenticated) {
      void fetchUnreadCount();
      const interval = setInterval(() => {
        void fetchUnreadCount();
      }, 30_000);
      return () => {
        clearInterval(interval);
      };
    }
  }, [isAuthenticated]);

  const navItems = [
    { path: "/", label: "Home", icon: Home },
    { path: "/posts", label: "Feed", icon: MessageSquare },
    { path: "/chat", label: "Messages", icon: MessageCircle },
    { path: "/events", label: "Events", icon: Calendar },
    { path: "/marketplace", label: "Catalogue", icon: ShoppingBag },
    { path: "/module-space", label: "Module", icon: Users },
    { path: "/leaderboard", label: "Rankings", icon: Trophy },
    ...(user?.isAdmin
      ? [{ path: "/admin", label: "Moderation", icon: Shield }]
      : []),
  ];

  const isActive = (path: string) => {
    if (path === "/") {
      return location.pathname === "/";
    }
    return location.pathname.startsWith(path);
  };

  return (
    <header className="header">
      <div className="header-container">
        {/* Logo */}
        <Link to="/" className="header-logo">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Modułownik"
            className="logo-image"
          />
          <div className="logo-text">
            <span className="logo-main">MODUŁOWNIK</span>
          </div>
        </Link>

        {/* Desktop Navigation */}
        <nav className="header-nav desktop-nav">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`nav-link ${isActive(item.path) ? "active" : ""}`}
            >
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        {/* Auth Section */}
        <div className="header-auth">
          {/* Theme Toggle - Always visible */}
          <button
            onClick={toggleTheme}
            className="icon-btn theme-toggle"
            title={
              theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
            }
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {isAuthenticated && user ? (
            <div className="user-menu">
              <Link
                to="/notifications"
                className="icon-btn notification-btn"
                title="Notifications"
              >
                <Bell size={20} />
                {unreadCount > 0 && (
                  <span className="notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </Link>
              <Link to="/settings" className="icon-btn" title="Settings">
                <Settings size={20} />
              </Link>
              <Link to="/profile" className="user-profile">
                <div className="user-avatar">
                  {user.avatarUrl ? (
                    <img src={user.avatarUrl} alt={user.firstName} />
                  ) : (
                    <span>
                      {user.firstName[0]}
                      {user.lastName[0]}
                    </span>
                  )}
                </div>
                <span className="user-name">{user.firstName}</span>
                <span className="user-points">
                  <span className="points-icon">★</span>
                  {user.points}
                </span>
              </Link>
              <button onClick={logout} className="btn-logout" title="Logout">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="auth-buttons">
              <Link to="/login" className="btn btn-outline btn-sm">
                Log in
              </Link>
              <Link to="/register" className="btn btn-primary btn-sm">
                Sign Up
              </Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          className="mobile-menu-toggle"
          onClick={() => {
            setMobileMenuOpen(!mobileMenuOpen);
          }}
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Navigation */}
      <nav className={`mobile-nav ${mobileMenuOpen ? "open" : ""}`}>
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`mobile-nav-link ${isActive(item.path) ? "active" : ""}`}
            onClick={() => {
              setMobileMenuOpen(false);
            }}
          >
            <item.icon className="nav-icon" />
            <span>{item.label}</span>
          </Link>
        ))}

        {isAuthenticated ? (
          <>
            <Link
              to="/notifications"
              className={`mobile-nav-link ${
                isActive("/notifications") ? "active" : ""
              }`}
              onClick={() => {
                setMobileMenuOpen(false);
              }}
            >
              <Bell className="nav-icon" />
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="mobile-notification-badge">{unreadCount}</span>
              )}
            </Link>
            <Link
              to="/profile"
              className="mobile-nav-link"
              onClick={() => {
                setMobileMenuOpen(false);
              }}
            >
              <User className="nav-icon" />
              <span>Profile</span>
            </Link>
            <Link
              to="/settings"
              className={`mobile-nav-link ${
                isActive("/settings") ? "active" : ""
              }`}
              onClick={() => {
                setMobileMenuOpen(false);
              }}
            >
              <Settings className="nav-icon" />
              <span>Settings</span>
            </Link>
            <button
              onClick={() => {
                logout();
                setMobileMenuOpen(false);
              }}
              className="mobile-nav-link logout"
            >
              <LogOut className="nav-icon" />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <div className="mobile-auth">
            <Link
              to="/login"
              className="btn btn-outline"
              onClick={() => {
                setMobileMenuOpen(false);
              }}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="btn btn-primary"
              onClick={() => {
                setMobileMenuOpen(false);
              }}
            >
              Sign Up
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
