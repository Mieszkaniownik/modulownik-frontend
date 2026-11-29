import { KeyRound, RefreshCw } from "lucide-react";
import { useEffect, useState } from "react";

import { locationsApi } from "../../api";
import type { HierarchyCampus } from "../../types";

interface RoomRow {
  id: string;
  label: string;
}

export function RoomCodesPanel() {
  const [rooms, setRooms] = useState<RoomRow[]>([]);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        const tree: HierarchyCampus[] = await locationsApi.getHierarchy();
        const rows: RoomRow[] = [];
        for (const campus of tree) {
          for (const dorm of campus.dorms) {
            for (const floor of dorm.floors) {
              for (const mod of floor.modules) {
                for (const room of mod.rooms) {
                  rows.push({
                    id: room.id,
                    label: `${dorm.name} / floor ${String(floor.number)} / ${mod.name} / room ${room.number}`,
                  });
                }
              }
            }
          }
        }
        setRooms(rows);
      } catch {
        setError("Could not load rooms.");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const run = async (
    roomId: string,
    action: (id: string) => Promise<{ inviteCode: string }>,
  ) => {
    setError(null);
    try {
      const result = await action(roomId);
      setCodes((previous) => ({ ...previous, [roomId]: result.inviteCode }));
    } catch {
      setError("Could not load or regenerate the invite code.");
    }
  };

  return (
    <section className="admin-section">
      {error ? <p className="admin-empty">{error}</p> : null}
      {loading ? <p className="admin-empty">Loading…</p> : null}
      <div className="admin-table">
        {rooms.map((room) => (
          <div key={room.id} className="admin-row">
            <div className="admin-row-main">
              <span className="admin-row-title">{room.label}</span>
              {codes[room.id] ? (
                <span className="admin-row-sub">
                  Invite code: <code>{codes[room.id]}</code>
                </span>
              ) : null}
            </div>
            <button
              type="button"
              className="admin-action"
              onClick={() => void run(room.id, locationsApi.getRoomInviteCode)}
            >
              <KeyRound size={16} /> Show code
            </button>
            <button
              type="button"
              className="admin-action danger"
              onClick={() => {
                if (confirming === room.id) {
                  setConfirming(null);
                  void run(room.id, locationsApi.regenerateRoomInviteCode);
                } else {
                  setConfirming(room.id);
                }
              }}
            >
              <RefreshCw size={16} />{" "}
              {confirming === room.id
                ? "Confirm (old code stops working)"
                : "Regenerate"}
            </button>
          </div>
        ))}
        {!loading && rooms.length === 0 ? (
          <p className="admin-empty">No rooms yet.</p>
        ) : null}
      </div>
    </section>
  );
}
