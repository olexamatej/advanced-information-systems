import { apiUrl } from "./endpoints";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly errors: string[],
  ) {
    super(errors.join(", "));
  }
}

function extractErrorMessages(body: unknown): string[] {
  if (!body || typeof body !== "object") {
    return [];
  }

  const payload = body as { errors?: unknown; message?: unknown; title?: unknown };

  if (Array.isArray(payload.errors)) {
    return payload.errors.filter((error): error is string => typeof error === "string");
  }

  if (payload.errors && typeof payload.errors === "object") {
    return Object.values(payload.errors)
      .flatMap((value) => (Array.isArray(value) ? value : [value]))
      .filter((error): error is string => typeof error === "string");
  }

  if (typeof payload.message === "string") {
    return [payload.message];
  }

  if (typeof payload.title === "string") {
    return [payload.title];
  }

  return [];
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(apiUrl(path), {
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...init?.headers,
      },
      ...init,
    });
  } catch {
    throw new ApiError(
      0,
      ["Could not reach the API server. Make sure the frontend and backend are running."],
    );
  }

  if (res.status === 204) return undefined as T;

  let body: unknown;
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!res.ok) {
    const errors = extractErrorMessages(body);
    throw new ApiError(res.status, errors.length ? errors : [`HTTP ${res.status}`]);
  }

  return body as T;
}

export const api = {
  get: <T>(path: string) => apiFetch<T>(path),
  post: <T>(path: string, body?: unknown) =>
    apiFetch<T>(path, {
      method: "POST",
      body: body !== undefined ? JSON.stringify(body) : undefined,
    }),
  patch: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: "PATCH", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) =>
    apiFetch<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  delete: <T>(path: string) => apiFetch<T>(path, { method: "DELETE" }),
};
