import {
  Building2,
  Check,
  ChevronLeft,
  DoorOpen,
  Home,
  Layers,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { locationsApi } from "../../api";
import { useAuthStore } from "../../stores";
import type { HierarchyCampus } from "../../types";
import "./Onboarding.css";

type Step = "campus" | "dorm" | "floor" | "module" | "room";

export function OnboardingPage() {
  const navigate = useNavigate();
  const { user, fetchUser } = useAuthStore();
  const [hierarchy, setHierarchy] = useState<HierarchyCampus[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [step, setStep] = useState<Step>("campus");
  const [campusId, setCampusId] = useState<string | null>(null);
  const [dormId, setDormId] = useState<string | null>(null);
  const [floorId, setFloorId] = useState<string | null>(null);
  const [moduleId, setModuleId] = useState<string | null>(null);
  const [newModuleName, setNewModuleName] = useState("");
  const [newRoomNumber, setNewRoomNumber] = useState("");
  const [newRoomCapacity, setNewRoomCapacity] = useState(2);
  const [creating, setCreating] = useState(false);

  const refreshHierarchy = async () => {
    const data = await locationsApi.getHierarchy();
    setHierarchy(data);
  };

  useEffect(() => {
    void (async () => {
      try {
        const data = await locationsApi.getHierarchy();
        setHierarchy(data);
      } catch {
        setError("Could not load campuses. Please try again later.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const campus = useMemo(
    () => hierarchy.find((c) => c.id === campusId) ?? null,
    [hierarchy, campusId],
  );
  const dorm = useMemo(
    () => campus?.dorms.find((d) => d.id === dormId) ?? null,
    [campus, dormId],
  );
  const floor = useMemo(
    () => dorm?.floors.find((f) => f.id === floorId) ?? null,
    [dorm, floorId],
  );
  const module_ = useMemo(
    () => floor?.modules.find((m) => m.id === moduleId) ?? null,
    [floor, moduleId],
  );

  const resetFrom = (target: Step) => {
    setStep(target);
    switch (target) {
      case "campus": {
        setCampusId(null);
        setDormId(null);
        setFloorId(null);
        setModuleId(null);
        break;
      }
      case "dorm": {
        setDormId(null);
        setFloorId(null);
        setModuleId(null);
        break;
      }
      case "floor": {
        setFloorId(null);
        setModuleId(null);
        break;
      }
      case "module": {
        setModuleId(null);
        break;
      }
      case "room": {
        break;
      }
      default: {
        break;
      }
    }
  };

  const handleJoin = async (roomId: string) => {
    setSaving(true);
    setError(null);
    try {
      await locationsApi.assignMyRoom(roomId);
      await fetchUser();
      void navigate("/");
    } catch {
      setError(
        "Could not assign this room. It may be full — please pick another.",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleCreateModule = async () => {
    if (!floor || newModuleName.trim().length === 0) {
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const created = await locationsApi.createModule({
        name: newModuleName.trim(),
        floorId: floor.id,
      });
      setNewModuleName("");
      await refreshHierarchy();
      setModuleId(created.id);
      setStep("room");
    } catch {
      setError(
        "Could not create the module. The name may already be used on this floor.",
      );
    } finally {
      setCreating(false);
    }
  };

  const handleCreateRoom = async () => {
    if (!module_ || newRoomNumber.trim().length === 0) {
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const created = await locationsApi.createRoom({
        number: newRoomNumber.trim(),
        moduleId: module_.id,
        capacity: newRoomCapacity,
      });
      setNewRoomNumber("");
      await handleJoin(created.id);
    } catch {
      setError("Could not create the room. The number may already be taken.");
      setCreating(false);
    }
  };

  const breadcrumb = [
    campus?.name,
    dorm?.name,
    floor ? `Floor ${String(floor.number)}` : undefined,
    module_ ? `Module ${module_.name}` : undefined,
  ].filter(Boolean);

  return (
    <div className="onboarding-page">
      <div className="onboarding-card">
        <header className="onboarding-header">
          <img
            src={`${import.meta.env.BASE_URL}logo.png`}
            alt="Modułownik"
            className="onboarding-logo"
          />
          <h1>Where do you live?</h1>
          <p>
            {user ? `Hi ${user.firstName}! ` : ""}
            Pick your campus, dorm and room so we can connect you with your
            module.
          </p>
        </header>

        {breadcrumb.length > 0 ? (
          <div className="onboarding-breadcrumb">
            {breadcrumb.map((part) => (
              <span key={part} className="onboarding-crumb">
                {part}
              </span>
            ))}
          </div>
        ) : null}

        {error ? (
          <div className="retro-alert retro-alert-error">{error}</div>
        ) : null}

        {loading ? (
          <p className="onboarding-empty">Loading locations…</p>
        ) : null}

        {!loading && hierarchy.length === 0 ? (
          <p className="onboarding-empty">
            No campuses have been set up yet. Please check back later.
          </p>
        ) : null}

        {step === "campus" && hierarchy.length > 0 ? (
          <section className="onboarding-step">
            <h2>
              <Building2 size={18} /> Choose your campus
            </h2>
            <div className="onboarding-options">
              {hierarchy.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  className="onboarding-option"
                  onClick={() => {
                    setCampusId(c.id);
                    setStep("dorm");
                  }}
                >
                  <span>{c.name}</span>
                  <span className="onboarding-option-meta">
                    {c.dorms.length} dorm{c.dorms.length === 1 ? "" : "s"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {step === "dorm" && campus ? (
          <section className="onboarding-step">
            <button
              type="button"
              className="onboarding-back"
              onClick={() => {
                resetFrom("campus");
              }}
            >
              <ChevronLeft size={16} /> Back
            </button>
            <h2>
              <Home size={18} /> Choose your dorm
            </h2>
            <div className="onboarding-options">
              {campus.dorms.map((d) => (
                <button
                  key={d.id}
                  type="button"
                  className="onboarding-option"
                  onClick={() => {
                    setDormId(d.id);
                    setStep("floor");
                  }}
                >
                  <span>{d.name}</span>
                  {d.address ? (
                    <span className="onboarding-option-meta">{d.address}</span>
                  ) : null}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {step === "floor" && dorm ? (
          <section className="onboarding-step">
            <button
              type="button"
              className="onboarding-back"
              onClick={() => {
                resetFrom("dorm");
              }}
            >
              <ChevronLeft size={16} /> Back
            </button>
            <h2>
              <Layers size={18} /> Choose your floor
            </h2>
            <div className="onboarding-options">
              {dorm.floors.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className="onboarding-option"
                  onClick={() => {
                    setFloorId(f.id);
                    setStep("module");
                  }}
                >
                  <span>Floor {f.number}</span>
                  <span className="onboarding-option-meta">
                    {f.modules.length} module{f.modules.length === 1 ? "" : "s"}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {step === "module" && floor ? (
          <section className="onboarding-step">
            <button
              type="button"
              className="onboarding-back"
              onClick={() => {
                resetFrom("floor");
              }}
            >
              <ChevronLeft size={16} /> Back
            </button>
            <h2>
              <DoorOpen size={18} /> Choose your module
            </h2>
            <div className="onboarding-options">
              {floor.modules.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  className="onboarding-option"
                  onClick={() => {
                    setModuleId(m.id);
                    setStep("room");
                  }}
                >
                  <span>Module {m.name}</span>
                  <span className="onboarding-option-meta">
                    {m.rooms.length} room{m.rooms.length === 1 ? "" : "s"}
                  </span>
                </button>
              ))}
            </div>
            <div className="onboarding-inline-form">
              <input
                type="text"
                className="retro-input"
                placeholder="New module name"
                maxLength={50}
                value={newModuleName}
                onChange={(e) => {
                  setNewModuleName(e.target.value);
                }}
              />
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={newModuleName.trim().length === 0 || creating}
                onClick={() => void handleCreateModule()}
              >
                {creating ? "Creating…" : "Create module"}
              </button>
            </div>
          </section>
        ) : null}

        {step === "room" && module_ ? (
          <section className="onboarding-step">
            <button
              type="button"
              className="onboarding-back"
              onClick={() => {
                resetFrom("module");
              }}
            >
              <ChevronLeft size={16} /> Back
            </button>
            <h2>
              <DoorOpen size={18} /> Choose your room
            </h2>
            <div className="onboarding-options">
              {module_.rooms.map((room) => {
                const residents = room._count?.residents ?? 0;
                const full = residents >= room.capacity;
                return (
                  <button
                    key={room.id}
                    type="button"
                    className={`onboarding-option ${full ? "is-disabled" : ""}`}
                    disabled={full || saving}
                    onClick={() => void handleJoin(room.id)}
                  >
                    <span>Room {room.number}</span>
                    <span className="onboarding-option-meta">
                      {full
                        ? "Full"
                        : `${String(residents)}/${String(room.capacity)} residents`}
                    </span>
                    {full ? null : (
                      <Check size={16} className="onboarding-check" />
                    )}
                  </button>
                );
              })}
            </div>
            <div className="onboarding-inline-form">
              <input
                type="text"
                className="retro-input"
                placeholder="New room number"
                maxLength={20}
                value={newRoomNumber}
                onChange={(e) => {
                  setNewRoomNumber(e.target.value);
                }}
              />
              <select
                className="retro-input"
                value={newRoomCapacity}
                onChange={(e) => {
                  setNewRoomCapacity(Number(e.target.value));
                }}
              >
                {[1, 2, 3, 4].map((capacity) => (
                  <option key={capacity} value={capacity}>
                    {capacity} {capacity === 1 ? "person" : "people"}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="btn btn-outline btn-sm"
                disabled={
                  newRoomNumber.trim().length === 0 || creating || saving
                }
                onClick={() => void handleCreateRoom()}
              >
                {creating ? "Creating…" : "Create & join"}
              </button>
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}
