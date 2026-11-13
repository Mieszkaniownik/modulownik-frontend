import {
  Clock,
  MapPin,
  Package,
  Plus,
  User,
  UtensilsCrossed,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { foodSharingApi } from "../../api";
import { useAuthStore } from "../../stores/auth-store";
import type {
  CreateSharedFoodDto,
  FoodCategory,
  FoodStatus,
  SharedFood,
} from "../../types";
import "./FoodSharing.css";

const FOOD_CATEGORIES: { value: FoodCategory; label: string; emoji: string }[] =
  [
    { value: "PREPARED", label: "Prepared Food", emoji: "🍲" },
    { value: "FRESH", label: "Fresh Produce", emoji: "🥬" },
    { value: "PACKAGED", label: "Packaged Food", emoji: "📦" },
    { value: "DRINKS", label: "Drinks", emoji: "🥤" },
    { value: "SNACKS", label: "Snacks", emoji: "🍪" },
    { value: "OTHER", label: "Other", emoji: "🍴" },
  ];

const getCategoryEmoji = (category: FoodCategory): string => {
  return FOOD_CATEGORIES.find((c) => c.value === category)?.emoji || "🍴";
};

const getStatusClass = (status: FoodStatus): string => {
  return status.toLowerCase();
};

const formatExpiryDate = (date: string): { text: string; isSoon: boolean } => {
  const expiry = new Date(date);
  const now = new Date();
  const hoursUntil = (expiry.getTime() - now.getTime()) / (1000 * 60 * 60);

  if (hoursUntil < 0) {
    return { text: "Expired", isSoon: false };
  }
  if (hoursUntil < 2) {
    return {
      text: `${String(Math.round(hoursUntil * 60))} min left`,
      isSoon: true,
    };
  }
  if (hoursUntil < 24) {
    return {
      text: `${String(Math.round(hoursUntil))} hours left`,
      isSoon: true,
    };
  }
  return { text: expiry.toLocaleDateString(), isSoon: false };
};

export function FoodSharingPage() {
  const { user } = useAuthStore();
  const [foods, setFoods] = useState<SharedFood[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedFood, setSelectedFood] = useState<SharedFood | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<FoodCategory | "">("");
  const [statusFilter, setStatusFilter] = useState<FoodStatus | "">("");

  const fetchFoods = useCallback(async () => {
    try {
      setLoading(true);
      const data = await foodSharingApi.getAll({
        category: categoryFilter || undefined,
        status: statusFilter || undefined,
      });
      setFoods(data);
    } catch (error) {
      console.error("Failed to fetch food listings:", error);
    } finally {
      setLoading(false);
    }
  }, [categoryFilter, statusFilter]);

  useEffect(() => {
    void fetchFoods();
  }, [fetchFoods]);

  const handleCreate = async (data: CreateSharedFoodDto) => {
    try {
      await foodSharingApi.create(data);
      setShowCreateModal(false);
      void fetchFoods();
    } catch (error) {
      console.error("Failed to create listing:", error);
    }
  };

  const handleReserve = async (id: string) => {
    try {
      await foodSharingApi.reserve(id);
      void fetchFoods();
      setSelectedFood(null);
    } catch (error) {
      console.error("Failed to reserve:", error);
    }
  };

  const handleCancelReservation = async (id: string) => {
    try {
      await foodSharingApi.cancelReservation(id);
      void fetchFoods();
      setSelectedFood(null);
    } catch (error) {
      console.error("Failed to cancel reservation:", error);
    }
  };

  const handleMarkAsTaken = async (id: string) => {
    try {
      await foodSharingApi.markAsTaken(id);
      void fetchFoods();
      setSelectedFood(null);
    } catch (error) {
      console.error("Failed to mark as taken:", error);
    }
  };

  return (
    <div className="food-sharing-page">
      <div className="food-sharing-header">
        <h1>
          <UtensilsCrossed size={32} /> Food Sharing
        </h1>
        <button
          className="btn-primary"
          onClick={() => {
            setShowCreateModal(true);
          }}
        >
          <Plus size={20} /> Share Food
        </button>
      </div>

      <div className="food-filters">
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as FoodCategory | "");
          }}
        >
          <option value="">All Categories</option>
          {FOOD_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.emoji} {cat.label}
            </option>
          ))}
        </select>
        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value as FoodStatus | "");
          }}
        >
          <option value="">All Status</option>
          <option value="AVAILABLE">🟢 Available</option>
          <option value="RESERVED">🟡 Reserved</option>
          <option value="TAKEN">🔵 Taken</option>
          <option value="EXPIRED">🔴 Expired</option>
        </select>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <Clock size={48} />
        </div>
      ) : foods.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🍽️</div>
          <h2>No food listings yet</h2>
          <p>Be the first to share some food with your neighbors!</p>
        </div>
      ) : (
        <div className="food-grid">
          {foods.map((food) => (
            <div
              key={food.id}
              className="food-card"
              onClick={() => {
                setSelectedFood(food);
              }}
            >
              <div className="food-card-image">
                {food.imageUrls[0] ? (
                  <img src={food.imageUrls[0]} alt={food.title} />
                ) : (
                  getCategoryEmoji(food.category)
                )}
              </div>
              <div className="food-card-content">
                <div className="food-card-header">
                  <h3>{food.title}</h3>
                  <span
                    className={`food-status ${getStatusClass(food.status)}`}
                  >
                    {food.status}
                  </span>
                </div>
                <span className="food-category">
                  {getCategoryEmoji(food.category)} {food.category}
                </span>
                {food.description ? (
                  <p>{food.description.slice(0, 80)}...</p>
                ) : null}
                <div className="food-meta">
                  <div className="food-meta-item">
                    <Package size={14} />
                    {food.quantity}
                  </div>
                  <div className="food-meta-item">
                    <MapPin size={14} />
                    {food.pickupLocation}
                  </div>
                  {food.expiresAt ? (
                    <div
                      className={`food-meta-item food-expires ${
                        formatExpiryDate(food.expiresAt).isSoon ? "soon" : ""
                      }`}
                    >
                      <Clock size={14} />
                      {formatExpiryDate(food.expiresAt).text}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Modal */}
      {showCreateModal ? (
        <CreateFoodModal
          onClose={() => {
            setShowCreateModal(false);
          }}
          onCreate={handleCreate}
        />
      ) : null}

      {/* Detail Modal */}
      {selectedFood ? (
        <FoodDetailModal
          food={selectedFood}
          currentUserId={user?.id}
          onClose={() => {
            setSelectedFood(null);
          }}
          onReserve={handleReserve}
          onCancelReservation={handleCancelReservation}
          onMarkAsTaken={handleMarkAsTaken}
        />
      ) : null}
    </div>
  );
}

function CreateFoodModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateSharedFoodDto) => void;
}) {
  const [formData, setFormData] = useState<CreateSharedFoodDto>({
    title: "",
    category: "OTHER",
    quantity: "",
    pickupLocation: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="food-modal-overlay" onClick={onClose}>
      <div
        className="food-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="food-modal-header">
          <h2>Share Food</h2>
          <button className="food-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="food-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>What are you sharing?</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="e.g., Homemade lasagna"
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
                    category: e.target.value as FoodCategory,
                  });
                }}
              >
                {FOOD_CATEGORIES.map((cat) => (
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
                placeholder="Any details about ingredients, portions, etc."
              />
            </div>
            <div className="form-group">
              <label>Quantity</label>
              <input
                type="text"
                value={formData.quantity}
                onChange={(e) => {
                  setFormData({ ...formData, quantity: e.target.value });
                }}
                placeholder="e.g., 3 portions, 1 box, 500g"
                required
              />
            </div>
            <div className="form-group">
              <label>Pickup Location</label>
              <input
                type="text"
                value={formData.pickupLocation}
                onChange={(e) => {
                  setFormData({ ...formData, pickupLocation: e.target.value });
                }}
                placeholder="e.g., T-17 Room 205, Near entrance"
                required
              />
            </div>
            <div className="form-group">
              <label>Expires At (optional)</label>
              <input
                type="datetime-local"
                value={formData.expiresAt || ""}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    expiresAt: e.target.value
                      ? new Date(e.target.value).toISOString()
                      : undefined,
                  });
                }}
              />
            </div>
            <button
              type="submit"
              className="btn-primary"
              style={{ width: "100%" }}
            >
              Share Food
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function FoodDetailModal({
  food,
  currentUserId,
  onClose,
  onReserve,
  onCancelReservation,
  onMarkAsTaken,
}: {
  food: SharedFood;
  currentUserId?: string;
  onClose: () => void;
  onReserve: (id: string) => void;
  onCancelReservation: (id: string) => void;
  onMarkAsTaken: (id: string) => void;
}) {
  const isOwner = food.donorId === currentUserId;
  const isReservedByMe = food.reservedById === currentUserId;

  return (
    <div className="food-modal-overlay" onClick={onClose}>
      <div
        className="food-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="food-modal-header">
          <h2>{food.title}</h2>
          <button className="food-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="food-modal-body">
          <div className="food-detail-image">
            {food.imageUrls[0] ? (
              <img src={food.imageUrls[0]} alt={food.title} />
            ) : (
              getCategoryEmoji(food.category)
            )}
          </div>

          <div
            style={{
              display: "flex",
              gap: "var(--space-sm)",
              marginBottom: "var(--space-md)",
            }}
          >
            <span className="food-category">
              {getCategoryEmoji(food.category)} {food.category}
            </span>
            <span className={`food-status ${getStatusClass(food.status)}`}>
              {food.status}
            </span>
          </div>

          {food.description ? (
            <p style={{ marginBottom: "var(--space-md)" }}>
              {food.description}
            </p>
          ) : null}

          <div className="food-meta">
            <div className="food-meta-item">
              <Package size={16} />
              <strong>Quantity:</strong> {food.quantity}
            </div>
            <div className="food-meta-item">
              <MapPin size={16} />
              <strong>Pickup:</strong> {food.pickupLocation}
            </div>
            {food.expiresAt ? (
              <div
                className={`food-meta-item food-expires ${
                  formatExpiryDate(food.expiresAt).isSoon ? "soon" : ""
                }`}
              >
                <Clock size={16} />
                <strong>Expires:</strong>{" "}
                {formatExpiryDate(food.expiresAt).text}
              </div>
            ) : null}
          </div>

          {food.donor ? (
            <div className="donor-info">
              <div className="donor-avatar">
                <User size={24} />
              </div>
              <div>
                <strong>Shared by</strong>
                <p style={{ margin: 0 }}>
                  {food.donor.nickname || food.donor.firstName}
                </p>
              </div>
            </div>
          ) : null}

          <div className="food-detail-actions">
            {food.status === "AVAILABLE" && !isOwner && (
              <button
                className="btn-primary"
                onClick={() => {
                  onReserve(food.id);
                }}
              >
                Reserve for Pickup
              </button>
            )}
            {food.status === "RESERVED" && isReservedByMe ? (
              <button
                className="btn-secondary"
                onClick={() => {
                  onCancelReservation(food.id);
                }}
              >
                Cancel Reservation
              </button>
            ) : null}
            {food.status === "RESERVED" && isOwner ? (
              <button
                className="btn-primary"
                onClick={() => {
                  onMarkAsTaken(food.id);
                }}
              >
                Mark as Taken
              </button>
            ) : null}
            {isOwner && food.status === "AVAILABLE" ? (
              <button className="btn-secondary" onClick={onClose}>
                Edit Listing
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default FoodSharingPage;
