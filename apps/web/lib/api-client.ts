// Thin typed HTTP client — the ONLY place apps/web talks to apps/api, per
// ARCHITECTURE.md §18 ("frontend never talks to the database or apps/ai
// directly — always through apps/api"). Every features/*/api.ts file calls
// through here rather than using `fetch` directly.

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.status === 204) return undefined as T;

  const body = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new ApiError(body?.error?.message ?? res.statusText, res.status, body?.error?.code);
  }

  return (body?.data ?? body) as T;
}

export const apiClient = {
  get<T>(path: string): Promise<T> {
    return fetch(`${API_URL}${path}`, { credentials: "include" }).then((res) => handleResponse<T>(res));
  },

  post<T>(path: string, body?: unknown): Promise<T> {
    return fetch(`${API_URL}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    }).then((res) => handleResponse<T>(res));
  },

  put<T>(path: string, body?: unknown): Promise<T> {
    return fetch(`${API_URL}${path}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: body ? JSON.stringify(body) : undefined,
    }).then((res) => handleResponse<T>(res));
  },

  delete<T>(path: string): Promise<T> {
    return fetch(`${API_URL}${path}`, { method: "DELETE", credentials: "include" }).then((res) =>
      handleResponse<T>(res),
    );
  },

  async upload<T>(path: string, file: File, method: "POST" | "PUT" = "POST"): Promise<T> {
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch(`${API_URL}${path}`, { method, credentials: "include", body: formData });
    return handleResponse<T>(res);
  },

  downloadUrl(path: string): string {
    return `${API_URL}${path}`;
  },
};
