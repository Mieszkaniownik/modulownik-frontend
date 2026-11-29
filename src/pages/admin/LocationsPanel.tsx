import { KeyRound, Plus, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import type { FormEvent, ReactNode } from "react";

import { locationsApi } from "../../api";
import type { HierarchyCampus } from "../../types";
import { describeError, validate } from "./location-validation";
import type { Field, Values } from "./location-validation";

function AddForm({
  label,
  fields,
  onSubmit,
}: {
  label: string;
  fields: Field[];
  onSubmit: (values: Values) => Promise<void>;
}) {
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<Values>({});
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (!open) {
    return (
      <button
        type="button"
        className="admin-action"
        onClick={() => {
          setOpen(true);
        }}
      >
        <Plus size={16} /> {label}
      </button>
    );
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const problem = validate(fields, values);
    if (problem) {
      setError(problem);
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await onSubmit(values);
      setValues({});
      setOpen(false);
    } catch (error_) {
      setError(describeError(error_));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      className="loc-form"
      onSubmit={(event) => {
        void submit(event);
      }}
    >
      {fields.map((field) => (
        <input
          key={field.key}
          className="form-input"
          type={field.type ?? "text"}
          placeholder={field.required ? `${field.label} *` : field.label}
          aria-label={field.label}
          value={values[field.key] ?? ""}
          onChange={(event) => {
            setValues((previous) => ({
              ...previous,
              [field.key]: event.target.value,
            }));
          }}
        />
      ))}
      <button type="submit" className="admin-action" disabled={busy}>
        {busy ? "Saving…" : "Save"}
      </button>
      <button
        type="button"
        className="admin-action"
        onClick={() => {
          setOpen(false);
          setError(null);
        }}
      >
        Cancel
      </button>
      {error ? (
        <p className="loc-error" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}

function Node({
  title,
  children,
  extra,
}: {
  title: string;
  children?: ReactNode;
  extra?: ReactNode;
}) {
  return (
    <div className="loc-node">
      <div className="admin-row">
        <div className="admin-row-main">
          <span className="admin-row-title">{title}</span>
        </div>
        {extra}
      </div>
      {children}
    </div>
  );
}

const optional = (value: string | undefined) => {
  const trimmed = (value ?? "").trim();
  return trimmed === "" ? undefined : trimmed;
};

export function LocationsPanel() {
  const [tree, setTree] = useState<HierarchyCampus[]>([]);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [confirming, setConfirming] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setTree(await locationsApi.getHierarchy());
      setError(null);
    } catch {
      setError("Could not load locations.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const create = (action: () => Promise<unknown>) => async () => {
    await action();
    await refresh();
  };

  const runCode = async (
    roomId: string,
    action: (id: string) => Promise<{ inviteCode: string }>,
  ) => {
    setError(null);
    try {
      const result = await action(roomId);
      setCodes((previous) => ({ ...previous, [roomId]: result.inviteCode }));
    } catch (error_) {
      setError(describeError(error_));
    }
  };

  return (
    <section className="admin-section">
      {error ? <p className="admin-empty">{error}</p> : null}
      {loading ? <p className="admin-empty">Loading…</p> : null}
      {tree.map((campus) => (
        <Node key={campus.id} title={`Campus: ${campus.name}`}>
          {campus.dorms.map((dorm) => (
            <Node key={dorm.id} title={`Dorm: ${dorm.name}`}>
              {dorm.floors.map((floor) => (
                <Node key={floor.id} title={`Floor ${String(floor.number)}`}>
                  {floor.modules.map((mod) => (
                    <Node key={mod.id} title={`Module: ${mod.name}`}>
                      {mod.rooms.map((room) => (
                        <Node
                          key={room.id}
                          title={`Room ${room.number} (${String(room._count?.residents ?? 0)}/${String(room.capacity)})`}
                          extra={
                            <>
                              {codes[room.id] ? (
                                <code>{codes[room.id]}</code>
                              ) : null}
                              <button
                                type="button"
                                className="admin-action"
                                onClick={() =>
                                  void runCode(
                                    room.id,
                                    locationsApi.getRoomInviteCode,
                                  )
                                }
                              >
                                <KeyRound size={16} /> Show code
                              </button>
                              <button
                                type="button"
                                className="admin-action danger"
                                onClick={() => {
                                  if (confirming === room.id) {
                                    setConfirming(null);
                                    void runCode(
                                      room.id,
                                      locationsApi.regenerateRoomInviteCode,
                                    );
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
                            </>
                          }
                        />
                      ))}
                      <div className="loc-node">
                        <AddForm
                          label="Add room"
                          fields={[
                            {
                              key: "number",
                              label: "Room number",
                              required: true,
                              max: 20,
                            },
                            {
                              key: "capacity",
                              label: "Capacity",
                              type: "number",
                            },
                          ]}
                          onSubmit={async (v) =>
                            create(async () =>
                              locationsApi.createRoom({
                                number: v.number.trim(),
                                moduleId: mod.id,
                                capacity: optional(v.capacity)
                                  ? Number(v.capacity)
                                  : undefined,
                              }),
                            )()
                          }
                        />
                      </div>
                    </Node>
                  ))}
                  <div className="loc-node">
                    <AddForm
                      label="Add module"
                      fields={[
                        {
                          key: "name",
                          label: "Module name",
                          required: true,
                          max: 50,
                        },
                        { key: "description", label: "Description", max: 500 },
                      ]}
                      onSubmit={async (v) =>
                        create(async () =>
                          locationsApi.createModule({
                            name: v.name.trim(),
                            floorId: floor.id,
                            description: optional(v.description),
                          }),
                        )()
                      }
                    />
                  </div>
                </Node>
              ))}
              <div className="loc-node">
                <AddForm
                  label="Add floor"
                  fields={[
                    {
                      key: "number",
                      label: "Floor number",
                      type: "number",
                      required: true,
                    },
                    { key: "description", label: "Description", max: 500 },
                  ]}
                  onSubmit={async (v) =>
                    create(async () =>
                      locationsApi.createFloor({
                        number: Number(v.number),
                        dormId: dorm.id,
                        description: optional(v.description),
                      }),
                    )()
                  }
                />
              </div>
            </Node>
          ))}
          <div className="loc-node">
            <AddForm
              label="Add dorm"
              fields={[
                { key: "name", label: "Dorm name", required: true, max: 100 },
                { key: "address", label: "Address", max: 200 },
                { key: "description", label: "Description", max: 500 },
              ]}
              onSubmit={async (v) =>
                create(async () =>
                  locationsApi.createDorm({
                    name: v.name.trim(),
                    campusId: campus.id,
                    address: optional(v.address),
                    description: optional(v.description),
                  }),
                )()
              }
            />
          </div>
        </Node>
      ))}
      <AddForm
        label="Add campus"
        fields={[
          { key: "name", label: "Campus name", required: true, max: 100 },
          { key: "description", label: "Description", max: 500 },
        ]}
        onSubmit={async (v) =>
          create(async () =>
            locationsApi.createCampus({
              name: v.name.trim(),
              description: optional(v.description),
            }),
          )()
        }
      />
      {!loading && tree.length === 0 ? (
        <p className="admin-empty">No campuses yet.</p>
      ) : null}
    </section>
  );
}
