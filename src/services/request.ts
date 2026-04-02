import { getToken } from "@/utils/storage";

export type HttpMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

export type RequestOptions = Omit<RequestInit, "method" | "body"> & {
  method?: HttpMethod;
  data?: unknown;
  timeoutMs?: number;
  baseURL?: string;
};

export class HttpError extends Error {
  status: number;
  url: string;
  bodyText?: string;

  constructor(message: string, args: { status: number; url: string; bodyText?: string }) {
    super(message);
    this.name = "HttpError";
    this.status = args.status;
    this.url = args.url;
    this.bodyText = args.bodyText;
  }
}

function joinURL(base: string, url: string) {
  if (!base) return url;
  if (/^https?:\/\//i.test(url)) return url;
  if (base.endsWith("/") && url.startsWith("/")) return base + url.slice(1);
  if (!base.endsWith("/") && !url.startsWith("/")) return `${base}/${url}`;
  return base + url;
}

export async function request<T = unknown>(url: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = "GET",
    data,
    timeoutMs = 15000,
    baseURL = import.meta.env.VITE_API_BASE ?? "",
    headers,
    ...rest
  } = options;

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);

  const token = getToken();
  const mergedHeaders: HeadersInit = {
    Accept: "application/json",
    ...(data !== undefined ? { "Content-Type": "application/json" } : null),
    ...(token ? { Authorization: `Bearer ${token}` } : null),
    ...(headers ?? {})
  };

  const finalUrl = joinURL(baseURL, url);

  try {
    const res = await fetch(finalUrl, {
      ...rest,
      method,
      headers: mergedHeaders,
      body: data === undefined ? undefined : JSON.stringify(data),
      signal: controller.signal
    });

    if (!res.ok) {
      const bodyText = await res.text().catch(() => undefined);
      throw new HttpError(`Request failed: ${res.status}`, { status: res.status, url: finalUrl, bodyText });
    }

    if (res.status === 204) return undefined as T;

    const contentType = res.headers.get("content-type") ?? "";
    if (contentType.includes("application/json")) return (await res.json()) as T;
    return (await res.text()) as unknown as T;
  } finally {
    window.clearTimeout(timer);
  }
}
