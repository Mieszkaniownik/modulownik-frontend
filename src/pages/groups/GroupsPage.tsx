import {
  Calendar,
  Clock,
  Lock,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  UserMinus,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { groupsApi } from "../../api";
import { useAuthStore } from "../../stores/auth-store";
import type {
  CommunityGroup,
  CreateGroupDto,
  GroupCategory,
  GroupEvent,
  GroupMember,
  GroupMessage,
} from "../../types";
import "./Groups.css";

const GROUP_CATEGORIES: {
  value: GroupCategory;
  label: string;
  emoji: string;
}[] = [
  { value: "SOCIAL", label: "Social", emoji: "🎉" },
  { value: "STUDY", label: "Study", emoji: "📚" },
  { value: "HOBBY", label: "Hobby", emoji: "🎨" },
  { value: "SPORTS", label: "Sports", emoji: "⚽" },
  { value: "GAMING", label: "Gaming", emoji: "🎮" },
  { value: "MUSIC", label: "Music", emoji: "🎵" },
  { value: "ART", label: "Art", emoji: "🖼️" },
  { value: "FOOD", label: "Food", emoji: "🍕" },
  { value: "TRAVEL", label: "Travel", emoji: "✈️" },
  { value: "OTHER", label: "Other", emoji: "📦" },
];

const getCategoryEmoji = (category: GroupCategory): string => {
  return GROUP_CATEGORIES.find((c) => c.value === category)?.emoji || "📦";
};

export function GroupsPage() {
  const { user } = useAuthStore();
  const [groups, setGroups] = useState<CommunityGroup[]>([]);
  const [myGroups, setMyGroups] = useState<CommunityGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"discover" | "my">("discover");
  const [selectedGroup, setSelectedGroup] = useState<CommunityGroup | null>(
    null,
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<GroupCategory | "">("");

  const fetchGroups = useCallback(async () => {
    try {
      setLoading(true);
      const data = await groupsApi.getAll({
        category: categoryFilter || undefined,
      });
      setGroups(data);
    } catch (error) {
      console.error("Failed to fetch groups:", error);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter]);

  const fetchMyGroups = useCallback(async () => {
    try {
      setLoading(true);
      const data = await groupsApi.getMyGroups();
      setMyGroups(data);
    } catch (error) {
      console.error("Failed to fetch my groups:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === "discover") {
      void fetchGroups();
    } else {
      void fetchMyGroups();
    }
  }, [activeTab, fetchGroups, fetchMyGroups]);

  const handleCreate = async (data: CreateGroupDto) => {
    try {
      await groupsApi.create(data);
      setShowCreateModal(false);
      void fetchGroups();
      void fetchMyGroups();
    } catch (error) {
      console.error("Failed to create group:", error);
    }
  };

  const handleJoin = async (id: string) => {
    try {
      await groupsApi.join(id);
      void fetchGroups();
      void fetchMyGroups();
    } catch (error) {
      console.error("Failed to join group:", error);
    }
  };

  const handleLeave = async (id: string) => {
    try {
      await groupsApi.leave(id);
      void fetchGroups();
      void fetchMyGroups();
      setSelectedGroup(null);
    } catch (error) {
      console.error("Failed to leave group:", error);
    }
  };

  const displayGroups = activeTab === "discover" ? groups : myGroups;

  return (
    <div className="groups-page">
      <div className="groups-header">
        <h1>
          <Users size={32} /> Community Groups
        </h1>
        <button
          className="btn-primary"
          onClick={() => {
            setShowCreateModal(true);
          }}
        >
          <Plus size={20} /> Create Group
        </button>
      </div>

      <div className="groups-tabs">
        <button
          className={`tab-btn ${activeTab === "discover" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("discover");
          }}
        >
          🔍 Discover
        </button>
        <button
          className={`tab-btn ${activeTab === "my" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("my");
          }}
        >
          👤 My Groups
        </button>
      </div>

      {activeTab === "discover" && (
        <div className="groups-filters">
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value as GroupCategory | "");
            }}
          >
            <option value="">All Categories</option>
            {GROUP_CATEGORIES.map((cat) => (
              <option key={cat.value} value={cat.value}>
                {cat.emoji} {cat.label}
              </option>
            ))}
          </select>
        </div>
      )}

      {loading ? (
        <div className="loading-spinner">
          <Clock size={48} />
        </div>
      ) : displayGroups.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">👥</div>
          <h2>
            {activeTab === "discover"
              ? "No groups found"
              : "You haven't joined any groups"}
          </h2>
          <p>
            {activeTab === "discover"
              ? "Be the first to create a group!"
              : "Discover and join groups to connect with others!"}
          </p>
        </div>
      ) : (
        <div className="groups-grid">
          {displayGroups.map((group) => (
            <div
              key={group.id}
              className="group-card"
              onClick={() => {
                setSelectedGroup(group);
              }}
            >
              <div className="group-card-image">
                {group.imageUrl ? (
                  <img src={group.imageUrl} alt={group.name} />
                ) : (
                  getCategoryEmoji(group.category)
                )}
                {group.isPrivate ? (
                  <span className="group-private-badge">
                    <Lock size={12} /> Private
                  </span>
                ) : null}
              </div>
              <div className="group-card-content">
                <h3>{group.name}</h3>
                <span className="group-category">
                  {getCategoryEmoji(group.category)} {group.category}
                </span>
                {group.description ? (
                  <p>{group.description.slice(0, 100)}...</p>
                ) : null}
                <div className="group-stats">
                  <div className="group-stat">
                    <Users size={14} />
                    {group._count?.members || 0} members
                  </div>
                  <div className="group-stat">
                    <MessageCircle size={14} />
                    {group._count?.messages || 0} messages
                  </div>
                  <div className="group-stat">
                    <Calendar size={14} />
                    {group._count?.events || 0} events
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal ? (
        <CreateGroupModal
          onClose={() => {
            setShowCreateModal(false);
          }}
          onCreate={handleCreate}
        />
      ) : null}

      {selectedGroup ? (
        <GroupDetailModal
          group={selectedGroup}
          currentUserId={user?.id}
          onClose={() => {
            setSelectedGroup(null);
          }}
          onJoin={handleJoin}
          onLeave={handleLeave}
        />
      ) : null}
    </div>
  );
}

function CreateGroupModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateGroupDto) => void;
}) {
  const [formData, setFormData] = useState<CreateGroupDto>({
    name: "",
    category: "SOCIAL",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="group-modal-overlay" onClick={onClose}>
      <div
        className="group-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="group-modal-header">
          <div className="group-modal-title">
            <h2>Create a Group</h2>
          </div>
          <button className="group-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="group-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Group Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => {
                  setFormData({ ...formData, name: e.target.value });
                }}
                placeholder="e.g., PWr Board Gamers"
                required
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select
                value={formData.category}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    category: e.target.value as GroupCategory,
                  });
                }}
              >
                {GROUP_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.emoji} {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Description (optional)</label>
              <textarea
                value={formData.description || ""}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                }}
                placeholder="What is this group about?"
              />
            </div>
            <div className="form-group">
              <label>
                <input
                  type="checkbox"
                  checked={formData.isPrivate || false}
                  onChange={(e) => {
                    setFormData({ ...formData, isPrivate: e.target.checked });
                  }}
                />{" "}
                Private Group (invite only)
              </label>
            </div>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%" }}
            >
              Create Group
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function GroupDetailModal({
  group,
  currentUserId,
  onClose,
  onJoin,
  onLeave,
}: {
  group: CommunityGroup;
  currentUserId?: string;
  onClose: () => void;
  onJoin: (id: string) => void;
  onLeave: (id: string) => void;
}) {
  const [activeTab, setActiveTab] = useState<"chat" | "members" | "events">(
    "chat",
  );
  const [messages, setMessages] = useState<GroupMessage[]>([]);
  const [members, setMembers] = useState<GroupMember[]>([]);
  const [events, setEvents] = useState<GroupEvent[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);

  const isMember = group.members?.some((m) => m.userId === currentUserId);
  const isCreator = group.creatorId === currentUserId;

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        switch (activeTab) {
          case "chat": {
            const msgs = await groupsApi.getMessages(group.id);
            setMessages(msgs);

            break;
          }
          case "members": {
            const mems = await groupsApi.getMembers(group.id);
            setMembers(mems);

            break;
          }
          case "events": {
            const evts = await groupsApi.getEvents(group.id);
            setEvents(evts);

            break;
          }
          // No default
        }
      } catch (error) {
        console.error("Failed to fetch data:", error);
      } finally {
        setLoading(false);
      }
    };
    void fetchData();
  }, [activeTab, group.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) {
      return;
    }
    try {
      const message = await groupsApi.sendMessage(group.id, {
        content: newMessage,
      });
      setMessages([...messages, message]);
      setNewMessage("");
    } catch (error) {
      console.error("Failed to send message:", error);
    }
  };

  return (
    <div className="group-modal-overlay" onClick={onClose}>
      <div
        className="group-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="group-modal-header">
          <div className="group-modal-title">
            <h2>
              {getCategoryEmoji(group.category)} {group.name}
            </h2>
            <span className="group-category">{group.category}</span>
          </div>
          <button className="group-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="group-modal-body">
          {group.description ? (
            <p style={{ marginBottom: "var(--space-lg)" }}>
              {group.description}
            </p>
          ) : null}

          <div className="group-actions">
            {!isMember && !isCreator ? (
              <button
                className="btn-primary"
                onClick={() => {
                  onJoin(group.id);
                }}
              >
                <UserPlus size={18} /> Join Group
              </button>
            ) : (
              !isCreator && (
                <button
                  className="btn-danger"
                  onClick={() => {
                    onLeave(group.id);
                  }}
                >
                  <UserMinus size={18} /> Leave Group
                </button>
              )
            )}
          </div>

          <div className="group-detail-tabs">
            <button
              className={`group-tab ${activeTab === "chat" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("chat");
              }}
            >
              <MessageCircle size={16} /> Chat
            </button>
            <button
              className={`group-tab ${activeTab === "members" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("members");
              }}
            >
              <Users size={16} /> Members ({group._count?.members || 0})
            </button>
            <button
              className={`group-tab ${activeTab === "events" ? "active" : ""}`}
              onClick={() => {
                setActiveTab("events");
              }}
            >
              <Calendar size={16} /> Events ({group._count?.events || 0})
            </button>
          </div>

          {loading ? (
            <div className="loading-spinner">
              <Clock size={32} />
            </div>
          ) : activeTab === "chat" ? (
            <div className="messages-container">
              <div className="messages-list">
                {messages.length === 0 ? (
                  <p style={{ textAlign: "center", opacity: 0.6 }}>
                    No messages yet
                  </p>
                ) : (
                  messages.map((message) => (
                    <div key={message.id} className="message">
                      <div className="message-header">
                        <span className="message-author">
                          {message.author?.nickname ||
                            message.author?.firstName ||
                            "User"}
                        </span>
                        <span className="message-time">
                          {new Date(message.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="message-content">{message.content}</p>
                    </div>
                  ))
                )}
              </div>
              {isMember || isCreator ? (
                <form className="message-form" onSubmit={handleSendMessage}>
                  <input
                    type="text"
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                    }}
                    placeholder="Type a message..."
                  />
                  <button type="submit" className="btn-primary">
                    <Send size={16} />
                  </button>
                </form>
              ) : null}
            </div>
          ) : activeTab === "members" ? (
            <div className="members-list">
              {members.map((member) => (
                <div key={member.id} className="member-item">
                  <div className="member-info">
                    <div className="member-avatar">
                      {(member.user?.nickname ||
                        member.user?.firstName)?.[0]?.toUpperCase() || "?"}
                    </div>
                    <span>
                      {member.user?.nickname || member.user?.firstName}
                    </span>
                  </div>
                  <span className={`member-role ${member.role.toLowerCase()}`}>
                    {member.role}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <div className="events-list">
              {events.length === 0 ? (
                <p style={{ textAlign: "center", opacity: 0.6 }}>
                  No upcoming events
                </p>
              ) : (
                events.map((event) => (
                  <div key={event.id} className="event-card">
                    <h4>{event.title}</h4>
                    <div className="event-meta">
                      <div className="event-meta-item">
                        <Calendar size={14} />
                        {new Date(event.startTime).toLocaleDateString()}
                      </div>
                      <div className="event-meta-item">
                        <Clock size={14} />
                        {new Date(event.startTime).toLocaleTimeString()}
                      </div>
                      {event.location ? (
                        <div className="event-meta-item">
                          <MapPin size={14} />
                          {event.location}
                        </div>
                      ) : null}
                      <div className="event-meta-item">
                        <Users size={14} />
                        {event._count?.attendees || 0} attending
                      </div>
                    </div>
                    {event.description ? <p>{event.description}</p> : null}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default GroupsPage;
