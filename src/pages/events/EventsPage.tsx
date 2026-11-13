import { Calendar, Clock, MapPin, Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { eventsApi } from "../../api";
import { CreateEventModal } from "../../components/modals";
import { useAuthStore } from "../../stores";
import type { Event, EventScope } from "../../types";
import "./Events.css";

const SCOPES: { value: EventScope | "ALL"; label: string }[] = [
  { value: "ALL", label: "All Events" },
  { value: "CAMPUS", label: "Campus" },
  { value: "DORM", label: "Dorm" },
  { value: "FLOOR", label: "Floor" },
  { value: "MODULE", label: "Module" },
];

export function EventsPage() {
  const { isAuthenticated } = useAuthStore();
  const [events, setEvents] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedScope, setSelectedScope] = useState<EventScope | "ALL">("ALL");
  const [showPast, setShowPast] = useState(false);
  const [showCreateModal, setShowCreateModal] = useState(false);

  useEffect(() => {
    const fetchEvents = async () => {
      setIsLoading(true);
      try {
        const data = await eventsApi.getAll({
          scope: selectedScope === "ALL" ? undefined : selectedScope,
          upcoming: !showPast,
        });
        setEvents(data);
      } catch (error) {
        console.error("Failed to fetch events:", error);
      } finally {
        setIsLoading(false);
      }
    };
    void fetchEvents();
  }, [selectedScope, showPast]);

  const handleEventCreated = async () => {
    setIsLoading(true);
    try {
      const data = await eventsApi.getAll({
        scope: selectedScope === "ALL" ? undefined : selectedScope,
        upcoming: !showPast,
      });
      setEvents(data);
    } catch (error) {
      console.error("Failed to fetch events:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return {
      day: date.getDate(),
      month: date.toLocaleDateString("en", { month: "short" }),
      time: date.toLocaleTimeString("en", {
        hour: "2-digit",
        minute: "2-digit",
      }),
      full: date.toLocaleDateString("en", {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
    };
  };

  return (
    <div className="events-page">
      <div className="page-container">
        {/* Header */}
        <header className="events-header">
          <div className="header-content">
            <div className="header-title-section">
              <h1 className="page-title">
                <Calendar className="title-icon" />
                Events
              </h1>
              <p className="page-subtitle">
                Discover and join events happening around you
              </p>
            </div>
            {isAuthenticated ? (
              <button
                onClick={() => {
                  setShowCreateModal(true);
                }}
                className="btn btn-primary"
              >
                <Plus size={20} />
                Create Event
              </button>
            ) : null}
          </div>
        </header>

        {/* Filters */}
        <div className="events-filters">
          <div className="scope-filters">
            {SCOPES.map((scope) => (
              <button
                key={scope.value}
                className={`filter-btn ${
                  selectedScope === scope.value ? "active" : ""
                }`}
                onClick={() => {
                  setSelectedScope(scope.value);
                }}
              >
                {scope.label}
              </button>
            ))}
          </div>
          <div className="time-toggle">
            <button
              className={`toggle-btn ${showPast ? "" : "active"}`}
              onClick={() => {
                setShowPast(false);
              }}
            >
              Upcoming
            </button>
            <button
              className={`toggle-btn ${showPast ? "active" : ""}`}
              onClick={() => {
                setShowPast(true);
              }}
            >
              Past
            </button>
          </div>
        </div>

        {/* Events List */}
        <div className="events-content">
          {isLoading ? (
            <div className="loading-screen">
              <div className="atomic-spinner">
                <div className="nucleus"></div>
                <div className="electron e1"></div>
                <div className="electron e2"></div>
                <div className="electron e3"></div>
              </div>
              <p>Loading events...</p>
            </div>
          ) : events.length > 0 ? (
            <div className="events-grid">
              {events.map((event) => {
                const dateInfo = formatDate(event.startTime);
                return (
                  <Link
                    key={event.id}
                    to={`/events/${event.id}`}
                    className="event-card"
                  >
                    <div className="event-date-badge">
                      <span className="month">{dateInfo.month}</span>
                      <span className="day">{dateInfo.day}</span>
                    </div>
                    <div className="event-card-content">
                      <div className="event-card-header">
                        <span
                          className={`badge badge-${event.scope.toLowerCase()}`}
                        >
                          {event.scope}
                        </span>
                        {!event.isPublic && (
                          <span className="badge badge-coffee">Private</span>
                        )}
                      </div>
                      <h3 className="event-card-title">{event.title}</h3>
                      <p className="event-card-description">
                        {event.description.slice(0, 100)}
                        {event.description.length > 100 ? "..." : ""}
                      </p>
                      <div className="event-card-details">
                        <div className="detail">
                          <Clock size={14} />
                          <span>{dateInfo.time}</span>
                        </div>
                        {event.location ? (
                          <div className="detail">
                            <MapPin size={14} />
                            <span>{event.location}</span>
                          </div>
                        ) : null}
                        {event.maxAttendees ? (
                          <div className="detail">
                            <Users size={14} />
                            <span>
                              {event._count?.attendees || 0}/
                              {event.maxAttendees}
                            </span>
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="empty-state">
              <span className="empty-icon">🎉</span>
              <p>No events found. Why not create one?</p>
              {isAuthenticated ? (
                <button
                  onClick={() => {
                    setShowCreateModal(true);
                  }}
                  className="btn btn-primary"
                >
                  Create Event
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>

      {/* Create Event Modal */}
      <CreateEventModal
        isOpen={showCreateModal}
        onClose={() => {
          setShowCreateModal(false);
        }}
        onSuccess={handleEventCreated}
      />
    </div>
  );
}
