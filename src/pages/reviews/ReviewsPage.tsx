import {
  Clock,
  Lightbulb,
  Plus,
  Star,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { reviewsApi } from "../../api";
import type {
  CreateReviewDto,
  CreateWishDto,
  LocationReview,
  LocationWish,
  ReviewTargetType,
} from "../../types";
import "./Reviews.css";

const TARGET_TYPES: { value: ReviewTargetType; label: string }[] = [
  { value: "CAMPUS", label: "🏫 Campus" },
  { value: "DORM", label: "🏠 Dorm" },
  { value: "FLOOR", label: "🔢 Floor" },
  { value: "MODULE", label: "🚪 Module" },
];

export function ReviewsPage() {
  const [activeTab, setActiveTab] = useState<"reviews" | "wishes">("reviews");
  const [reviews, setReviews] = useState<LocationReview[]>([]);
  const [wishes, setWishes] = useState<LocationWish[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateReview, setShowCreateReview] = useState(false);
  const [showCreateWish, setShowCreateWish] = useState(false);
  const [targetTypeFilter, setTargetTypeFilter] = useState<
    ReviewTargetType | ""
  >("");

  const fetchReviews = useCallback(async () => {
    try {
      setLoading(true);
      const data = await reviewsApi.getReviews({
        targetType: targetTypeFilter || undefined,
      });
      setReviews(data);
    } catch (error) {
      console.error("Failed to fetch reviews:", error);
    } finally {
      setLoading(false);
    }
  }, [targetTypeFilter]);

  const fetchWishes = useCallback(async () => {
    try {
      setLoading(true);
      const data = await reviewsApi.getWishes({
        targetType: targetTypeFilter || undefined,
      });
      setWishes(data);
    } catch (error) {
      console.error("Failed to fetch wishes:", error);
    } finally {
      setLoading(false);
    }
  }, [targetTypeFilter]);

  useEffect(() => {
    if (activeTab === "reviews") {
      void fetchReviews();
    } else {
      void fetchWishes();
    }
  }, [activeTab, fetchReviews, fetchWishes]);

  const handleCreateReview = async (data: CreateReviewDto) => {
    try {
      await reviewsApi.createReview(data);
      setShowCreateReview(false);
      void fetchReviews();
    } catch (error) {
      console.error("Failed to create review:", error);
    }
  };

  const handleCreateWish = async (data: CreateWishDto) => {
    try {
      await reviewsApi.createWish(data);
      setShowCreateWish(false);
      void fetchWishes();
    } catch (error) {
      console.error("Failed to create wish:", error);
    }
  };

  const handleUpvoteWish = async (id: string) => {
    try {
      await reviewsApi.toggleWishVote(id);
      void fetchWishes();
    } catch (error) {
      console.error("Failed to upvote wish:", error);
    }
  };

  return (
    <div className="reviews-page">
      <div className="reviews-header">
        <h1>
          <Star size={32} /> Reviews & Wishes
        </h1>
        <button
          className="btn-primary"
          onClick={() => {
            activeTab === "reviews"
              ? setShowCreateReview(true)
              : setShowCreateWish(true);
          }}
        >
          <Plus size={20} />{" "}
          {activeTab === "reviews" ? "Write Review" : "Add Wish"}
        </button>
      </div>

      <div className="reviews-tabs">
        <button
          className={`tab-btn ${activeTab === "reviews" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("reviews");
          }}
        >
          <Star size={16} /> Reviews
        </button>
        <button
          className={`tab-btn ${activeTab === "wishes" ? "active" : ""}`}
          onClick={() => {
            setActiveTab("wishes");
          }}
        >
          <Lightbulb size={16} /> Wish List
        </button>
      </div>

      <div className="reviews-filters">
        <select
          value={targetTypeFilter}
          onChange={(e) => {
            setTargetTypeFilter(e.target.value as ReviewTargetType | "");
          }}
        >
          <option value="">All Locations</option>
          {TARGET_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <Clock size={48} />
        </div>
      ) : activeTab === "reviews" ? (
        reviews.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">⭐</div>
            <h2>No reviews yet</h2>
            <p>Be the first to review a location!</p>
          </div>
        ) : (
          <div className="reviews-list">
            {reviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        )
      ) : wishes.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">💡</div>
          <h2>No wishes yet</h2>
          <p>Share what you&apos;d like to see improved!</p>
        </div>
      ) : (
        <div className="wishes-list">
          {wishes.map((wish) => (
            <WishCard key={wish.id} wish={wish} onUpvote={handleUpvoteWish} />
          ))}
        </div>
      )}

      {showCreateReview ? (
        <CreateReviewModal
          onClose={() => {
            setShowCreateReview(false);
          }}
          onCreate={handleCreateReview}
        />
      ) : null}

      {showCreateWish ? (
        <CreateWishModal
          onClose={() => {
            setShowCreateWish(false);
          }}
          onCreate={handleCreateWish}
        />
      ) : null}
    </div>
  );
}

function ReviewCard({ review }: { review: LocationReview }) {
  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, index) => (
      <Star
        key={index}
        size={16}
        className={`star ${index < rating ? "filled" : ""}`}
        fill={index < rating ? "currentColor" : "none"}
      />
    ));
  };

  return (
    <div className="review-card">
      <div className="review-card-header">
        <div className="review-target">
          <span className="review-target-type">{review.targetType}</span>
          <span className="review-target-name">
            Location #{review.targetId.slice(0, 8)}
          </span>
        </div>
        <div className="review-rating">{renderStars(review.rating)}</div>
      </div>
      {review.title ? <div className="review-title">{review.title}</div> : null}
      {review.content ? (
        <p className="review-content">{review.content}</p>
      ) : null}
      {(review.pros.length > 0 || review.cons.length > 0) && (
        <div className="review-pros-cons">
          {review.pros.length > 0 && (
            <div className="pros">
              <h5>
                <ThumbsUp size={14} /> Pros
              </h5>
              <ul>
                {review.pros.map((pro, index) => (
                  <li key={index}>{pro}</li>
                ))}
              </ul>
            </div>
          )}
          {review.cons.length > 0 && (
            <div className="cons">
              <h5>
                <ThumbsDown size={14} /> Cons
              </h5>
              <ul>
                {review.cons.map((con, index) => (
                  <li key={index}>{con}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
      <div className="review-meta">
        <div className="review-author">
          <div className="author-avatar">
            {(review.author?.nickname ||
              review.author?.firstName)?.[0]?.toUpperCase() || "?"}
          </div>
          <span>
            {review.author?.nickname || review.author?.firstName || "Anonymous"}
          </span>
        </div>
        <span>{new Date(review.createdAt).toLocaleDateString()}</span>
      </div>
    </div>
  );
}

function WishCard({
  wish,
  onUpvote,
}: {
  wish: LocationWish;
  onUpvote: (id: string) => void;
}) {
  return (
    <div className="wish-card">
      <div className="wish-content">
        <div className="wish-title">{wish.title}</div>
        {wish.description ? (
          <p className="wish-description">{wish.description}</p>
        ) : null}
        <div className="wish-meta">
          {wish.targetType} • {wish.category || "General"} • by{" "}
          {wish.author?.nickname || wish.author?.firstName || "Anonymous"} •{" "}
          {new Date(wish.createdAt).toLocaleDateString()}
        </div>
      </div>
      <div className="wish-upvote">
        <button
          className="wish-upvote-btn"
          onClick={() => {
            onUpvote(wish.id);
          }}
        >
          <ThumbsUp size={20} />
        </button>
        <span className="wish-upvote-count">{wish.upvotes}</span>
      </div>
    </div>
  );
}

function CreateReviewModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateReviewDto) => void;
}) {
  const [formData, setFormData] = useState<CreateReviewDto>({
    targetType: "DORM",
    targetId: "",
    rating: 0,
  });
  const [pros, setPros] = useState<string[]>([]);
  const [cons, setCons] = useState<string[]>([]);
  const [proInput, setProInput] = useState("");
  const [conInput, setConInput] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate({ ...formData, pros, cons });
  };

  const addPro = () => {
    if (proInput.trim()) {
      setPros([...pros, proInput.trim()]);
      setProInput("");
    }
  };

  const addCon = () => {
    if (conInput.trim()) {
      setCons([...cons, conInput.trim()]);
      setConInput("");
    }
  };

  return (
    <div className="review-modal-overlay" onClick={onClose}>
      <div
        className="review-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="review-modal-header">
          <h2>Write a Review</h2>
          <button className="review-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="review-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Location Type</label>
              <select
                value={formData.targetType}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    targetType: e.target.value as ReviewTargetType,
                  });
                }}
              >
                {TARGET_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Location ID</label>
              <input
                type="text"
                value={formData.targetId}
                onChange={(e) => {
                  setFormData({ ...formData, targetId: e.target.value });
                }}
                placeholder="Enter the location ID"
                required
              />
            </div>
            <div className="form-group">
              <label>Rating</label>
              <div className="rating-input">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`rating-star ${
                      star <= formData.rating ? "active" : ""
                    }`}
                    onClick={() => {
                      setFormData({ ...formData, rating: star });
                    }}
                    fill={star <= formData.rating ? "currentColor" : "none"}
                  />
                ))}
              </div>
            </div>
            <div className="form-group">
              <label>Title (optional)</label>
              <input
                type="text"
                value={formData.title || ""}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="Sum up your experience"
              />
            </div>
            <div className="form-group">
              <label>Review (optional)</label>
              <textarea
                value={formData.content || ""}
                onChange={(e) => {
                  setFormData({ ...formData, content: e.target.value });
                }}
                placeholder="Share your experience..."
              />
            </div>
            <div className="form-group">
              <label>Pros</label>
              <div className="tags-input">
                {pros.map((pro, index) => (
                  <span key={index} className="tag">
                    {pro}
                    <button
                      type="button"
                      onClick={() => {
                        setPros(pros.filter((_, index_) => index_ !== index));
                      }}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={proInput}
                  onChange={(e) => {
                    setProInput(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addPro();
                    }
                  }}
                  placeholder="Add a pro..."
                />
              </div>
            </div>
            <div className="form-group">
              <label>Cons</label>
              <div className="tags-input">
                {cons.map((con, index) => (
                  <span key={index} className="tag">
                    {con}
                    <button
                      type="button"
                      onClick={() => {
                        setCons(cons.filter((_, index_) => index_ !== index));
                      }}
                    >
                      <X size={12} />
                    </button>
                  </span>
                ))}
                <input
                  type="text"
                  value={conInput}
                  onChange={(e) => {
                    setConInput(e.target.value);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addCon();
                    }
                  }}
                  placeholder="Add a con..."
                />
              </div>
            </div>
            <button
              type="submit"
              className="btn-primary"
              disabled={!formData.rating}
            >
              Submit Review
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function CreateWishModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateWishDto) => void;
}) {
  const [formData, setFormData] = useState<CreateWishDto>({
    targetType: "DORM",
    targetId: "",
    title: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="review-modal-overlay" onClick={onClose}>
      <div
        className="review-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="review-modal-header">
          <h2>Add a Wish</h2>
          <button className="review-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="review-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Location Type</label>
              <select
                value={formData.targetType}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    targetType: e.target.value as ReviewTargetType,
                  });
                }}
              >
                {TARGET_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Location ID</label>
              <input
                type="text"
                value={formData.targetId}
                onChange={(e) => {
                  setFormData({ ...formData, targetId: e.target.value });
                }}
                placeholder="Enter the location ID"
                required
              />
            </div>
            <div className="form-group">
              <label>What do you wish for?</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="e.g., Better WiFi in common areas"
                required
              />
            </div>
            <div className="form-group">
              <label>Description (optional)</label>
              <textarea
                value={formData.description || ""}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                }}
                placeholder="Explain why this would be helpful..."
              />
            </div>
            <div className="form-group">
              <label>Category (optional)</label>
              <input
                type="text"
                value={formData.category || ""}
                onChange={(e) => {
                  setFormData({ ...formData, category: e.target.value });
                }}
                placeholder="e.g., Infrastructure, Facilities, Services"
              />
            </div>
            <button type="submit" className="btn-primary">
              Submit Wish
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default ReviewsPage;
