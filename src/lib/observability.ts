type LogLevel = "info" | "warn" | "error";

type LogPayload = Record<string, unknown>;

export function createRequestId() {
  return crypto.randomUUID();
}

export function log(level: LogLevel, message: string, payload: LogPayload = {}) {
  const entry = {
    ts: new Date().toISOString(),
    level,
    message,
    ...payload,
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
    return;
  }

  if (level === "warn") {
    console.warn(JSON.stringify(entry));
    return;
  }

  console.log(JSON.stringify(entry));
}
