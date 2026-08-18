// Thin fetch wrapper around the FastAPI backend. Uses same-origin "/api"
// (Vite proxies this to the backend in dev; FastAPI serves it in prod).

const TOKEN_KEY = "access_token";
const COMPANY_KEY = "active_company_id";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}
export function setToken(t: string) {
  localStorage.setItem(TOKEN_KEY, t);
}
export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export function getActiveCompanyId(): string | null {
  return localStorage.getItem(COMPANY_KEY);
}

export interface ApiResult<T = any> {
  ok: boolean;
  status: number;
  data: T;
}

const inFlightGets = new Map<string, Promise<ApiResult<any>>>();

async function request<T = any>(
  method: string,
  path: string,
  body?: unknown
): Promise<ApiResult<T>> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const tok = getToken();
  if (tok) headers["Authorization"] = "Bearer " + tok;
  const companyId = getActiveCompanyId();
  if (companyId) headers["X-Company-Id"] = companyId;

  const res = await fetch("/api" + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    clearToken();
    window.dispatchEvent(new CustomEvent("auth:unauthorized"));
  }

  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }
  return { ok: res.ok, status: res.status, data };
}

function getRequest<T = any>(path: string): Promise<ApiResult<T>> {
  const key = `${getToken() || ""}\0${getActiveCompanyId() || ""}\0${path}`;
  const existing = inFlightGets.get(key);
  if (existing) return existing as Promise<ApiResult<T>>;

  const pending = request<T>("GET", path).finally(() => {
    if (inFlightGets.get(key) === pending) inFlightGets.delete(key);
  });
  inFlightGets.set(key, pending);
  return pending;
}

export const api = {
  get: <T = any>(p: string) => getRequest<T>(p),
  post: <T = any>(p: string, b?: unknown) => request<T>("POST", p, b),
  put: <T = any>(p: string, b?: unknown) => request<T>("PUT", p, b),
  patch: <T = any>(p: string, b?: unknown) => request<T>("PATCH", p, b),
  del: <T = any>(p: string) => request<T>("DELETE", p),
};

// AppResponse envelope helpers ({ status, message, result })
export function envelopeResult<T = any>(r: ApiResult): T | null {
  return (r.data && (r.data.result ?? null)) as T | null;
}
export function envelopeOk(r: ApiResult): boolean {
  return r.ok && r.data?.status !== "ERROR";
}
export function envelopeMessage(r: ApiResult): string {
  return r.data?.message || r.data?.detail || "Something went wrong";
}
