const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? "https://dummyjson.com";

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export type HttpResponse<T> = {
  data: T;
  status: number;
};

type RequestOptions = {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

async function request<T>(
  path: string,
  options: RequestOptions = {},
): Promise<HttpResponse<T>> {
  const { method = "GET", body, signal } = options;
  const hasBody = body !== undefined;

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers: hasBody ? { "Content-Type": "application/json" } : undefined,
    body: hasBody ? JSON.stringify(body) : undefined,
    signal,
  });

  if (!res.ok) {
    throw new ApiError(res.status, `HTTP ${res.status} tại ${method} ${path}`);
  }

  const data = (await res.json()) as T;
  return { data, status: res.status };
}

export async function getJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await request<T>(path, { signal });
  return response.data;
}

export function postJson<T>(
  path: string,
  body: unknown,
  signal?: AbortSignal,
): Promise<HttpResponse<T>> {
  return request<T>(path, { method: "POST", body, signal });
}
