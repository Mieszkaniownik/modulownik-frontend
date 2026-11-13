import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Edit,
  MapPin,
  Trash2,
  User,
  Users,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { eventsApi } from "../../api";
import { EditEventModal } from "../../components/modals";
import { useAuthStore } from "../../stores";
import type { Event } from "../../types";
import "./Events.css";

export function EventDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [event, setEvent] = useState<Event | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isJoining, setIsJoining] = useState(false);
  const [isAttending, setIsAttending] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) {
        return;
      }
      try {
        const data = await eventsApi.getById(id);
        setEvent(data);
        // Check if user is attending - attendees contain userId or nested user.id
        if (user && data.attendees) {
          setIsAttending(
            data.attendees.some(
              (a: { userId?: string; user?: { id: string } }) =>
                a.userId === user.id || a.user?.id === user.id,
            ),
          );
        }
      } catch (error) {
        console.error("Failed to fetch event:", error);
        void navigate("/events");
      } finally {
        setIsLoading(false);
      }
    };
    void fetchEvent();
  }, [id, navigate, user]);

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString("en", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      }),
      time: date.toLocaleTimeString("en", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
  };

  const handleToggleAttendance = async () => {
    if (!id) {
      return;
    }
    setIsJoining(true);
    try {
      if (isAttending) {
        await eventsApi.removeAttendance(id);
        setIsAttending(false);
      } else {
        await eventsApi.updateAttendance(id, "GOING");
        setIsAttending(true);
      }
      // Refresh event data
      const data = await eventsApi.getById(id);
      setEvent(data);
    } catch (error) {
      console.error("Failed to toggle attendance:", error);
    } finally {
      setIsJoining(false);
    }
  };

  const handleDeleteEvent = async () => {
    // eslint-disable-next-line no-alert
    if (!confirm("Are you sure you want to delete this event?")) {
      return;
    }
    if (!id) {
      return;
    }
    try {
      await eventsApi.delete(id);
      void navigate("/events");
    } catch (error) {
      console.error("Failed to delete event:", error);
    }
  };

  if (isLoading) {
    return (
      <div className="events-page">
        <div className="page-container">
          <div className="loading-screen">
            <div className="atomic-spinner">
              <div className="nucleus"></div>
              <div className="electron e1"></div>
              <div className="electron e2"></div>
              <div className="electron e3"></div>
            </div>
            <p>Loading event...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="events-page">
        <div className="page-container">
          <div className="empty-state">
            <span className="empty-icon">📅</span>
            <p>Event not found</p>
            <Link to="/events" className="btn btn-primary">
              Back to Events
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isOwner =
    user && (event.organizerId === user.id || event.creatorId === user.id);
  const canDelete = isOwner || user?.isAdmin;
  const startInfo = formatDateTime(event.startTime);
  const endInfo = event.endTime ? formatDateTime(event.endTime) : null;
  const attendeeCount = event._count?.attendees || event.attendees?.length || 0;
  const spotsLeft = event.maxAttendees
    ? event.maxAttendees - attendeeCount
    : null;
  const isFull = event.maxAttendees
    ? attendeeCount >= event.maxAttendees
    : false;
  const isPast = new Date(event.startTime) < new Date();

  return (
    <div className="events-page">
      <div className="page-container">
        {/* Back Button */}
        <div className="detail-nav">
          <Link to="/events" className="back-link">
            <ArrowLeft size={20} />
            Back to Events
          </Link>
        </div>

        {/* Event Detail Card */}
        <article className="event-detail">
          {/* Event Header */}
          <header className="event-detail-header">
            <div className="event-date-badge large">
              <span className="month">
                {new Date(event.startTime).toLocaleDateString("en", {
                  month: "short",
                })}
              </span>
              <span className="day">{new Date(event.startTime).getDate()}</span>
            </div>
            <div className="event-header-content">
              <div className="event-badges">
                <span className={`badge badge-${event.scope.toLowerCase()}`}>
                  {event.scope}
                </span>
                {!event.isPublic && (
                  <span className="badge badge-coffee">Private</span>
                )}
                {isPast ? (
                  <span className="badge badge-slate">Past</span>
                ) : null}
              </div>
              <h1 className="event-detail-title">{event.title}</h1>
            </div>
            {canDelete ? (
              <div className="event-actions">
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
                  onClick={handleDeleteEvent}
                  title="Delete"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ) : null}
          </header>

          {/* Event Info Grid */}
          <div className="event-info-grid">
            <div className="info-item">
              <Calendar className="info-icon" />
              <div className="info-content">
                <span className="info-label">Date</span>
                <span className="info-value">{startInfo.date}</span>
              </div>
            </div>
            <div className="info-item">
              <Clock className="info-icon" />
              <div className="info-content">
                <span className="info-label">Time</span>
                <span className="info-value">
                  {startInfo.time}
                  {endInfo ? ` - ${endInfo.time}` : null}
                </span>
              </div>
            </div>
            {event.location ? (
              <div className="info-item">
                <MapPin className="info-icon" />
                <div className="info-content">
                  <span className="info-label">Location</span>
                  <span className="info-value">{event.location}</span>
                </div>
              </div>
            ) : null}
            <div className="info-item">
              <Users className="info-icon" />
              <div className="info-content">
                <span className="info-label">Attendees</span>
                <span className="info-value">
                  {attendeeCount}
                  {event.maxAttendees
                    ? ` / ${String(event.maxAttendees)}`
                    : null}
                  {spotsLeft !== null && spotsLeft > 0 && (
                    <span className="spots-left">
                      {" "}
                      ({spotsLeft} spots left)
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          {event.description ? (
            <div className="event-description">
              <h2>About this Event</h2>
              <p>{event.description}</p>
            </div>
          ) : null}

          {/* Organizer */}
          <div className="event-organizer">
            <h3>Organized by</h3>
            <div className="organizer-info">
              <div className="author-avatar">
                {(event.organizer || event.creator)?.avatarUrl ? (
                  <img
                    src={(event.organizer || event.creator)?.avatarUrl}
                    alt={(event.organizer || event.creator)?.firstName}
                  />
                ) : (
                  <User size={20} />
                )}
              </div>
              <span className="organizer-name">
                {(event.organizer ?? event.creator)?.nickname ??
                  `${(event.organizer ?? event.creator)?.firstName ?? ""} ${
                    (event.organizer ?? event.creator)?.lastName ?? ""
                  }`}
              </span>
            </div>
          </div>

          {/* RSVP Button */}
          {isAuthenticated && !isPast ? (
            <div className="event-rsvp">
              {isAttending ? (
                <button
                  className="btn btn-outline btn-lg rsvp-btn leaving"
                  onClick={handleToggleAttendance}
                  disabled={isJoining}
                >
                  <X size={20} />
                  {isJoining ? "Leaving..." : "Leave Event"}
                </button>
              ) : (
                <button
                  className="btn btn-primary btn-lg rsvp-btn"
                  onClick={handleToggleAttendance}
                  disabled={isJoining || isFull}
                >
                  <Check size={20} />
                  {isJoining
                    ? "Joining..."
                    : isFull
                      ? "Event Full"
                      : "Join Event"}
                </button>
              )}
              {isAttending ? (
                <p className="rsvp-status">
                  <Check size={16} /> You&apos;re attending this event
                </p>
              ) : null}
            </div>
          ) : null}

          {!isAuthenticated && !isPast && (
            <div className="login-prompt">
              <Link to="/login" className="btn btn-primary btn-lg">
                Log in to Join
              </Link>
            </div>
          )}
        </article>

        {/* Attendees Section */}
        {event.attendees && event.attendees.length > 0 ? (
          <section className="attendees-section">
            <h2 className="section-title">
              <Users size={24} />
              Attendees ({attendeeCount})
            </h2>
            <div className="attendees-grid">
              {event.attendees.map((attendee) => {
                const displayUser = attendee.user || attendee;
                const firstName = displayUser.firstName || "";
                const lastName = displayUser.lastName || "";
                const avatarUrl = displayUser.avatarUrl;
                const nickname = displayUser.nickname;

                return (
                  <div key={attendee.id} className="attendee-card">
                    <div className="attendee-avatar">
                      {avatarUrl ? (
                        <img src={avatarUrl} alt={firstName} />
                      ) : (
                        <span>
                          {firstName[0]}
                          {lastName[0]}
                        </span>
                      )}
                    </div>
                    <span className="attendee-name">
                      {nickname || `${firstName} ${lastName[0]}.`}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        ) : null}
      </div>

      {/* Edit Event Modal */}
      <EditEventModal
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false);
        }}
        event={event}
        onSuccess={async () => {
          if (id) {
            const data = await eventsApi.getById(id);
            setEvent(data);
          }
        }}
      />
    </div>
  );
}
