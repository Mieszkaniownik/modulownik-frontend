import {
  ArrowLeft,
  DollarSign,
  Edit,
  Flag,
  MapPin,
  MessageSquare,
  Package,
  ShieldOff,
  Tag,
  Trash2,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { blocksApi, chatApi, marketplaceApi, reportsApi } from "../../api";
import { EditMarketItemModal } from "../../components/modals";
import { useAuthStore } from "../../stores";
import type { MarketItem } from "../../types";
import "./Marketplace.css";

export function MarketItemDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [item, setItem] = useState<MarketItem | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isContacting, setIsContacting] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [sellerNotice, setSellerNotice] = useState<string | null>(null);

  const handleBlockSeller = async () => {
    if (!item) {
      return;
    }
    try {
      await blocksApi.block(item.sellerId);
      setSellerNotice(
        "Seller blocked. You won't see their content or messages.",
      );
    } catch {
      setSellerNotice("Could not block this seller.");
    }
  };

  const handleReportSeller = async () => {
    if (!item) {
      return;
    }
    try {
      await reportsApi.create({
        reason: "INAPPROPRIATE",
        description: `Reported listing: ${item.title}`,
        reportedUserId: item.sellerId,
      });
      setSellerNotice("Report sent to the moderators.");
    } catch {
      setSellerNotice("Could not send the report.");
    }
  };

  useEffect(() => {
    const fetchItem = async () => {
      if (!id) {
        return;
      }
      try {
        const data = await marketplaceApi.getById(id);
        setItem(data);
      } catch (error) {
        console.error("Failed to fetch item:", error);
        void navigate("/marketplace");
      } finally {
        setIsLoading(false);
      }
    };
    void fetchItem();
  }, [id, navigate]);

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const handleContactSeller = async () => {
    if (!item || !user) {
      return;
    }
    setIsContacting(true);
    try {
      const chat = await chatApi.createRoom(
        [item.sellerId],
        `About: ${item.title}`,
        false,
      );
      void navigate(`/chat?room=${chat.id}`);
    } catch (error) {
      console.error("Failed to contact seller:", error);
      // eslint-disable-next-line no-alert
      alert("Failed to start conversation. Please try again.");
    } finally {
      setIsContacting(false);
    }
  };

  const handleDeleteItem = async () => {
    // eslint-disable-next-line no-alert
    if (!confirm("Are you sure you want to delete this listing?")) {
      return;
    }
    if (!id) {
      return;
    }
    try {
      await marketplaceApi.delete(id);
      void navigate("/marketplace");
    } catch (error) {
      console.error("Failed to delete item:", error);
    }
  };

  const handleUpdateStatus = async (
    status: "RESERVED" | "SOLD" | "AVAILABLE",
  ) => {
    if (!id) {
      return;
    }
    try {
      await marketplaceApi.update(id, { status });
      const data = await marketplaceApi.getById(id);
      setItem(data);
    } catch (error) {
      console.error("Failed to update item status:", error);
    }
  };

  const getCategoryIcon = (category: string): string => {
    switch (category.toUpperCase()) {
      case "ELECTRONICS": {
        return "💻";
      }
      case "FURNITURE": {
        return "🪑";
      }
      case "BOOKS": {
        return "📚";
      }
      case "CLOTHING": {
        return "👕";
      }
      case "KITCHEN": {
        return "🍳";
      }
      case "SPORTS": {
        return "⚽";
      }
      default: {
        return "📦";
      }
    }
  };

  const getConditionLabel = (
    condition: string,
  ): { label: string; color: string } => {
    switch (condition.toUpperCase()) {
      case "NEW": {
        return { label: "New", color: "robin" };
      }
      case "LIKE_NEW": {
        return { label: "Like New", color: "saffron" };
      }
      case "GOOD": {
        return { label: "Good", color: "slate" };
      }
      case "FAIR": {
        return { label: "Fair", color: "coffee" };
      }
      case "POOR": {
        return { label: "Poor", color: "tomato" };
      }
      default: {
        return { label: condition, color: "slate" };
      }
    }
  };

  if (isLoading) {
    return (
      <div className="marketplace-page">
        <div className="container">
          <div className="loading-state">
            <div className="atomic-spinner">
              <div className="nucleus"></div>
              <div className="electron e1"></div>
              <div className="electron e2"></div>
              <div className="electron e3"></div>
            </div>
            <p>Loading item...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="marketplace-page">
        <div className="container">
          <div className="empty-state">
            <span className="empty-icon">🛍️</span>
            <h3>Item not found</h3>
            <Link to="/marketplace" className="btn btn-primary">
              Back to Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner = item.sellerId === user?.id;
  const canDelete = isOwner || user?.isAdmin;
  const conditionInfo = getConditionLabel(item.condition);

  return (
    <div className="marketplace-page">
      <div className="container">
        {/* Back Button */}
        <div className="detail-nav">
          <Link to="/marketplace" className="back-link">
            <ArrowLeft size={20} />
            Back to Marketplace
          </Link>
        </div>

        {/* Item Detail */}
        <article className="item-detail">
          {/* Item Header */}
          <header className="item-detail-header">
            <div className="item-category-badge">
              <span className="category-icon">
                {getCategoryIcon(item.category)}
              </span>
            </div>
            <div className="item-header-content">
              <div className="item-badges">
                <span className="badge badge-outline">{item.category}</span>
                <span className={`badge badge-${conditionInfo.color}`}>
                  {conditionInfo.label}
                </span>
                <span
                  className={`badge ${
                    item.status === "AVAILABLE"
                      ? "badge-robin"
                      : item.status === "RESERVED"
                        ? "badge-saffron"
                        : "badge-slate"
                  }`}
                >
                  {item.status}
                </span>
              </div>
              <h1 className="item-detail-title">{item.title}</h1>
            </div>
            {canDelete ? (
              <div className="item-actions">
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
                  onClick={handleDeleteItem}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ) : null}
          </header>

          {/* Price Card */}
          <div className="item-price-card">
            <div className="price-display">
              {item.isFree ? (
                <span className="free-label">FREE</span>
              ) : (
                <>
                  <DollarSign size={28} />
                  <span className="price-amount">{item.price}</span>
                  <span className="price-currency">PLN</span>
                </>
              )}
            </div>
            <span className="price-note">
              Listed on {formatDate(item.createdAt)}
            </span>
          </div>

          {/* Item Info */}
          <div className="item-info-grid">
            <div className="info-item">
              <Tag className="info-icon" />
              <div className="info-content">
                <span className="info-label">Category</span>
                <span className="info-value">{item.category}</span>
              </div>
            </div>
            <div className="info-item">
              <Package className="info-icon" />
              <div className="info-content">
                <span className="info-label">Condition</span>
                <span className="info-value">{conditionInfo.label}</span>
              </div>
            </div>
            {item.dorm || item.campus ? (
              <div className="info-item">
                <MapPin className="info-icon" />
                <div className="info-content">
                  <span className="info-label">Location</span>
                  <span className="info-value">
                    {[item.dorm?.name, item.campus?.name]
                      .filter(Boolean)
                      .join(", ")}
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {/* Description */}
          {item.description ? (
            <div className="item-description">
              <h2>Description</h2>
              <p>{item.description}</p>
            </div>
          ) : null}

          {/* Seller Info */}
          <div className="seller-section">
            <h3>Seller</h3>
            <div className="seller-info">
              <div className="seller-avatar">
                {item.seller?.avatarUrl ? (
                  <img
                    src={item.seller.avatarUrl}
                    alt={item.seller.firstName}
                  />
                ) : (
                  <User size={24} />
                )}
              </div>
              <div className="seller-details">
                <span className="seller-name">
                  {item.seller?.nickname ??
                    `${item.seller?.firstName ?? ""} ${item.seller?.lastName ?? ""}`}
                </span>
                {item.seller?.points !== undefined && (
                  <span className="seller-points">
                    <span className="star">★</span> {item.seller.points} points
                  </span>
                )}
              </div>
            </div>
            {!isOwner && isAuthenticated ? (
              <div className="seller-moderation">
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => void handleBlockSeller()}
                >
                  <ShieldOff size={14} /> Block seller
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-sm"
                  onClick={() => void handleReportSeller()}
                >
                  <Flag size={14} /> Report
                </button>
                {sellerNotice ? (
                  <span className="seller-notice">{sellerNotice}</span>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Action Buttons */}
          <div className="item-actions-bar">
            {isOwner ? (
              <div className="owner-actions">
                <h4>Update Status</h4>
                <div className="status-buttons">
                  <button
                    className={`btn ${
                      item.status === "AVAILABLE"
                        ? "btn-primary"
                        : "btn-outline"
                    }`}
                    onClick={async () => handleUpdateStatus("AVAILABLE")}
                    disabled={item.status === "AVAILABLE"}
                  >
                    Available
                  </button>
                  <button
                    className={`btn ${
                      item.status === "RESERVED" ? "btn-primary" : "btn-outline"
                    }`}
                    onClick={async () => handleUpdateStatus("RESERVED")}
                    disabled={item.status === "RESERVED"}
                  >
                    Reserved
                  </button>
                  <button
                    className={`btn ${
                      item.status === "SOLD" ? "btn-primary" : "btn-outline"
                    }`}
                    onClick={async () => handleUpdateStatus("SOLD")}
                    disabled={item.status === "SOLD"}
                  >
                    Sold
                  </button>
                </div>
              </div>
            ) : isAuthenticated && item.status === "AVAILABLE" ? (
              <button
                className="btn btn-primary btn-lg contact-seller-btn"
                onClick={handleContactSeller}
                disabled={isContacting}
              >
                <MessageSquare size={20} />
                {isContacting ? "Starting Chat..." : "Contact Seller"}
              </button>
            ) : !isAuthenticated && item.status === "AVAILABLE" ? (
              <div className="login-prompt">
                <Link to="/login" className="btn btn-primary btn-lg">
                  Log in to Contact Seller
                </Link>
              </div>
            ) : null}
          </div>
        </article>
      </div>

      {/* Edit Market Item Modal */}
      <EditMarketItemModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
        }}
        item={item}
        onSuccess={async () => {
          if (id) {
            const data = await marketplaceApi.getById(id);
            setItem(data);
          }
        }}
      />
    </div>
  );
}
