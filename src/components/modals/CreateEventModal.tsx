import { useEffect, useState } from "react";

import { eventsApi, locationsApi } from "../../api";
import type { Campus, Dorm, EventScope, Floor } from "../../types";
import "./Modal.css";

interface CreateEventModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const EVENT_SCOPES: { value: EventScope; label: string }[] = [
  { value: "CAMPUS", label: "Campus-wide" },
  { value: "DORM", label: "Dorm" },
  { value: "FLOOR", label: "Floor" },
  { value: "MODULE", label: "Module" },
];

export function CreateEventModal({
  isOpen,
  onClose,
  onSuccess,
}: CreateEventModalProps) {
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
      description: "",
      scope: "DORM",
      startTime: "",
      endTime: "",
      location: "",
      maxAttendees: "",
      isPublic: true,
      campusId: campuses[0]?.id || "",
      dormId: dorms[0]?.id || "",
      floorId: "",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !formData.title.trim() ||
      !formData.description.trim() ||
      !formData.startTime
    ) {
      return;
    }

    try {
      setLoading(true);
      await eventsApi.create({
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
      resetForm();
    } catch (error) {
      console.error("Failed to create event:", error);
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
        className="modal-content modal-large"
        onClick={(e) => {
          e.stopPropagation();
        }}
      >
        <header className="modal-header">
          <h2>Create New Event</h2>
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
              <label className="form-label">Start Date & Time</label>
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
              <label className="form-label">End Date & Time (Optional)</label>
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

          {/* Location & Capacity */}
          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Location</label>
              <input
                type="text"
                className="form-input"
                value={formData.location}
                onChange={(e) => {
                  setFormData({ ...formData, location: e.target.value });
                }}
                placeholder="e.g., Common Room, Room 305"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Max Attendees (Optional)</label>
              <input
                type="number"
                className="form-input"
                min="1"
                value={formData.maxAttendees}
                onChange={(e) => {
                  setFormData({ ...formData, maxAttendees: e.target.value });
                }}
                placeholder="Leave empty for unlimited"
              />
            </div>
          </div>

          {/* Scope */}
          <div className="form-group">
            <label className="form-label">Who can see this event?</label>
            <div className="scope-selector">
              {EVENT_SCOPES.map((scope) => (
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

          {/* Public */}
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
              disabled={
                loading ||
                !formData.title ||
                !formData.description ||
                !formData.startTime
              }
            >
              {loading ? "Creating..." : "Create Event"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
