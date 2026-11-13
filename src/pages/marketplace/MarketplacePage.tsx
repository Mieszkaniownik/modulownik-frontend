import { Loader2, Plus } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { marketplaceApi } from "../../api";
import { CreateMarketItemModal } from "../../components/modals";
import { useAuthStore } from "../../stores/auth-store";
import type { MarketItem } from "../../types";
import "./Marketplace.css";

const ITEMS_PER_PAGE = 12;

export function MarketplacePage() {
  const { user } = useAuthStore();
  const [items, setItems] = useState<MarketItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [cursor, setCursor] = useState<string | undefined>();
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "available">("all");
  const [showCreateModal, setShowCreateModal] = useState(false);

  const observer = useRef<IntersectionObserver | null>(null);

  const fetchItems = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) {
        setLoading(true);
        setCursor(undefined);
      } else {
        setIsLoadingMore(true);
      }

      try {
        const currentCursor = isRefresh ? undefined : cursor;
        const response = await marketplaceApi.getItemsPaginated({
          status: filter === "available" ? "AVAILABLE" : undefined,
          cursor: currentCursor,
          limit: ITEMS_PER_PAGE,
        });

        if (isRefresh) {
          setItems(response.items);
        } else {
          setItems((previous) => [...previous, ...response.items]);
        }

        setCursor(response.nextCursor);
        setHasMore(response.hasMore);
        setError(null);
      } catch (error_) {
        setError("Failed to load marketplace");
        console.error(error_);
      } finally {
        setLoading(false);
        setIsLoadingMore(false);
      }
    },
    [cursor, filter],
  );

  // Initial load and filter change
  useEffect(() => {
    void fetchItems(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // Infinite scroll observer
  const lastItemRef = useCallback(
    (node: HTMLElement | null) => {
      if (loading || isLoadingMore) {
        return;
      }

      if (observer.current) {
        observer.current.disconnect();
      }

      observer.current = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && hasMore) {
            void fetchItems(false);
          }
        },
        { threshold: 0.1, rootMargin: "200px" },
      );

      if (node) {
        observer.current.observe(node);
      }
    },
    [hasMore, loading, isLoadingMore, fetchItems],
  );

  const handleItemCreated = () => {
    void fetchItems(true);
  };

  const filteredItems = items;

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case "badge": {
        return "🏅";
      }
      case "theme": {
        return "🎨";
      }
      case "avatar": {
        return "👤";
      }
      case "boost": {
        return "⚡";
      }
      default: {
        return "✨";
      }
    }
  };

  return (
    <div className="marketplace-page">
      <div className="container">
        {/* Header */}
        <header className="marketplace-header">
          <div className="header-content">
            <div>
              <h1 className="page-title">Marketplace</h1>
              <p className="page-subtitle">
                Exchange your points for awesome rewards!
              </p>
            </div>
            <div className="header-actions">
              {user ? (
                <>
                  <button
                    onClick={() => {
                      setShowCreateModal(true);
                    }}
                    className="btn btn-primary"
                  >
                    <Plus size={20} />
                    Sell Item
                  </button>
                  <div className="user-balance">
                    <span className="balance-label">Your Points</span>
                    <span className="balance-amount">
                      <span className="star">★</span>
                      {user.points || 0}
                    </span>
                  </div>
                </>
              ) : null}
            </div>
          </div>
        </header>

        {/* Filters */}
        <div className="marketplace-filters">
          <div className="filter-tabs">
            {["all", "available"].map((f) => (
              <button
                key={f}
                className={`filter-tab ${filter === f ? "active" : ""}`}
                onClick={() => {
                  setFilter(f as typeof filter);
                }}
              >
                {f === "all" && "🛍️ All Items"}
                {f === "available" && "✅ Available"}
              </button>
            ))}
          </div>
        </div>

        {/* Content */}
        <div className="marketplace-content">
          {loading ? (
            <div className="loading-state">
              <div className="atomic-spinner"></div>
              <p>Loading marketplace...</p>
            </div>
          ) : error ? (
            <div className="error-state">
              <span className="error-icon">⚠️</span>
              <p>{error}</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="empty-state">
              <span className="empty-icon">🏪</span>
              <h3>No Items Available</h3>
              <p>Check back later for new rewards!</p>
            </div>
          ) : (
            <>
              <div className="marketplace-grid">
                {filteredItems.map((item, index) => (
                  <Link
                    key={item.id}
                    to={`/marketplace/${item.id}`}
                    className="item-card"
                    ref={
                      index === filteredItems.length - 1 ? lastItemRef : null
                    }
                  >
                    <div className="item-card-badge">
                      {getCategoryIcon(item.category)}
                    </div>
                    <div className="item-card-content">
                      <h3 className="item-card-title">{item.title}</h3>
                      <p className="item-card-description">
                        {item.description}
                      </p>
                      <div className="item-card-footer">
                        <div className="item-price">
                          {item.isFree ? (
                            <span className="free-tag">FREE</span>
                          ) : (
                            <>
                              <span className="price-amount">
                                {item.price || 0}
                              </span>
                              <span className="price-label">PLN</span>
                            </>
                          )}
                        </div>
                        <div className="item-status">
                          {item.status === "AVAILABLE" ? (
                            <span className="in-stock">Available</span>
                          ) : item.status === "RESERVED" ? (
                            <span className="reserved">Reserved</span>
                          ) : (
                            <span className="out-of-stock">Sold</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
              {isLoadingMore ? (
                <div className="loading-more">
                  <Loader2 className="spinner" size={24} />
                  <span>Loading more items...</span>
                </div>
              ) : null}
              {!hasMore && filteredItems.length > 0 && (
                <div className="end-of-feed">
                  <span>You&apos;ve seen all items!</span>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Create Market Item Modal */}
      <CreateMarketItemModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
        }}
        onSuccess={handleItemCreated}
      />
    </div>
  );
}
