import {
  AlertTriangle,
  Clock,
  MapPin,
  MessageCircle,
  Plus,
  Send,
  ThumbsUp,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { issuesApi } from "../../api";
import type {
  CreateIssueDto,
  Issue,
  IssueCategory,
  IssueComment,
  IssuePriority,
  IssueStatus,
} from "../../types";
import "./Issues.css";

const ISSUE_CATEGORIES: { value: IssueCategory; label: string }[] = [
  { value: "MAINTENANCE", label: "🔧 Maintenance" },
  { value: "NOISE", label: "🔊 Noise" },
  { value: "CLEANLINESS", label: "🧹 Cleanliness" },
  { value: "SAFETY", label: "⚠️ Safety" },
  { value: "FACILITIES", label: "🏢 Facilities" },
  { value: "OTHER", label: "📝 Other" },
];

const PRIORITIES: { value: IssuePriority; label: string }[] = [
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "URGENT", label: "🚨 Urgent" },
];

export function IssuesPage() {
  const [issues, setIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIssue, setSelectedIssue] = useState<Issue | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<IssueCategory | "">("");
  const [statusFilter, setStatusFilter] = useState<IssueStatus | "">("");
  const [priorityFilter, setPriorityFilter] = useState<IssuePriority | "">("");

  const fetchIssues = useCallback(async () => {
    try {
      setLoading(true);
      const data = await issuesApi.getAll({
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
      });
      setIssues(data);
    } catch (error) {
      console.error("Failed to fetch issues:", error);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter, priorityFilter]);

  useEffect(() => {
    void fetchIssues();
  }, [fetchIssues]);

  const handleCreate = async (data: CreateIssueDto) => {
    try {
      await issuesApi.create(data);
      setShowCreateModal(false);
      void fetchIssues();
    } catch (error) {
      console.error("Failed to create issue:", error);
    }
  };

  const handleUpvote = async (id: string) => {
    try {
      await issuesApi.upvote(id);
      void fetchIssues();
    } catch (error) {
      console.error("Failed to upvote:", error);
    }
  };

  return (
    <div className="issues-page">
      <div className="issues-header">
        <h1>
          <AlertTriangle size={32} /> Issue Reports
        </h1>
        <button
          className="btn-primary"
          onClick={() => {
            setShowCreateModal(true);
          }}
        >
          <Plus size={20} /> Report Issue
        </button>
      </div>

      <div className="issues-filters">
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as IssueCategory | "");
          }}
        >
          <option value="">All Categories</option>
          {ISSUE_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as IssueStatus | "");
          }}
        >
          <option value="">All Status</option>
          <option value="OPEN">🔴 Open</option>
          <option value="IN_PROGRESS">🟡 In Progress</option>
          <option value="RESOLVED">🟢 Resolved</option>
          <option value="CLOSED">⚪ Closed</option>
        </select>
        <select
          value={priorityFilter}
          onChange={(e) => {
            setPriorityFilter(e.target.value as IssuePriority | "");
          }}
        >
          <option value="">All Priorities</option>
          {PRIORITIES.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <Clock size={48} />
        </div>
      ) : issues.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <h2>No issues reported</h2>
          <p>
            Everything seems fine! Report an issue if you see something wrong.
          </p>
        </div>
      ) : (
        <div className="issues-list">
          {issues.map((issue) => (
            <div
              key={issue.id}
              className="issue-card"
              onClick={() => {
                setSelectedIssue(issue);
              }}
            >
              <div className="issue-card-header">
                <h3>{issue.title}</h3>
                <div className="issue-badges">
                  <span
                    className={`issue-badge issue-priority ${issue.priority.toLowerCase()}`}
                  >
                    {issue.priority}
                  </span>
                  <span
                    className={`issue-badge issue-status ${issue.status
                      .toLowerCase()
                      .replace("_", "_")}`}
                  >
                    {issue.status.replace("_", " ")}
                  </span>
                  <span className="issue-badge issue-category">
                    {issue.category}
                  </span>
                </div>
              </div>
              <p>{issue.description.slice(0, 150)}...</p>
              <div className="issue-meta">
                <div className="issue-meta-left">
                  {issue.location ? (
                    <div className="issue-meta-item">
                      <MapPin size={14} />
                      {issue.location}
                    </div>
                  ) : null}
                  <div className="issue-meta-item">
                    <MessageCircle size={14} />
                    {issue._count?.comments || 0} comments
                  </div>
                  <div className="issue-meta-item">
                    <Clock size={14} />
                    {new Date(issue.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="issue-upvotes">
                  <ThumbsUp size={16} />
                  {issue.upvotes}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showCreateModal ? (
        <CreateIssueModal
          onClose={() => {
            setShowCreateModal(false);
          }}
          onCreate={handleCreate}
        />
      ) : null}

      {selectedIssue ? (
        <IssueDetailModal
          issue={selectedIssue}
          onClose={() => {
            setSelectedIssue(null);
          }}
          onUpvote={handleUpvote}
          onUpdate={fetchIssues}
        />
      ) : null}
    </div>
  );
}

function CreateIssueModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateIssueDto) => void;
}) {
  const [formData, setFormData] = useState<CreateIssueDto>({
    title: "",
    description: "",
    category: "OTHER",
    priority: "MEDIUM",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="issue-modal-overlay" onClick={onClose}>
      <div
        className="issue-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="issue-modal-header">
          <h2>Report an Issue</h2>
          <button className="issue-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="issue-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="Brief description of the issue"
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Category</label>
                <select
                  value={formData.category}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      category: e.target.value as IssueCategory,
                    });
                  }}
                >
                  {ISSUE_CATEGORIES.map((cat) => (
                    <option key={cat.value} value={cat.value}>
                      {cat.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Priority</label>
                <select
                  value={formData.priority}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      priority: e.target.value as IssuePriority,
                    });
                  }}
                >
                  {PRIORITIES.map((p) => (
                    <option key={p.value} value={p.value}>
                      {p.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                }}
                placeholder="Detailed description of the issue..."
                required
              />
            </div>
            <div className="form-group">
              <label>Location (optional)</label>
              <input
                type="text"
                value={formData.location || ""}
                onChange={(e) => {
                  setFormData({ ...formData, location: e.target.value });
                }}
                placeholder="e.g., Building T-17, Floor 3, Room 301"
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%" }}
            >
              Submit Report
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function IssueDetailModal({
  issue,
  onClose,
  onUpvote,
  onUpdate,
}: {
  issue: Issue;
  onClose: () => void;
  onUpvote: (id: string) => void;
  onUpdate: () => void;
}) {
  const [comments, setComments] = useState<IssueComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [loadingComments, setLoadingComments] = useState(true);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const data = await issuesApi.getComments(issue.id);
        setComments(data);
      } catch (error) {
        console.error("Failed to fetch comments:", error);
      } finally {
        setLoadingComments(false);
      }
    };
    void fetchComments();
  }, [issue.id]);

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) {
      return;
    }
    try {
      const comment = await issuesApi.addComment(issue.id, newComment);
      setComments([...comments, comment]);
      setNewComment("");
      onUpdate();
    } catch (error) {
      console.error("Failed to add comment:", error);
    }
  };

  return (
    <div className="issue-modal-overlay" onClick={onClose}>
      <div
        className="issue-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="issue-modal-header">
          <h2>{issue.title}</h2>
          <button className="issue-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="issue-modal-body">
          <div className="issue-detail-badges">
            <span
              className={`issue-badge issue-priority ${issue.priority.toLowerCase()}`}
            >
              {issue.priority}
            </span>
            <span
              className={`issue-badge issue-status ${issue.status
                .toLowerCase()
                .replace("_", "_")}`}
            >
              {issue.status.replace("_", " ")}
            </span>
            <span className="issue-badge issue-category">{issue.category}</span>
          </div>

          <div className="issue-detail-content">
            <p>{issue.description}</p>
            {issue.location ? (
              <p>
                <MapPin size={16} style={{ verticalAlign: "middle" }} />{" "}
                {issue.location}
              </p>
            ) : null}
            {issue.imageUrls.length > 0 ? (
              <div className="issue-images">
                {issue.imageUrls.map((url, index) => (
                  <img
                    key={index}
                    src={url}
                    alt={`Issue image ${String(index + 1)}`}
                  />
                ))}
              </div>
            ) : null}
          </div>

          <div className="issue-actions">
            <button
              className="upvote-btn"
              onClick={() => {
                onUpvote(issue.id);
              }}
            >
              <ThumbsUp size={20} />
              Upvote ({issue.upvotes})
            </button>
          </div>

          <div className="issue-comments">
            <h4>
              <MessageCircle size={18} /> Comments ({comments.length})
            </h4>
            {loadingComments ? (
              <p>Loading comments...</p>
            ) : (
              <div className="comment-list">
                {comments.map((comment) => (
                  <div key={comment.id} className="comment">
                    <div className="comment-header">
                      <span className="comment-author">
                        {comment.author?.nickname ||
                          comment.author?.firstName ||
                          "User"}
                      </span>
                      <span className="comment-date">
                        {new Date(comment.createdAt).toLocaleString()}
                      </span>
                    </div>
                    <p style={{ margin: 0 }}>{comment.content}</p>
                  </div>
                ))}
                {comments.length === 0 && (
                  <p>No comments yet. Be the first to comment!</p>
                )}
              </div>
            )}
            <form className="comment-form" onSubmit={handleAddComment}>
              <input
                type="text"
                value={newComment}
                onChange={(e) => {
                  setNewComment(e.target.value);
                }}
                placeholder="Add a comment..."
              />
              <button type="submit" className="btn-primary">
                <Send size={16} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default IssuesPage;
