import { Flag, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { chatApi, reportsApi } from "../../api";
import { CreateChatModal } from "../../components/modals";
import { useAuthStore } from "../../stores/auth-store";
import type { ChatRoom, Message } from "../../types";
import "./Chat.css";

export function ChatPage() {
  const { user, token } = useAuthStore();
  const [rooms, setRooms] = useState<ChatRoom[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<ChatRoom | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [reportedMessages, setReportedMessages] = useState<Set<string>>(
    new Set(),
  );
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const handleReportMessage = async (messageId: string) => {
    try {
      await reportsApi.create({ reason: "HARASSMENT", messageId });
      setReportedMessages((previous) => new Set(previous).add(messageId));
    } catch {
    }
  };

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        setLoading(true);
        const data = await chatApi.getRooms();
        setRooms(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Failed to load chat rooms:", error);
      } finally {
        setLoading(false);
      }
    };
    void fetchRooms();
  }, []);

  useEffect(() => {
    if (selectedRoom) {
      const fetchMessages = async () => {
        try {
          const data = await chatApi.getMessages(selectedRoom.id);
          setMessages(Array.isArray(data) ? data : []);
        } catch (error) {
          console.error("Failed to load messages:", error);
        }
      };
      void fetchMessages();
    }
  }, [selectedRoom]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedRoom || !token) {
      return;
    }

    try {
      setSending(true);
      await chatApi.sendMessage(selectedRoom.id, newMessage);
      setNewMessage("");
      const data = await chatApi.getMessages(selectedRoom.id);
      setMessages(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Failed to send message:", error);
    } finally {
      setSending(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  const handleChatCreated = async (chatId: string) => {
    try {
      const newRoom = await chatApi.getRoom(chatId);
      setRooms((previous) => [newRoom, ...previous]);
      setSelectedRoom(newRoom);
      setShowCreateModal(false);
    } catch (error) {
      console.error("Failed to get new chat room:", error);
    }
  };

  return (
    <div className="chat-page">
      <div className="container">
        <div className="chat-wrapper">
          {/* Sidebar */}
          <aside className="chat-sidebar">
            <div className="sidebar-header">
              <h2>💬 Chats</h2>
              <button
                className="new-chat-btn"
                onClick={() => {
                  setShowCreateModal(true);
                }}
                title="New Chat"
              >
                <Plus size={20} />
              </button>
            </div>
            <div className="rooms-list">
              {loading ? (
                <div className="rooms-loading">
                  <div className="atomic-spinner small"></div>
                </div>
              ) : rooms.length === 0 ? (
                <div className="rooms-empty">
                  <span>No chats yet</span>
                </div>
              ) : (
                rooms.map((room) => (
                  <button
                    key={room.id}
                    className={`room-item ${
                      selectedRoom?.id === room.id ? "active" : ""
                    }`}
                    onClick={() => {
                      setSelectedRoom(room);
                    }}
                  >
                    <span className="room-icon">
                      {room.isGroup ? "👥" : "👤"}
                    </span>
                    <div className="room-info">
                      <span className="room-name">{room.name || "Chat"}</span>
                      {room.lastMessage ? (
                        <span className="room-preview">{room.lastMessage}</span>
                      ) : null}
                    </div>
                  </button>
                ))
              )}
            </div>
          </aside>

          {/* Chat Area */}
          <main className="chat-main">
            {selectedRoom ? (
              <>
                {/* Chat Header */}
                <header className="chat-header">
                  <div className="chat-info">
                    <span className="chat-icon">
                      {selectedRoom.isGroup ? "👥" : "👤"}
                    </span>
                    <div>
                      <h3 className="chat-name">
                        {selectedRoom.name || "Chat"}
                      </h3>
                      <span className="chat-status">Active</span>
                    </div>
                  </div>
                </header>

                {/* Messages */}
                <div className="messages-area">
                  {messages.length === 0 ? (
                    <div className="messages-empty">
                      <p>No messages yet. Say hello! 👋</p>
                    </div>
                  ) : (
                    <div className="messages-list">
                      {messages.map((message, index) => (
                        <div
                          key={message.id || index}
                          className={`message ${
                            message.senderId === user?.id ? "sent" : "received"
                          }`}
                        >
                          {message.senderId !== user?.id && (
                            <span className="message-sender">
                              {message.sender?.firstName || "User"}
                            </span>
                          )}
                          <div className="message-bubble">
                            <p className="message-content">{message.content}</p>
                            <span className="message-time">
                              {formatTime(message.createdAt)}
                            </span>
                            {message.senderId !== user?.id && message.id ? (
                              reportedMessages.has(message.id) ? (
                                <span className="message-reported">
                                  Reported
                                </span>
                              ) : (
                                <button
                                  type="button"
                                  className="message-report-btn"
                                  title="Report message"
                                  onClick={() =>
                                    void handleReportMessage(message.id)
                                  }
                                >
                                  <Flag size={12} />
                                </button>
                              )
                            ) : null}
                          </div>
                          <span className="message-date">
                            {formatDate(message.createdAt)}
                          </span>
                        </div>
                      ))}
                      <div ref={messagesEndRef} />
                    </div>
                  )}
                </div>

                {/* Input */}
                <form className="message-form" onSubmit={handleSend}>
                  <input
                    type="text"
                    className="message-input"
                    placeholder="Type a message..."
                    value={newMessage}
                    onChange={(e) => {
                      setNewMessage(e.target.value);
                    }}
                    disabled={sending}
                  />
                  <button
                    type="submit"
                    className="send-btn"
                    disabled={!newMessage.trim() || sending}
                  >
                    {sending ? "..." : "➤"}
                  </button>
                </form>
              </>
            ) : (
              <div className="chat-empty">
                <span className="chat-empty-icon">💬</span>
                <h3>Select a Chat</h3>
                <p>Choose a conversation to start messaging</p>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Create Chat Modal */}
      <CreateChatModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
        }}
        onChatCreated={handleChatCreated}
      />
    </div>
  );
}
