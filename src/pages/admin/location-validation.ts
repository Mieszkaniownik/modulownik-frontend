export interface Field {
  key: string;
  label: string;
  type?: "text" | "number";
  required?: boolean;
  max?: number;
}

export type Values = Record<string, string>;

export function describeError(error: unknown): string {
  const response = (
    error as { response?: { status?: number; data?: { message?: unknown } } }
  ).response;
  const status = response?.status;
  const raw = response?.data?.message;
  const detail = Array.isArray(raw)
    ? raw.join(", ")
    : (raw as string | undefined);
  if (status === 403) {
    return "Forbidden: only administrators can change locations.";
  }
  if (status === 409) {
    return detail ?? "This item already exists.";
  }
  if (status === 400) {
    return `Invalid data${detail ? `: ${detail}` : "."}`;
  }
  if (status === 404) {
    return "The parent item no longer exists. Refresh the tree.";
  }
  return "Could not save. Check your connection and try again.";
}

export function validate(fields: Field[], values: Values): string | null {
  for (const field of fields) {
    const value = (values[field.key] ?? "").trim();
    if (field.required && value === "") {
      return `${field.label} is required.`;
    }
    if (field.max !== undefined && value.length > field.max) {
      return `${field.label} must be at most ${String(field.max)} characters.`;
    }
    if (field.type === "number" && value !== "") {
      const number_ = Number(value);
      if (!Number.isFinite(number_)) {
        return `${field.label} must be a number.`;
      }
    }
  }
  return null;
}
