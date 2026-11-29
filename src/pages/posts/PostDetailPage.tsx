import {
  ArrowLeft,
  Clock,
  Edit,
  Flag,
  Heart,
  MapPin,
  MessageSquare,
  Send,
  Trash2,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { postsApi, reportsApi } from "../../api";
import { EditPostModal } from "../../components/modals";
import { useAuthStore } from "../../stores";
import type { Comment, Post } from "../../types";
import "./Posts.css";

export function PostDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [post, setPost] = useState<Post | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [commentText, setCommentText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [hasReacted, setHasReacted] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [reportReason, setReportReason] = useState("INAPPROPRIATE");
  const [reportDescription, setReportDescription] = useState("");
  const [reportStatus, setReportStatus] = useState<"idle" | "sent" | "error">(
    "idle",
  );
  const [reportedComments, setReportedComments] = useState<Set<string>>(
    new Set(),
  );
  const emojiPickerRef = useRef<HTMLDivElement>(null);

  const EMOJI_OPTIONS = ["❤️", "👍", "👏", "🔥", "😂", "😢", "🎉", "💡"];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        emojiPickerRef.current &&
        !emojiPickerRef.current.contains(event.target as Node)
      ) {
        setShowEmojiPicker(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const fetchPost = async () => {
      if (!id) {
        return;
      }
      try {
        const data = await postsApi.getById(id);
        setPost(data);
        if (user && data.reactions) {
          setHasReacted(
            data.reactions.some(
              (r: { userId: string }) => r.userId === user.id,
            ),
          );
        }
      } catch (error) {
        console.error("Failed to fetch post:", error);
        void navigate("/posts");
      } finally {
        setIsLoading(false);
      }
    };
    void fetchPost();
  }, [id, navigate, user]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const handleComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!commentText.trim() || !id) {
      return;
    }

    setIsSubmitting(true);
    try {
      await postsApi.createComment(id, commentText.trim());
      setCommentText("");
      const data = await postsApi.getById(id);
      setPost(data);
    } catch (error) {
      console.error("Failed to create comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReaction = async (emoji = "❤️") => {
    if (!id) {
      return;
    }
    try {
      await postsApi.toggleReaction(id, emoji);
      setShowEmojiPicker(false);
      const data = await postsApi.getById(id);
      setPost(data);
      if (user && data.reactions) {
        setHasReacted(
          data.reactions.some((r: { userId: string }) => r.userId === user.id),
        );
      }
    } catch (error) {
      console.error("Failed to toggle reaction:", error);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    // eslint-disable-next-line no-alert
    if (!confirm("Are you sure you want to delete this comment?")) {
      return;
    }
    try {
      await postsApi.deleteComment(commentId);
      if (id) {
        const data = await postsApi.getById(id);
        setPost(data);
      }
    } catch (error) {
      console.error("Failed to delete comment:", error);
    }
  };

  const handleDeletePost = async () => {
    // eslint-disable-next-line no-alert
    if (!confirm("Are you sure you want to delete this post?")) {
      return;
    }
    if (!id) {
      return;
    }
    try {
      await postsApi.delete(id);
      void navigate("/posts");
    } catch (error) {
      console.error("Failed to delete post:", error);
    }
  };

  const handleSubmitReport = async (event: FormEvent) => {
    event.preventDefault();
    if (!id) {
      return;
    }
    try {
      await reportsApi.create({
        reason: reportReason,
        description: reportDescription || undefined,
        postId: id,
      });
      setReportStatus("sent");
    } catch {
      setReportStatus("error");
    }
  };

  const handleReportComment = async (commentId: string) => {
    try {
      await reportsApi.create({ reason: "INAPPROPRIATE", commentId });
      setReportedComments((previous) => new Set(previous).add(commentId));
    } catch {
    }
  };

  if (isLoading) {
    return (
      <div className="posts-page">
        <div className="page-container">
          <div className="loading-screen">
            <div className="atomic-spinner">
              <div className="nucleus"></div>
              <div className="electron e1"></div>
              <div className="electron e2"></div>
              <div className="electron e3"></div>
            </div>
            <p>Loading post...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="posts-page">
        <div className="page-container">
          <div className="empty-state">
            <span className="empty-icon">📭</span>
            <p>Post not found</p>
            <Link to="/posts" className="btn btn-primary">
              Back to Posts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = post.authorId === user?.id;
  const canDelete = isOwner || user?.isAdmin;

  return (
    <div className="posts-page">
      <div className="page-container">
        {/* Back Button */}
        <div className="detail-nav">
          <Link to="/posts" className="back-link">
            <ArrowLeft size={20} />
            Back to Feed
          </Link>
        </div>

        {/* Post Detail Card */}
        <article className="post-detail">
          <header className="post-detail-header">
            <div className="post-detail-meta">
              <span className={`badge badge-${post.type.toLowerCase()}`}>
                {post.type}
              </span>
              <span className={`badge badge-outline`}>{post.scope}</span>
              <span className="post-time">
                <Clock size={14} />
                {formatDate(post.createdAt)}
              </span>
            </div>
            {canDelete || isAuthenticated ? (
              <div className="post-actions">
                {canDelete ? (
                  <>
                    {isOwner ? (
                      <button
                        className="btn btn-outline btn-sm"
                        title="Edit"
                        onClick={() => {
                          setShowEditModal(true);
                        }}
                      >
                        <Edit size={16} />
                      </button>
                    ) : null}
                    <button
                      className="btn btn-danger btn-sm"
                      onClick={handleDeletePost}
                      title="Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </>
                ) : (
                  <button
                    className="btn btn-outline btn-sm"
                    title="Report this post"
                    onClick={() => {
                      setShowReport(true);
                      setReportStatus("idle");
                    }}
                  >
                    <Flag size={16} />
                  </button>
                )}
              </div>
            ) : null}
          </header>

          <h1 className="post-detail-title">{post.title}</h1>

          <div className="post-detail-content">{post.content}</div>

          {/* Location info if available */}
          {post.dorm || post.floor || post.module ? (
            <div className="post-detail-location">
              <MapPin size={16} />
              <span>
                {[
                  post.dorm?.name,
                  post.floor?.number && `Floor ${String(post.floor.number)}`,
                  post.module?.name,
                ]
                  .filter(Boolean)
                  .join(" • ")}
              </span>
            </div>
          ) : null}

          {/* Author */}
          <div className="post-detail-author">
            <div className="author-avatar large">
              {post.isAnonymous ? (
                <User size={24} />
              ) : post.author?.avatarUrl ? (
                <img src={post.author.avatarUrl} alt={post.author.firstName} />
              ) : (
                <span>
                  {post.author?.firstName[0]}
                  {post.author?.lastName[0]}
                </span>
              )}
            </div>
            <div className="author-info">
              <span className="author-name">
                {post.isAnonymous
                  ? "Anonymous"
                  : (post.author?.nickname ??
                    `${post.author?.firstName ?? ""} ${post.author?.lastName ?? ""}`)}
              </span>
              {!post.isAnonymous && post.author?.points !== undefined && (
                <span className="author-points">
                  <span className="star">★</span> {post.author.points} points
                </span>
              )}
            </div>
          </div>

          {/* Interaction Bar */}
          <div className="post-detail-interactions">
            <div className="reaction-container" ref={emojiPickerRef}>
              <button
                className={`interaction-btn ${hasReacted ? "active" : ""}`}
                onClick={async () => {
                  if (hasReacted) {
                    await handleReaction("❤️");
                  } else {
                    setShowEmojiPicker(!showEmojiPicker);
                  }
                }}
                disabled={!isAuthenticated}
              >
                <Heart size={20} fill={hasReacted ? "currentColor" : "none"} />
                <span>{post._count?.reactions || 0}</span>
              </button>
              {showEmojiPicker && isAuthenticated ? (
                <div className="emoji-picker">
                  {EMOJI_OPTIONS.map((emoji) => (
                    <button
                      key={emoji}
                      className="emoji-btn"
                      onClick={async () => handleReaction(emoji)}
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              ) : null}
            </div>
            <div className="interaction-stat">
              <MessageSquare size={20} />
              <span>{post._count?.comments || 0} comments</span>
            </div>
          </div>
        </article>

        {/* Comments Section */}
        <section className="comments-section">
          <h2 className="section-title">
            <MessageSquare size={24} />
            Comments ({post.comments?.length || 0})
          </h2>

          {/* Comment Form */}
          {isAuthenticated ? (
            <form onSubmit={handleComment} className="comment-form">
              <div className="comment-input-wrapper">
                <textarea
                  value={commentText}
                  onChange={(e) => {
                    setCommentText(e.target.value);
                  }}
                  placeholder="Write a comment..."
                  className="comment-input"
                  rows={3}
                />
                <button
                  type="submit"
                  className="btn btn-primary send-btn"
                  disabled={!commentText.trim() || isSubmitting}
                >
                  <Send size={18} />
                </button>
              </div>
            </form>
          ) : (
            <div className="login-prompt">
              <Link to="/login" className="btn btn-outline">
                Log in to comment
              </Link>
            </div>
          )}

          {/* Comments List */}
          <div className="comments-list">
            {post.comments && post.comments.length > 0 ? (
              post.comments.map((comment: Comment) => (
                <div key={comment.id} className="comment-card">
                  <div className="comment-header">
                    <div className="comment-author">
                      <div className="author-avatar small">
                        {comment.author?.avatarUrl ? (
                          <img
                            src={comment.author.avatarUrl}
                            alt={comment.author.firstName}
                          />
                        ) : (
                          <User size={14} />
                        )}
                      </div>
                      <span className="author-name">
                        {comment.author?.nickname ??
                          `${comment.author?.firstName ?? ""} ${(comment.author?.lastName ?? "")[0]}.`}
                      </span>
                    </div>
                    <div className="comment-meta">
                      <span className="comment-time">
                        {formatDate(comment.createdAt)}
                      </span>
                      {comment.authorId === user?.id || user?.isAdmin ? (
                        <button
                          className="delete-comment-btn"
                          onClick={async () => handleDeleteComment(comment.id)}
                          title="Delete comment"
                        >
                          <Trash2 size={14} />
                        </button>
                      ) : reportedComments.has(comment.id) ? (
                        <span className="comment-reported">Reported</span>
                      ) : (
                        <button
                          className="delete-comment-btn"
                          onClick={() => void handleReportComment(comment.id)}
                          title="Report comment"
                        >
                          <Flag size={14} />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="comment-content">{comment.content}</p>
                </div>
              ))
            ) : (
              <div className="no-comments">
                <p>No comments yet. Be the first to share your thoughts!</p>
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Edit Post Modal */}
      <EditPostModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
        }}
        post={post}
        onSuccess={async () => {
          if (id) {
            const data = await postsApi.getById(id);
            setPost(data);
          }
        }}
      />

      {/* Report Modal */}
      {showReport ? (
        <div
          className="modal-overlay"
          onClick={() => {
            setShowReport(false);
          }}
        >
          <div
            className="modal-content"
            onClick={(e) => {
              e.stopPropagation();
            }}
          >
            <h3>Report this post</h3>
            {reportStatus === "sent" ? (
              <p className="report-success">
                Thanks — your report was sent to the moderators.
              </p>
            ) : (
              <form onSubmit={(e) => void handleSubmitReport(e)}>
                <label className="form-label" htmlFor="report-reason">
                  Reason
                </label>
                <select
                  id="report-reason"
                  className="form-input"
                  value={reportReason}
                  onChange={(e) => {
                    setReportReason(e.target.value);
                  }}
                >
                  <option value="SPAM">Spam</option>
                  <option value="INAPPROPRIATE">Inappropriate content</option>
                  <option value="HARASSMENT">Harassment</option>
                  <option value="FALSE_INFO">False information</option>
                  <option value="OTHER">Other</option>
                </select>
                <label className="form-label" htmlFor="report-desc">
                  Details (optional)
                </label>
                <textarea
                  id="report-desc"
                  className="form-input"
                  rows={3}
                  value={reportDescription}
                  onChange={(e) => {
                    setReportDescription(e.target.value);
                  }}
                />
                {reportStatus === "error" ? (
                  <p className="report-success error">
                    Could not send the report. Please try again.
                  </p>
                ) : null}
                <div className="modal-actions">
                  <button
                    type="button"
                    className="btn btn-secondary"
                    onClick={() => {
                      setShowReport(false);
                    }}
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn btn-primary">
                    Send report
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}
