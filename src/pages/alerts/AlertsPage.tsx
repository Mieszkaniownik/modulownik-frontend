import {
  AlertTriangle,
  Bell,
  Clock,
  MapPin,
  Plus,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { alertsApi } from "../../api";
import type { AlertType, CreateAlertDto, LocalAlert } from "../../types";
import "./Alerts.css";

const ALERT_TYPES: { value: AlertType; label: string; emoji: string }[] = [
  { value: "TICKET_CHECK", label: "Ticket Check", emoji: "🎫" },
  { value: "PARKING_CHECK", label: "Parking Check", emoji: "🅿️" },
  { value: "SPEED_CAMERA", label: "Speed Camera", emoji: "📸" },
  { value: "POLICE", label: "Police", emoji: "👮" },
  { value: "ROAD_BLOCK", label: "Road Block", emoji: "🚧" },
  { value: "ACCIDENT", label: "Accident", emoji: "⚠️" },
  { value: "WEATHER", label: "Weather Alert", emoji: "🌧️" },
  { value: "OTHER", label: "Other", emoji: "📢" },
];

const getAlertEmoji = (type: AlertType): string => {
  return ALERT_TYPES.find((t) => t.value === type)?.emoji || "📢";
};

const getAlertLabel = (type: AlertType): string => {
  return ALERT_TYPES.find((t) => t.value === type)?.label || "Other";
};

export function AlertsPage() {
  const [alerts, setAlerts] = useState<LocalAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedAlert, setSelectedAlert] = useState<LocalAlert | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [typeFilter, setTypeFilter] = useState<AlertType | "">("");
  const [includeExpired, setIncludeExpired] = useState(false);

  const fetchAlerts = useCallback(async () => {
    try {
      setLoading(true);
      const data = await alertsApi.getAll({
        type: typeFilter || undefined,
        includeExpired,
      });
      setAlerts(data);
    } catch (error) {
      console.error("Failed to fetch alerts:", error);
    } finally {
      setLoading(false);
    }
  }, [typeFilter, includeExpired]);

  useEffect(() => {
    void fetchAlerts();
  }, [fetchAlerts]);

  const handleCreate = async (data: CreateAlertDto) => {
    try {
      await alertsApi.create(data);
      setShowCreateModal(false);
      void fetchAlerts();
    } catch (error) {
      console.error("Failed to create alert:", error);
    }
  };

  const handleVerify = async (id: string, isValid: boolean) => {
    try {
      await alertsApi.verify(id, isValid);
      void fetchAlerts();
    } catch (error) {
      console.error("Failed to verify alert:", error);
    }
  };

  return (
    <div className="alerts-page">
      <div className="alerts-header">
        <h1>
          <Bell size={32} /> Local Alerts
        </h1>
        <button
          className="btn-primary"
          onClick={() => {
            setShowCreateModal(true);
          }}
        >
          <Plus size={20} /> Report Alert
        </button>
      </div>

      <div className="alerts-filters">
        <select
          value={typeFilter}
          onChange={(e) => {
            setTypeFilter(e.target.value as AlertType | "");
          }}
        >
          <option value="">All Types</option>
          {ALERT_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.emoji} {t.label}
            </option>
          ))}
        </select>
        <label>
          <input
            type="checkbox"
            checked={includeExpired}
            onChange={(e) => {
              setIncludeExpired(e.target.checked);
            }}
          />
          Show expired alerts
        </label>
      </div>

      {loading ? (
        <div className="loading-spinner">
          <Clock size={48} />
        </div>
      ) : alerts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">✅</div>
          <h2>No active alerts</h2>
          <p>All clear! Report an alert if you see something.</p>
        </div>
      ) : (
        <div className="alerts-list">
          {alerts.map((alert) => (
            <AlertCard
              key={alert.id}
              alert={alert}
              onSelect={() => {
                setSelectedAlert(alert);
              }}
              onVerify={handleVerify}
            />
          ))}
        </div>
      )}

      {showCreateModal ? (
        <CreateAlertModal
          onClose={() => {
            setShowCreateModal(false);
          }}
          onCreate={handleCreate}
        />
      ) : null}

      {selectedAlert ? (
        <AlertDetailModal
          alert={selectedAlert}
          onClose={() => {
            setSelectedAlert(null);
          }}
          onVerify={handleVerify}
        />
      ) : null}
    </div>
  );
}

function AlertCard({
  alert,
  onSelect,
  onVerify,
}: {
  alert: LocalAlert;
  onSelect: () => void;
  onVerify: (id: string, isValid: boolean) => void;
}) {
  const verifiedCount =
    alert.verifications?.filter((v) => v.isValid).length ||
    alert.verifiedCount ||
    0;
  const disputedCount =
    alert.verifications?.filter((v) => !v.isValid).length ||
    alert.disputedCount ||
    0;
  const isUrgent =
    alert.type === "TICKET_CHECK" ||
    alert.type === "POLICE" ||
    alert.type === "ACCIDENT";

  return (
    <div
      className={`alert-card ${isUrgent ? "urgent" : ""}`}
      onClick={onSelect}
    >
      <div className="alert-card-header">
        <span className="alert-type-icon">{getAlertEmoji(alert.type)}</span>
        <div className="alert-content">
          <h3>{alert.title}</h3>
          <div className="alert-badges">
            <span className="alert-badge alert-type">
              {getAlertLabel(alert.type)}
            </span>
            <span
              className={`alert-badge alert-status ${alert.status.toLowerCase()}`}
            >
              {alert.status}
            </span>
          </div>
        </div>
      </div>
      {alert.description ? <p>{alert.description}</p> : null}
      <div className="alert-meta">
        <div className="alert-meta-left">
          <div className="alert-meta-item">
            <MapPin size={14} />
            {alert.location}
          </div>
          <div className="alert-meta-item">
            <Clock size={14} />
            {new Date(alert.createdAt).toLocaleTimeString()}
          </div>
        </div>
        <div className="alert-verification">
          <span className="verification-count">
            <span className="verification-positive">✓ {verifiedCount}</span>
            {" / "}
            <span className="verification-negative">✗ {disputedCount}</span>
          </span>
          <button
            className="verification-btn confirm"
            onClick={(e) => {
              e.stopPropagation();
              onVerify(alert.id, true);
            }}
          >
            <ThumbsUp size={14} />
          </button>
          <button
            className="verification-btn dispute"
            onClick={(e) => {
              e.stopPropagation();
              onVerify(alert.id, false);
            }}
          >
            <ThumbsDown size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

function CreateAlertModal({
  onClose,
  onCreate,
}: {
  onClose: () => void;
  onCreate: (data: CreateAlertDto) => void;
}) {
  const [formData, setFormData] = useState<CreateAlertDto>({
    type: "OTHER",
    title: "",
    location: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onCreate(formData);
  };

  return (
    <div className="alert-modal-overlay" onClick={onClose}>
      <div
        className="alert-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="alert-modal-header">
          <h2>
            <AlertTriangle size={24} /> Report Alert
          </h2>
          <button className="alert-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="alert-modal-body">
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label>Alert Type</label>
              <select
                value={formData.type}
                onChange={(e) => {
                  setFormData({
                    ...formData,
                    type: e.target.value as AlertType,
                  });
                }}
              >
                {ALERT_TYPES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.emoji} {t.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => {
                  setFormData({ ...formData, title: e.target.value });
                }}
                placeholder="Brief description"
                required
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                value={formData.location}
                onChange={(e) => {
                  setFormData({ ...formData, location: e.target.value });
                }}
                placeholder="e.g., Near T-17, Wrocław main station"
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
                placeholder="Additional details..."
              />
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>Latitude (optional)</label>
                <input
                  type="number"
                  step="any"
                  value={formData.latitude || ""}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      latitude: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    });
                  }}
                  placeholder="51.1079"
                />
              </div>
              <div className="form-group">
                <label>Longitude (optional)</label>
                <input
                  type="number"
                  step="any"
                  value={formData.longitude || ""}
                  onChange={(e) => {
                    setFormData({
                      ...formData,
                      longitude: e.target.value
                        ? Number(e.target.value)
                        : undefined,
                    });
                  }}
                  placeholder="17.0385"
                />
              </div>
            </div>
            <button type="submit" className="btn-primary">
              Report Alert
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

function AlertDetailModal({
  alert,
  onClose,
  onVerify,
}: {
  alert: LocalAlert;
  onClose: () => void;
  onVerify: (id: string, isValid: boolean) => void;
}) {
  const verifiedCount =
    alert.verifications?.filter((v) => v.isValid).length ||
    alert.verifiedCount ||
    0;
  const disputedCount =
    alert.verifications?.filter((v) => !v.isValid).length ||
    alert.disputedCount ||
    0;

  return (
    <div className="alert-modal-overlay" onClick={onClose}>
      <div
        className="alert-modal"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <div className="alert-modal-header">
          <h2>{alert.title}</h2>
          <button className="alert-modal-close" onClick={onClose}>
            <X size={24} />
          </button>
        </div>
        <div className="alert-modal-body">
          <div className="alert-detail-type">
            <span className="alert-detail-type-icon">
              {getAlertEmoji(alert.type)}
            </span>
            <div className="alert-detail-type-info">
              <h3>{getAlertLabel(alert.type)}</h3>
              <span
                className={`alert-badge alert-status ${alert.status.toLowerCase()}`}
              >
                {alert.status}
              </span>
            </div>
          </div>

          <div className="alert-detail-location">
            <MapPin size={20} />
            <span>{alert.location}</span>
          </div>

          {alert.description ? (
            <p style={{ marginBottom: "var(--space-lg)" }}>
              {alert.description}
            </p>
          ) : null}

          <div className="alert-detail-verification">
            <div className="verification-stats">
              <div className="verification-stat">
                <div className="verification-stat-value positive">
                  {verifiedCount}
                </div>
                <div className="verification-stat-label">Confirmed</div>
              </div>
              <div className="verification-stat">
                <div className="verification-stat-value negative">
                  {disputedCount}
                </div>
                <div className="verification-stat-label">Disputed</div>
              </div>
            </div>
            <div className="verification-actions">
              <button
                className="verification-btn confirm"
                onClick={() => {
                  onVerify(alert.id, true);
                }}
                style={{ padding: "var(--space-md) var(--space-lg)" }}
              >
                <ThumbsUp size={18} /> Confirm
              </button>
              <button
                className="verification-btn dispute"
                onClick={() => {
                  onVerify(alert.id, false);
                }}
                style={{ padding: "var(--space-md) var(--space-lg)" }}
              >
                <ThumbsDown size={18} /> Dispute
              </button>
            </div>
          </div>

          <div
            style={{
              fontSize: "0.85rem",
              color: "var(--coffee)",
              opacity: 0.7,
            }}
          >
            <p>
              Reported by{" "}
              {alert.author?.nickname || alert.author?.firstName || "Anonymous"}{" "}
              • {new Date(alert.createdAt).toLocaleString()}
            </p>
            {alert.expiresAt ? (
              <p>Expires: {new Date(alert.expiresAt).toLocaleString()}</p>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AlertsPage;
