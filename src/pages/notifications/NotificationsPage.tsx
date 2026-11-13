import {
  AlertCircle,
  Bell,
  Calendar,
  Check,
  CheckCheck,
  Heart,
  MessageSquare,
  ShoppingBag,
  Star,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";

import { notificationsApi } from "../../api";
import type { Notification } from "../../types";
import "./Notifications.css";

export function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationsApi.getAll();
      setNotifications(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to load notifications:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id: string) => {
    try {
      await notificationsApi.markAsRead(id);
      setNotifications((previous) =>
        previous.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
      );
    } catch (error) {
      console.error("Failed to mark as read:", error);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await notificationsApi.markAllAsRead();
      setNotifications((previous) =>
        previous.map((n) => ({ ...n, isRead: true })),
      );
    } catch (error) {
      console.error("Failed to mark all as read:", error);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await notificationsApi.delete(id);
      setNotifications((previous) => previous.filter((n) => n.id !== id));
    } catch (error) {
      console.error("Failed to delete notification:", error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case "NEW_COMMENT": {
        return <MessageSquare className="notification-icon comment" />;
      }
      case "NEW_REACTION": {
        return <Heart className="notification-icon reaction" />;
      }
      case "NEW_MESSAGE": {
        return <MessageSquare className="notification-icon message" />;
      }
      case "EVENT_REMINDER": {
        return <Calendar className="notification-icon event" />;
      }
      case "ITEM_INQUIRY": {
        return <ShoppingBag className="notification-icon market" />;
      }
      case "POINTS_EARNED": {
        return <Star className="notification-icon points" />;
      }
      case "ANNOUNCEMENT": {
        return <AlertCircle className="notification-icon announcement" />;
      }
      default: {
        return <Bell className="notification-icon system" />;
      }
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60_000);
    const hours = Math.floor(diff / 3_600_000);
    const days = Math.floor(diff / 86_400_000);

    if (minutes < 1) {
      return "Just now";
    }
    if (minutes < 60) {
      return `${String(minutes)}m ago`;
    }
    if (hours < 24) {
      return `${String(hours)}h ago`;
    }
    if (days < 7) {
      return `${String(days)}d ago`;
    }
    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  const filteredNotifications =
    filter === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <div className="notifications-page">
      <div className="container">
        <header className="notifications-header">
          <div className="header-title">
            <Bell className="header-icon" />
            <h1>Notifications</h1>
            {unreadCount > 0 && (
              <span className="unread-badge">{unreadCount}</span>
            )}
          </div>
          <div className="header-actions">
            <div className="filter-tabs">
              <button
                className={`filter-tab ${filter === "all" ? "active" : ""}`}
                onClick={() => {
                  setFilter("all");
                }}
              >
                All
              </button>
              <button
                className={`filter-tab ${filter === "unread" ? "active" : ""}`}
                onClick={() => {
                  setFilter("unread");
                }}
              >
                Unread
              </button>
            </div>
            {unreadCount > 0 && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={handleMarkAllAsRead}
              >
                <CheckCheck size={16} />
                Mark all read
              </button>
            )}
          </div>
        </header>

        <div className="notifications-list">
          {loading ? (
            <div className="notifications-loading">
              <div className="atomic-spinner"></div>
              <p>Loading notifications...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="notifications-empty">
              <Bell size={48} />
              <h3>No notifications</h3>
              <p>
                {filter === "unread"
                  ? "You're all caught up!"
                  : "You don't have any notifications yet"}
              </p>
            </div>
          ) : (
            filteredNotifications.map((notification) => (
              <div
                key={notification.id}
                className={`notification-item ${
                  notification.isRead ? "" : "unread"
                }`}
              >
                <div className="notification-icon-wrapper">
                  {getIcon(notification.type)}
                </div>
                <div className="notification-content">
                  <h4 className="notification-title">{notification.title}</h4>
                  <p className="notification-message">{notification.message}</p>
                  <span className="notification-time">
                    {formatTime(notification.createdAt)}
                  </span>
                </div>
                <div className="notification-actions">
                  {!notification.isRead && (
                    <button
                      className="action-btn"
                      onClick={async () => handleMarkAsRead(notification.id)}
                      title="Mark as read"
                    >
                      <Check size={18} />
                    </button>
                  )}
                  <button
                    className="action-btn delete"
                    onClick={async () => handleDelete(notification.id)}
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
