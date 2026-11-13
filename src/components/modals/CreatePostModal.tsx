import { useEffect, useState } from "react";

import { locationsApi, postsApi } from "../../api";
import type { Campus, Dorm, Floor, PostScope, PostType } from "../../types";
import "./Modal.css";

interface CreatePostModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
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

export function CreatePostModal({
  isOpen,
  onClose,
  onSuccess,
}: CreatePostModalProps) {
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

  useEffect(() => {
    const fetchCampuses = async () => {
      try {
        const data = await locationsApi.getCampuses();
        setCampuses(data);
        if (data.length > 0) {
          setFormData((previous) => ({ ...previous, campusId: data[0].id }));
        }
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
        if (data.length > 0) {
          setFormData((previous) => ({ ...previous, dormId: data[0].id }));
        }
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
        if (data.length > 0) {
          setFormData((previous) => ({ ...previous, floorId: data[0].id }));
        }
      } catch (error) {
        console.error("Failed to load floors:", error);
      }
    };
    if (formData.scope === "FLOOR" || formData.scope === "MODULE") {
      void fetchFloors();
    }
  }, [formData.dormId, formData.scope]);

  const resetForm = () => {
    setFormData({
      title: "",
      content: "",
      type: "SOCIAL",
      scope: "DORM",
      isAnonymous: false,
      campusId: campuses[0]?.id || "",
      dormId: dorms[0]?.id || "",
      floorId: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      return;
    }

    try {
      setLoading(true);
      await postsApi.create({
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
      resetForm();
    } catch (error) {
      console.error("Failed to create post:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) {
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
          <h2>Create New Post</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Post Type */}
          <div className="form-group">
            <label className="form-label">Post Type</label>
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
              placeholder="Share your thoughts..."
              required
              rows={5}
            />
          </div>

          {/* Scope */}
          <div className="form-group">
            <label className="form-label">Who can see this?</label>
            <div className="scope-selector">
              {POST_SCOPES.map((scope) => (
                <button
                  key={scope.value}
                  type="button"
                  className={`scope-btn ${
                    formData.scope === scope.value ? "active" : ""
                  }`}
                  onClick={() => {
                    setFormData({ ...formData, scope: scope.value });
                  }}
                >
                  {scope.label}
                </button>
              ))}
            </div>
          </div>

          {/* Location Selectors */}
          <div className="form-row">
            {formData.scope !== "CAMPUS" && (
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
                  {campuses.map((campus) => (
                    <option key={campus.id} value={campus.id}>
                      {campus.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                  {dorms.map((dorm) => (
                    <option key={dorm.id} value={dorm.id}>
                      {dorm.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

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
                  {floors.map((floor) => (
                    <option key={floor.id} value={floor.id}>
                      Floor {floor.number}
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Anonymous */}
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

          {/* Actions */}
          <div className="modal-actions">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading || !formData.title || !formData.content}
            >
              {loading ? "Creating..." : "Create Post"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
