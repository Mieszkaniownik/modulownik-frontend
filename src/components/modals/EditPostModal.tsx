import { useEffect, useState } from "react";

import { locationsApi, postsApi } from "../../api";
import type {
  Campus,
  Dorm,
  Floor,
  Post,
  PostScope,
  PostType,
} from "../../types";
import "./Modal.css";

interface EditPostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  post: Post | null;
}

const POST_TYPES: { value: PostType; label: string; icon: string }[] = [
  { value: "ANNOUNCEMENT", label: "Announcement", icon: "📢" },
  { value: "NOTICE", label: "Notice", icon: "📌" },
  { value: "QUESTION", label: "Question", icon: "❓" },
  { value: "WARNING", label: "Warning", icon: "⚠️" },
  { value: "SOCIAL", label: "Social", icon: "🎉" },
  { value: "SERVICE", label: "Service", icon: "🔧" },
];

const POST_SCOPES: { value: PostScope; label: string }[] = [
  { value: "CAMPUS", label: "Campus-wide" },
  { value: "DORM", label: "Dorm" },
  { value: "FLOOR", label: "Floor" },
  { value: "MODULE", label: "Module" },
];

export function EditPostModal({
  isOpen,
  onClose,
  onSuccess,
  post,
}: EditPostModalProps) {
  const [loading, setLoading] = useState(false);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [dorms, setDorms] = useState<Dorm[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    content: "",
    type: "SOCIAL" as PostType,
    scope: "DORM" as PostScope,
    isAnonymous: false,
    campusId: "",
    dormId: "",
    floorId: "",
  });

  // Initialize form data when post changes
  useEffect(() => {
    if (post && isOpen) {
      setFormData({
        title: post.title,
        content: post.content,
        type: post.type,
        scope: post.scope,
        isAnonymous: post.isAnonymous,
        campusId: post.campusId || "",
        dormId: post.dormId || "",
        floorId: post.floorId || "",
      });
    }
  }, [post, isOpen]);

  useEffect(() => {
    const fetchCampuses = async () => {
      try {
        const data = await locationsApi.getCampuses();
        setCampuses(data);
      } catch (error) {
        console.error("Failed to load campuses:", error);
      }
    };
    if (isOpen) {
      void fetchCampuses();
    }
  }, [isOpen]);

  useEffect(() => {
    const fetchDorms = async () => {
      if (!formData.campusId) {
        return;
      }
      try {
        const data = await locationsApi.getDorms(formData.campusId);
        setDorms(data);
      } catch (error) {
        console.error("Failed to load dorms:", error);
      }
    };
    void fetchDorms();
  }, [formData.campusId]);

  useEffect(() => {
    const fetchFloors = async () => {
      if (!formData.dormId) {
        return;
      }
      try {
        const data = await locationsApi.getFloors(formData.dormId);
        setFloors(data);
      } catch (error) {
        console.error("Failed to load floors:", error);
      }
    };
    if (formData.scope === "FLOOR" || formData.scope === "MODULE") {
      void fetchFloors();
    }
  }, [formData.dormId, formData.scope]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim() || !post) {
      return;
    }

    try {
      setLoading(true);
      await postsApi.update(post.id, {
        title: formData.title,
        content: formData.content,
        type: formData.type,
        scope: formData.scope,
        isAnonymous: formData.isAnonymous,
        campusId: formData.campusId || undefined,
        dormId: formData.dormId || undefined,
        floorId:
          formData.scope === "FLOOR" || formData.scope === "MODULE"
            ? formData.floorId || undefined
            : undefined,
      });
      onSuccess?.();
      onClose();
    } catch (error) {
      console.error("Failed to update post:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !post) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <header className="modal-header">
          <h2>Edit Post</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Post Type */}
          <div className="form-group">
            <label className="form-label">Type</label>
            <div className="type-selector">
              {POST_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  className={`type-btn ${
                    formData.type === type.value ? "active" : ""
                  }`}
                  onClick={() => {
                    setFormData({ ...formData, type: type.value });
                  }}
                >
                  <span className="type-icon">{type.icon}</span>
                  <span className="type-label">{type.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Title */}
          <div className="form-group">
            <label className="form-label">Title</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
              }}
              placeholder="What's this about?"
              required
              maxLength={100}
            />
          </div>

          {/* Content */}
          <div className="form-group">
            <label className="form-label">Content</label>
            <textarea
              className="form-textarea"
              value={formData.content}
              onChange={(e) => {
                setFormData({ ...formData, content: e.target.value });
              }}
              placeholder="Share more details..."
              required
              rows={5}
            />
          </div>

          {/* Scope */}
          <div className="form-group">
            <label className="form-label">Visibility</label>
            <select
              className="form-select"
              value={formData.scope}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  scope: e.target.value as PostScope,
                });
              }}
            >
              {POST_SCOPES.map((scope) => (
                <option key={scope.value} value={scope.value}>
                  {scope.label}
                </option>
              ))}
            </select>
          </div>

          {/* Campus */}
          <div className="form-group">
            <label className="form-label">Campus</label>
            <select
              className="form-select"
              value={formData.campusId}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  campusId: e.target.value,
                  dormId: "",
                  floorId: "",
                });
              }}
            >
              <option value="">Select campus...</option>
              {campuses.map((campus) => (
                <option key={campus.id} value={campus.id}>
                  {campus.name}
                </option>
              ))}
            </select>
          </div>

          {/* Dorm */}
          {(formData.scope === "DORM" ||
            formData.scope === "FLOOR" ||
            formData.scope === "MODULE") && (
            <div className="form-group">
              <label className="form-label">Dorm</label>
              <select
                className="form-select"
                value={formData.dormId}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    dormId: e.target.value,
                    floorId: "",
                  });
                }}
              >
                <option value="">Select dorm...</option>
                {dorms.map((dorm) => (
                  <option key={dorm.id} value={dorm.id}>
                    {dorm.name}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Floor */}
          {(formData.scope === "FLOOR" || formData.scope === "MODULE") && (
            <div className="form-group">
              <label className="form-label">Floor</label>
              <select
                className="form-select"
                value={formData.floorId}
                onChange={(e) => {
                  setFormData({ ...formData, floorId: e.target.value });
                }}
              >
                <option value="">Select floor...</option>
                {floors.map((floor) => (
                  <option key={floor.id} value={floor.id}>
                    Floor {floor.number}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Anonymous */}
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isAnonymous}
                onChange={(e) => {
                  setFormData({ ...formData, isAnonymous: e.target.checked });
                }}
              />
              <span className="checkbox-text">Post anonymously</span>
            </label>
          </div>

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={
                loading || !formData.title.trim() || !formData.content.trim()
              }
            >
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
