"use client";

import { apiUrl } from "./endpoints";

export class ApiError extends Error {
  status: number;
  errors: string[];
  constructor(message: string, status: number, errors: string[] = []) {
    super(message);
    this.status = status;
    this.errors = errors;
  }
}

export async function apiFetch<T = unknown>(
  input: RequestInfo | URL,
  init?: RequestInit,
): Promise<T> {
  const resolvedInput =
    typeof input === "string" || input instanceof URL ? apiUrl(String(input)) : input;

  let res: Response;
  try {
    res = await fetch(resolvedInput, {
      ...init,
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError(
      "Could not reach the API server. Make sure the frontend and backend are running.",
      0,
    );
  }

  if (res.status === 204) {
    return undefined as T;
  }

  let body: unknown;
  const text = await res.text();
  try {
    body = text ? JSON.parse(text) : null;
  } catch {
    body = null;
  }

  if (!res.ok) {
    const errors =
      (body as { errors?: string[] } | null)?.errors ??
      ((body as { message?: string } | null)?.message
        ? [(body as { message: string }).message]
        : []);
    throw new ApiError(
      errors.join(" ") || `Request failed (${res.status})`,
      res.status,
      errors,
    );
  }

  return body as T;
}

export async function apiGet<T = unknown>(
  url: string,
  init?: Omit<RequestInit, "method">,
): Promise<T> {
  return apiFetch<T>(url, { ...init, method: "GET" });
}

export async function apiPost<T = unknown>(
  url: string,
  body?: unknown,
  init?: Omit<RequestInit, "method" | "body">,
): Promise<T> {
  return apiFetch<T>(url, {
    ...init,
    method: "POST",
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiPut<T = unknown>(
  url: string,
  body?: unknown,
  init?: Omit<RequestInit, "method" | "body">,
): Promise<T> {
  return apiFetch<T>(url, {
    ...init,
    method: "PUT",
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiPatch<T = unknown>(
  url: string,
  body?: unknown,
  init?: Omit<RequestInit, "method" | "body">,
): Promise<T> {
  return apiFetch<T>(url, {
    ...init,
    method: "PATCH",
    body: body ? JSON.stringify(body) : undefined,
  });
}

export async function apiDelete<T = unknown>(
  url: string,
  init?: Omit<RequestInit, "method">,
): Promise<T> {
  return apiFetch<T>(url, { ...init, method: "DELETE" });
}
