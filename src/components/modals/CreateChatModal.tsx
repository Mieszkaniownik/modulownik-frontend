import {
  MessageSquare,
  Search,
  User as UserIcon,
  Users,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { chatApi, usersApi } from "../../api";
import { useAuthStore } from "../../stores/auth-store";
import type { User } from "../../types";
import "../modals/Modal.css";
import "./CreateChatModal.css";

interface CreateChatModalProps {
  isOpen: boolean;
  onClose: () => void;
  onChatCreated: (chatId: string) => void;
}

export function CreateChatModal({
  isOpen,
  onClose,
  onChatCreated,
}: CreateChatModalProps) {
  const { user: currentUser } = useAuthStore();
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [groupName, setGroupName] = useState("");
  const [isGroup, setIsGroup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await usersApi.getAll();
      // Filter out current user
      setUsers(data.filter((u) => u.id !== currentUser?.id));
      setFilteredUsers(data.filter((u) => u.id !== currentUser?.id));
    } catch (error) {
      console.error("Failed to fetch users:", error);
    } finally {
      setLoading(false);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    if (isOpen) {
      void fetchUsers();
    }
  }, [isOpen, fetchUsers]);

  useEffect(() => {
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      setFilteredUsers(
        users.filter(
          (u) =>
            u.firstName.toLowerCase().includes(query) ||
            u.lastName.toLowerCase().includes(query) ||
            u.nickname?.toLowerCase().includes(query) ||
            u.email.toLowerCase().includes(query),
        ),
      );
    } else {
      setFilteredUsers(users);
    }
  }, [searchQuery, users]);

  const handleSelectUser = (user: User) => {
    if (selectedUsers.some((u) => u.id === user.id)) {
      setSelectedUsers(selectedUsers.filter((u) => u.id !== user.id));
    } else {
      setSelectedUsers([...selectedUsers, user]);
    }
  };

  const handleClose = () => {
    setSelectedUsers([]);
    setSearchQuery("");
    setGroupName("");
    setIsGroup(false);
    onClose();
  };

  const handleCreate = async () => {
    if (selectedUsers.length === 0) {
      return;
    }

    try {
      setCreating(true);
      const participantIds = selectedUsers.map((u) => u.id);
      const chat = await chatApi.createRoom(
        participantIds,
        isGroup ? groupName : undefined,
        isGroup || selectedUsers.length > 1,
      );
      onChatCreated(chat.id);
      handleClose();
    } catch (error) {
      console.error("Failed to create chat:", error);
    } finally {
      setCreating(false);
    }
  };

  if (!isOpen) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={handleClose}>
      <div
        className="modal-content create-chat-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="modal-header">
          <h2>
            <MessageSquare size={24} />
            New Chat
          </h2>
          <button className="modal-close" onClick={handleClose}>
            <X size={24} />
          </button>
        </div>

        <div className="modal-body">
          {/* Group Toggle */}
          <div className="chat-type-toggle">
            <button
              className={`type-btn ${isGroup ? "" : "active"}`}
              onClick={() => {
                setIsGroup(false);
              }}
            >
              <UserIcon size={18} />
              Direct Message
            </button>
            <button
              className={`type-btn ${isGroup ? "active" : ""}`}
              onClick={() => {
                setIsGroup(true);
              }}
            >
              <Users size={18} />
              Group Chat
            </button>
          </div>

          {/* Group Name Input */}
          {isGroup ? (
            <div className="form-group">
              <label>Group Name</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => {
                  setGroupName(e.target.value);
                }}
                placeholder="Enter group name..."
              />
            </div>
          ) : null}

          {/* Search */}
          <div className="search-wrapper">
            <Search size={18} />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              placeholder="Search users..."
            />
          </div>

          {/* Selected Users */}
          {selectedUsers.length > 0 && (
            <div className="selected-users">
              {selectedUsers.map((user) => (
                <span key={user.id} className="selected-user-chip">
                  {user.firstName}
                  <button
                    onClick={() => {
                      handleSelectUser(user);
                    }}
                  >
                    <X size={14} />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Users List */}
          <div className="users-list">
            {loading ? (
              <div className="users-loading">
                <div className="atomic-spinner small"></div>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="users-empty">
                <UserIcon size={32} />
                <p>No users found</p>
              </div>
            ) : (
              filteredUsers.map((user) => (
                <button
                  key={user.id}
                  className={`user-item ${
                    selectedUsers.some((u) => u.id === user.id)
                      ? "selected"
                      : ""
                  }`}
                  onClick={() => {
                    handleSelectUser(user);
                  }}
                >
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
                  <div className="user-info">
                    <span className="user-name">
                      {user.firstName} {user.lastName}
                    </span>
                    {user.nickname ? (
                      <span className="user-nickname">@{user.nickname}</span>
                    ) : null}
                  </div>
                  <div className="user-check">
                    {selectedUsers.some((u) => u.id === user.id) && "✓"}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={handleClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleCreate}
            disabled={selectedUsers.length === 0 || creating}
          >
            {creating ? "Creating..." : "Start Chat"}
          </button>
        </div>
      </div>
    </div>
  );
}
