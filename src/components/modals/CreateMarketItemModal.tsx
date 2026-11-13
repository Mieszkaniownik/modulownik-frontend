import { useEffect, useState } from "react";

import { locationsApi, marketplaceApi } from "../../api";
import type { Campus, Dorm, ItemCategory, ItemCondition } from "../../types";
import "./Modal.css";

interface CreateMarketItemModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const CATEGORIES: { value: ItemCategory; label: string; icon: string }[] = [
  { value: "ELECTRONICS", label: "Electronics", icon: "💻" },
  { value: "FURNITURE", label: "Furniture", icon: "🪑" },
  { value: "BOOKS", label: "Books", icon: "📚" },
  { value: "CLOTHING", label: "Clothing", icon: "👕" },
  { value: "FOOD", label: "Food", icon: "🍕" },
  { value: "SERVICES", label: "Services", icon: "🛠️" },
  { value: "OTHER", label: "Other", icon: "📦" },
];

const CONDITIONS: { value: ItemCondition; label: string }[] = [
  { value: "NEW", label: "New" },
  { value: "LIKE_NEW", label: "Like New" },
  { value: "GOOD", label: "Good" },
  { value: "FAIR", label: "Fair" },
  { value: "POOR", label: "Poor" },
];

export function CreateMarketItemModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateMarketItemModalProps) {
  const [loading, setLoading] = useState(false);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [dorms, setDorms] = useState<Dorm[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    price: "",
    isFree: false,
    category: "OTHER" as ItemCategory,
    condition: "GOOD" as ItemCondition,
    campusId: "",
    dormId: "",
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

  const resetForm = () => {
    setFormData({
      title: "",
      description: "",
      price: "",
      isFree: false,
      category: "OTHER",
      condition: "GOOD",
      campusId: campuses[0]?.id || "",
      dormId: dorms[0]?.id || "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.description.trim()) {
      return;
    }

    try {
      setLoading(true);
      await marketplaceApi.create({
        title: formData.title,
        description: formData.description,
        price: formData.isFree
          ? undefined
          : Number.parseFloat(formData.price) || 0,
        isFree: formData.isFree,
        category: formData.category,
        condition: formData.condition,
        campusId: formData.campusId || undefined,
        dormId: formData.dormId || undefined,
      });
      onSuccess?.();
      onClose();
      resetForm();
    } catch (error) {
      console.error("Failed to create listing:", error);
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
          <h2>Create Listing</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Category */}
          <div className="form-group">
            <label className="form-label">Category</label>
            <div className="category-selector">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.value}
                  type="button"
                  className={`category-btn ${
                    formData.category === cat.value ? "active" : ""
                  }`}
                  onClick={() => {
                    setFormData({ ...formData, category: cat.value });
                  }}
                >
                  <span className="category-icon">{cat.icon}</span>
                  <span className="category-label">{cat.label}</span>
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
              placeholder="What are you selling?"
              required
              maxLength={100}
            />
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={formData.description}
              onChange={(e) => {
                setFormData({ ...formData, description: e.target.value });
              }}
              placeholder="Describe your item..."
              required
              rows={4}
            />
          </div>

          {/* Condition */}
          <div className="form-group">
            <label className="form-label">Condition</label>
            <div className="condition-selector">
              {CONDITIONS.map((cond) => (
                <button
                  key={cond.value}
                  type="button"
                  className={`condition-btn ${
                    formData.condition === cond.value ? "active" : ""
                  }`}
                  onClick={() => {
                    setFormData({ ...formData, condition: cond.value });
                  }}
                >
                  {cond.label}
                </button>
              ))}
            </div>
          </div>

          {/* Price */}
          <div className="form-group">
            <label className="form-label">Price</label>
            <div className="price-input-wrapper">
              <label className="checkbox-label inline">
                <input
                  type="checkbox"
                  checked={formData.isFree}
                  onChange={(e) => {
                    setFormData({ ...formData, isFree: e.target.checked });
                  }}
                />
                <span className="checkbox-text">Give away for free</span>
              </label>
              {!formData.isFree && (
                <div className="price-field">
                  <input
                    type="number"
                    className="form-input"
                    min="0"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => {
                      setFormData({ ...formData, price: e.target.value });
                    }}
                    placeholder="0.00"
                  />
                  <span className="currency">PLN</span>
                </div>
              )}
            </div>
          </div>

          {/* Location */}
          <div className="form-row">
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
            <div className="form-group">
              <label className="form-label">Dorm</label>
              <select
                className="form-select"
                value={formData.dormId}
                onChange={(e) => {
                  setFormData({ ...formData, dormId: e.target.value });
                }}
              >
                {dorms.map((dorm) => (
                  <option key={dorm.id} value={dorm.id}>
                    {dorm.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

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
              disabled={loading || !formData.title || !formData.description}
            >
              {loading ? "Creating..." : "Create Listing"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
