import { useEffect, useState } from "react";

import { eventsApi, locationsApi } from "../../api";
import type { Campus, Dorm, Event, EventScope, Floor } from "../../types";
import "./Modal.css";

interface EditEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  event: Event | null;
}

const EVENT_SCOPES: { value: EventScope; label: string }[] = [
  { value: "CAMPUS", label: "Campus-wide" },
  { value: "DORM", label: "Dorm" },
  { value: "FLOOR", label: "Floor" },
  { value: "MODULE", label: "Module" },
];

// Helper to convert ISO date to local datetime-local input format
const toDateTimeLocal = (isoString: string | undefined): string => {
  if (!isoString) {
    return "";
  }
  const date = new Date(isoString);
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60 * 1000);
  return localDate.toISOString().slice(0, 16);
};

export function EditEventModal({
  isOpen,
  onClose,
  onSuccess,
  event,
}: EditEventModalProps) {
  const [loading, setLoading] = useState(false);
  const [campuses, setCampuses] = useState<Campus[]>([]);
  const [dorms, setDorms] = useState<Dorm[]>([]);
  const [floors, setFloors] = useState<Floor[]>([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    scope: "DORM" as EventScope,
    startTime: "",
    endTime: "",
    location: "",
    maxAttendees: "",
    isPublic: true,
    campusId: "",
    dormId: "",
    floorId: "",
  });

  // Initialize form data when event changes
  useEffect(() => {
    if (event && isOpen) {
      setFormData({
        title: event.title,
        description: event.description,
        scope: event.scope,
        startTime: toDateTimeLocal(event.startTime),
        endTime: toDateTimeLocal(event.endTime),
        location: event.location || "",
        maxAttendees: event.maxAttendees?.toString() || "",
        isPublic: event.isPublic,
        campusId: event.campusId || "",
        dormId: event.dormId || "",
        floorId: event.floorId || "",
      });
    }
  }, [event, isOpen]);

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
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.startTime ||
      !event
    ) {
      return;
    }

    try {
      setLoading(true);
      await eventsApi.update(event.id, {
        title: formData.title,
        description: formData.description,
        scope: formData.scope,
        startTime: new Date(formData.startTime).toISOString(),
        endTime: formData.endTime
          ? new Date(formData.endTime).toISOString()
          : undefined,
        location: formData.location || undefined,
        maxAttendees: formData.maxAttendees
          ? Number.parseInt(formData.maxAttendees, 10)
          : undefined,
        isPublic: formData.isPublic,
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
      console.error("Failed to update event:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen || !event) {
    return null;
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div
        className="modal-content modal-large"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <header className="modal-header">
          <h2>Edit Event</h2>
          <button className="modal-close" onClick={onClose}>
            ×
          </button>
        </header>

        <form onSubmit={handleSubmit} className="modal-form">
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Event Title</label>
            <input
              type="text"
              className="form-input"
              value={formData.title}
              onChange={(e) => {
                setFormData({ ...formData, title: e.target.value });
              }}
              placeholder="What's the event?"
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
              placeholder="Tell people about this event..."
              required
              rows={4}
            />
          </div>

          {/* Date/Time */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Start Time</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.startTime}
                onChange={(e) => {
                  setFormData({ ...formData, startTime: e.target.value });
                }}
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">End Time (optional)</label>
              <input
                type="datetime-local"
                className="form-input"
                value={formData.endTime}
                onChange={(e) => {
                  setFormData({ ...formData, endTime: e.target.value });
                }}
              />
            </div>
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">Location</label>
            <input
              type="text"
              className="form-input"
              value={formData.location}
              onChange={(e) => {
                setFormData({ ...formData, location: e.target.value });
              }}
              placeholder="Where is it happening?"
            />
          </div>

          {/* Max Attendees */}
          <div className="form-group">
            <label className="form-label">Max Attendees (optional)</label>
            <input
              type="number"
              className="form-input"
              value={formData.maxAttendees}
              onChange={(e) => {
                setFormData({ ...formData, maxAttendees: e.target.value });
              }}
              placeholder="Leave empty for unlimited"
              min={1}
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
                  scope: e.target.value as EventScope,
                });
              }}
            >
              {EVENT_SCOPES.map((scope) => (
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

          {/* Public */}
          <div className="form-group checkbox-group">
            <label className="checkbox-label">
              <input
                type="checkbox"
                checked={formData.isPublic}
                onChange={(e) => {
                  setFormData({ ...formData, isPublic: e.target.checked });
                }}
              />
              <span className="checkbox-text">
                Public event (visible to everyone in scope)
              </span>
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
                loading ||
                !formData.title.trim() ||
                !formData.description.trim() ||
                !formData.startTime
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
