import {
  Briefcase,
  Clock,
  DollarSign,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { servicesApi } from "../../api";
import type {
  CreateServiceBookingDto,
  CreateServiceListingDto,
  ServiceCategory,
  ServiceListing,
} from "../../types";
import "./Services.css";

const SERVICE_CATEGORIES: { value: ServiceCategory; label: string }[] = [
  { value: "TUTORING", label: "📚 Tutoring" },
  { value: "REPAIR", label: "🔧 Repair" },
  { value: "CLEANING", label: "🧹 Cleaning" },
  { value: "COOKING", label: "🍳 Cooking" },
  { value: "IT_HELP", label: "💻 IT Help" },
  { value: "TRANSPORT", label: "🚗 Transport" },
  { value: "OTHER", label: "📦 Other" },
];

const getCategoryEmoji = (category: ServiceCategory): string => {
  const found = SERVICE_CATEGORIES.find((c) => c.value === category);
  return found?.label.split(" ")[0] || "📦";
};

export function ServicesPage() {
  const [listings, setListings] = useState<ServiceListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedListing, setSelectedListing] = useState<ServiceListing | null>(
    null,
  );
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<ServiceCategory | "">(
    "",
  );

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      const data = await servicesApi.getListings({
        search: searchQuery || undefined,
        category: categoryFilter || undefined,
      });
      setListings(data);
    } catch (error) {
      console.error("Failed to fetch listings:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, categoryFilter]);

  useEffect(() => {
    void fetchListings();
  }, [fetchListings]);

  const handleCreateListing = async (data: CreateServiceListingDto) => {
    try {
      await servicesApi.createListing(data);
      setShowCreateModal(false);
      void fetchListings();
    } catch (error) {
      console.error("Failed to create listing:", error);
    }
  };

  const handleBookService = async (data: CreateServiceBookingDto) => {
    try {
      await servicesApi.createBooking(data);
      setSelectedListing(null);
      // eslint-disable-next-line no-alert
      alert("Booking request sent!");
    } catch (error) {
      console.error("Failed to book service:", error);
    }
  };

  return (
    <div className="services-page">
      <div className="services-header">
        <h1>
          <Briefcase size={32} /> Services Marketplace
        </h1>
        <button
          className="btn-primary"
          onClick={() => {
            setShowCreateModal(true);
          }}
        >
          <Plus size={20} /> Offer a Service
        </button>
      </div>

      <div className="services-filters">
        <div style={{ position: "relative" }}>
          <Search
            size={18}
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
            }}
          />
          <input
            type="text"
            placeholder="Search services..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
            }}
            style={{ paddingLeft: 40 }}
          />
        </div>
        <select
          value={categoryFilter}
          onChange={(e) => {
            setCategoryFilter(e.target.value as ServiceCategory | "");
          }}
        >
          <option value="">All Categories</option>
          {SERVICE_CATEGORIES.map((cat) => (
            <option key={cat.value} value={cat.value}>
              {cat.label}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <Clock size={48} className="spin" />
        </div>
      ) : listings.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🔍</div>
          <h2>No services found</h2>
          <p>Be the first to offer a service!</p>
        </div>
      ) : (
        <div className="services-grid">
          {listings.map((listing) => (
            <div
              key={listing.id}
              className="service-card"
              onClick={() => {
                setSelectedListing(listing);
              }}
            >
              <div className="service-card-header">
                <h3>{listing.title}</h3>
                <span className="service-category">
                  {getCategoryEmoji(listing.category)}{" "}
                  {listing.category.replace("_", " ")}
                </span>
              </div>
              <p>{listing.description.slice(0, 120)}...</p>
              <div className="service-card-footer">
                <span className="service-price">
                  {listing.price ? (
                    <>
                      <DollarSign size={18} />
                      {listing.price} {listing.priceUnit || "PLN"}
                    </>
                  ) : (
                    "Negotiable"
                  )}
                </span>
                {listing.provider ? (
                  <div className="service-provider">
                    <div className="service-provider-avatar">
                      {(listing.provider.user?.nickname ||
                        listing.provider.user?.firstName)?.[0]?.toUpperCase() ||
                        "?"}
                    </div>
                    <div className="service-rating">
                      <Star size={14} fill="currentColor" />
                      {listing.provider.avgRating.toFixed(1)}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create Listing Modal */}
      {showCreateModal ? (
        <CreateListingModal
          onClose={() => {
            setShowCreateModal(false);
          }}
          onCreate={handleCreateListing}
        />
      ) : null}

      {/* Service Detail Modal */}
      {selectedListing ? (
        <ServiceDetailModal
          listing={selectedListing}
          onClose={() => {
            setSelectedListing(null);
          }}
          onBook={handleBookService}
        />
      ) : null}
    </div>
  );
}

function CreateListingModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateServiceListingDto) => void;
}) {
  const [formData, setFormData] = useState<CreateServiceListingDto>({
    title: "",
    description: "",
    category: "OTHER",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="service-modal-overlay" onClick={onClose}>
      <div
        className="service-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="service-modal-header">
          <h2>Offer a Service</h2>
          <button className="service-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="service-modal-body">
          <form className="service-modal-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="What service do you offer?"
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
                    category: e.target.value as ServiceCategory,
                  });
                }}
              >
                {SERVICE_CATEGORIES.map((cat) => (
                  <option key={cat.value} value={cat.value}>
                    {cat.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => {
                  setFormData({ ...formData, description: e.target.value });
                }}
                placeholder="Describe your service in detail..."
                required
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Price (optional)</label>
                <input
                  type="number"
                  value={formData.price || ""}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      price: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    });
                  }}
                  placeholder="0"
                />
              </div>
              <div className="form-group">
                <label>Price Unit</label>
                <input
                  type="text"
                  value={formData.priceUnit || ""}
                  onChange={(e) => {
                    setFormData({ ...formData, priceUnit: e.target.value });
                  }}
                  placeholder="PLN/hour"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              Create Listing
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function ServiceDetailModal({
  listing,
  onClose,
  onBook,
}: {
  listing: ServiceListing;
  onClose: () => void;
  onBook: (data: CreateServiceBookingDto) => void;
}) {
  const [scheduledDate, setScheduledDate] = useState("");
  const [message, setMessage] = useState("");

  const handleBook = (e: React.FormEvent) => {
    e.preventDefault();
    onBook({
      listingId: listing.id,
      scheduledDate: new Date(scheduledDate).toISOString(),
      message,
    });
  };

  return (
    <div className="service-modal-overlay" onClick={onClose}>
      <div
        className="service-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="service-modal-header">
          <h2>{listing.title}</h2>
          <button className="service-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="service-modal-body">
          <div className="service-detail-info">
            <span className="service-category">
              {getCategoryEmoji(listing.category)}{" "}
              {listing.category.replace("_", " ")}
            </span>
            <p style={{ marginTop: "var(--space-md)" }}>
              {listing.description}
            </p>
            {listing.price ? (
              <p
                className="service-price"
                style={{ fontSize: "1.5rem", marginTop: "var(--space-md)" }}
              >
                <DollarSign size={24} />
                {listing.price} {listing.priceUnit || "PLN"}
              </p>
            ) : null}
            {listing.provider ? (
              <div style={{ marginTop: "var(--space-lg)" }}>
                <h3>Provider</h3>
                <div className="service-provider">
                  <div className="service-provider-avatar">
                    {(listing.provider.user?.nickname ||
                      listing.provider.user?.firstName)?.[0]?.toUpperCase() ||
                      "?"}
                  </div>
                  <span>
                    {listing.provider.user?.nickname ||
                      listing.provider.user?.firstName}
                  </span>
                  <div className="service-rating">
                    <Star size={16} fill="currentColor" />
                    {listing.provider.avgRating.toFixed(1)} (
                    {listing.provider.totalReviews} reviews)
                  </div>
                </div>
                {listing.provider.bio ? (
                  <p style={{ marginTop: "var(--space-sm)" }}>
                    {listing.provider.bio}
                  </p>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="book-form">
            <h4>Book this service</h4>
            <form onSubmit={handleBook}>
              <div className="form-group">
                <label>Preferred Date & Time</label>
                <input
                  type="datetime-local"
                  value={scheduledDate}
                  onChange={(e) => {
                    setScheduledDate(e.target.value);
                  }}
                  required
                />
              </div>
              <div className="form-group">
                <label>Message (optional)</label>
                <textarea
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                  }}
                  placeholder="Any additional information..."
                />
              </div>
              <button type="submit" className="btn-primary">
                Send Booking Request
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ServicesPage;
